import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata = {
  title: "Reset your password — Lumticket",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      heading="Reset your password"
      intro="We'll email a one-time code to the email on your account, then you can choose a new password."
      panelTitle="Back in your dashboard in a minute"
      panelText="Confirm the code we email you, set a new password, and log in again. Your listings and sales are untouched."
      footer={
        <p>
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-navy-950 hover:text-gold-600">Log in</Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
