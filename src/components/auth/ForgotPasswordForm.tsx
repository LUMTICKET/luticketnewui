"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/auth";
import {
  requestPasswordReset,
  resetPasswordWithToken,
  verifyPasswordResetCode,
  type PasswordResetChallenge,
} from "@/lib/auth-flow";

type Step = "identify" | "code" | "password";

const inputClasses =
  "mt-1.5 h-12 w-full rounded-xl border border-line bg-surface-alt px-4 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-navy-950 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-gold-500/40";
const RESEND_SECONDS = 60;

/**
 * Forgotten password: (1) enter Business ID / email / phone, (2) enter the 6-digit code emailed to the
 * account's email, (3) choose a new password. Afterwards the person logs in again (2FA still applies).
 */
export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("identify");
  const [identifier, setIdentifier] = useState("");
  const [challenge, setChallenge] = useState<PasswordResetChallenge | null>(null);
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  function message(err: unknown, fallback: string) {
    return err instanceof ApiError || err instanceof Error ? err.message || fallback : fallback;
  }

  async function sendCode() {
    const c = await requestPasswordReset(identifier.trim());
    setChallenge(c);
    setCode("");
    setResendIn(RESEND_SECONDS);
  }

  async function handleIdentify(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!identifier.trim()) {
      setError("Enter your Business ID, email or mobile number.");
      return;
    }
    setBusy(true);
    try {
      await sendCode();
      setStep("code");
    } catch (err) {
      setError(message(err, "Could not send the code. Try again in a moment."));
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await sendCode();
      setNotice(`If the account exists, a new code is on its way to ${challenge?.maskedDestination ?? "your email"}.`);
    } catch (err) {
      setError(message(err, "Could not send a new code. Try again in a moment."));
    } finally {
      setBusy(false);
    }
  }

  async function handleCode(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6 || !challenge) {
      setError("Enter the 6-digit code from the email.");
      return;
    }
    setBusy(true);
    try {
      const { resetToken: token } = await verifyPasswordResetCode(challenge.challengeToken, digits);
      setResetToken(token);
      setStep("password");
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      setError(
        status === 429
          ? "Too many wrong codes. Request a new code to try again."
          : status === 410
            ? "That code has expired. Request a new one."
            : message(err, "Could not check the code. Try again."),
      );
      setCode("");
      codeRef.current?.focus();
    } finally {
      setBusy(false);
    }
  }

  async function handlePassword(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Your new password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      await resetPasswordWithToken(resetToken, password);
      router.push("/login?reset=1");
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      if (status === 401) {
        // The reset window closed: start over from the first step.
        setStep("identify");
        setResetToken("");
        setPassword("");
        setConfirm("");
      }
      setError(message(err, "Could not change the password. Try again."));
    } finally {
      setBusy(false);
    }
  }

  const errorBox = error && (
    <p role="alert" className="rounded-lg bg-error-surface px-3 py-2 text-sm text-error">{error}</p>
  );
  const noticeBox = notice && (
    <p role="status" className="rounded-lg bg-success-surface px-3 py-2 text-sm text-success">{notice}</p>
  );

  if (step === "identify") {
    return (
      <form onSubmit={handleIdentify} className="mt-6 flex flex-col gap-4" noValidate>
        <div>
          <label htmlFor="fp-identifier" className="text-sm font-medium text-ink">Business ID, email or mobile number</label>
          <input
            id="fp-identifier"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className={inputClasses}
            placeholder="LMT-8F3K2QZ4 or you@example.com"
            disabled={busy}
            autoFocus
          />
          <p className="mt-2 text-xs text-ink-muted">We&apos;ll email a 6-digit code to the email address on your account.</p>
        </div>
        {errorBox}
        <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full !rounded-xl">
          {busy ? "Sending…" : "Send reset code"}
        </Button>
      </form>
    );
  }

  if (step === "code") {
    return (
      <form onSubmit={handleCode} className="mt-6 flex flex-col gap-4" noValidate>
        <div className="rounded-2xl border border-line bg-surface-alt p-4 text-sm leading-relaxed text-ink-muted">
          If an account matches, we emailed a one-time code to{" "}
          <span className="font-semibold text-navy-950">{challenge?.maskedDestination}</span>. It expires in{" "}
          {Math.round((challenge?.expiresIn ?? 600) / 60)} minutes.
        </div>
        <div>
          <label htmlFor="fp-code" className="text-sm font-medium text-ink">Reset code</label>
          <input
            id="fp-code"
            ref={codeRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            aria-invalid={Boolean(error)}
            disabled={busy}
            className="mt-1.5 h-14 w-full rounded-xl border border-line bg-surface px-4 text-center text-2xl font-bold tracking-[0.5em] text-navy-950 focus:border-navy-400"
          />
        </div>
        {errorBox}
        {noticeBox}
        <Button type="submit" variant="accent" size="lg" disabled={busy || code.length !== 6} className="w-full">
          {busy ? "Checking…" : "Verify code"}
        </Button>
        <div className="flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={handleResend}
            disabled={busy || resendIn > 0}
            className="font-semibold text-navy-950 underline-offset-4 hover:underline disabled:opacity-50"
          >
            {resendIn > 0 ? `Send a new code in ${resendIn}s` : "Send a new code"}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("identify");
              setError("");
              setNotice("");
            }}
            disabled={busy}
            className="text-ink-muted underline-offset-4 hover:underline disabled:opacity-50"
          >
            Use a different account
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handlePassword} className="mt-6 flex flex-col gap-4" noValidate>
      <p className="rounded-lg bg-success-surface px-3 py-2 text-sm text-success">Code confirmed. Choose a new password.</p>
      <div>
        <label htmlFor="fp-password" className="text-sm font-medium text-ink">New password</label>
        <input
          id="fp-password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClasses}
          placeholder="At least 8 characters"
          disabled={busy}
          autoFocus
        />
      </div>
      <div>
        <label htmlFor="fp-confirm" className="text-sm font-medium text-ink">Confirm new password</label>
        <input
          id="fp-confirm"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={inputClasses}
          placeholder="Repeat the password"
          disabled={busy}
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-muted">
        <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} className="h-4 w-4 accent-navy-950" />
        Show password
      </label>
      {errorBox}
      <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full !rounded-xl">
        {busy ? "Saving…" : "Change password"}
      </Button>
      <p className="text-center text-xs text-ink-muted">
        You&apos;ll be signed out of every device. <Link href="/login" className="underline-offset-2 hover:underline">Back to log in</Link>
      </p>
    </form>
  );
}
