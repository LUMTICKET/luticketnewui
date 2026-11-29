"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { getAuthSession } from "@/lib/auth";
import { getStoredRole, roleLanding } from "@/lib/roles";
import { isWorkspaceRole } from "@/lib/workspace-nav";

const links = [
  { href: "/#stats", label: "About" },
  { href: "/#businesses", label: "Businesses" },
  { href: "/#events", label: "Events" },
  { href: "/#partners", label: "Partners" },
  { href: "/help", label: "Help" },
];

const pill =
  "inline-flex h-10 items-center justify-center rounded-full px-5 text-xs font-semibold uppercase tracking-widest transition-colors";

/** Transparent nav that sits on top of the hero. */
export function HomeNav() {
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [landing, setLanding] = useState("/login");
  const [workspace, setWorkspace] = useState(false);

  useEffect(() => {
    // Session is in localStorage (client only); read after mount to avoid hydration mismatch.
    const session = Boolean(getAuthSession());
    const role = getStoredRole();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoggedIn(session);
    setWorkspace(isWorkspaceRole(role));
    setLanding(roleLanding(role));
  }, []);

  return (
    <nav className="relative z-20 flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Link href="/" aria-label="Lumticket home">
        <Logo tone="light" />
      </Link>

      <div className="hidden items-center gap-8 lg:flex">
        {links.map((l) => (
          <Link
            key={l.label}
            href={l.href}
            className="text-xs font-medium uppercase tracking-widest text-white/90 hover:text-white"
          >
            {l.label}
          </Link>
        ))}
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        {loggedIn ? (
          <Link href={landing} className={`${pill} bg-gold-400 text-navy-950 hover:bg-gold-300`}>
            {workspace ? "My workspace" : "My account"}
          </Link>
        ) : (
          <>
            <Link href="/login" className={`${pill} bg-white/15 text-white backdrop-blur hover:bg-white/25`}>
              Log in
            </Link>
            <Link href="/signup" className={`${pill} bg-gold-400 text-navy-950 hover:bg-gold-300`}>
              Sign up
            </Link>
          </>
        )}
      </div>

      {!loggedIn && (
        <Link href="/signup" className={`${pill} ml-auto h-9 bg-gold-400 px-4 text-navy-950 hover:bg-gold-300 sm:hidden`}>
          Sign up
        </Link>
      )}

      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur lg:hidden"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          <path
            d={open ? "M3 3l12 12M15 3L3 15" : "M2 4.5h14M2 9h14M2 13.5h14"}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute inset-x-4 top-[4.5rem] z-30 rounded-2xl bg-white p-4 shadow-2xl lg:hidden">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-2 py-3 text-sm font-medium text-navy-950 hover:bg-surface-alt"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-3 flex gap-2 border-t border-line pt-4">
            {loggedIn ? (
              <Link href={landing} className="flex h-11 flex-1 items-center justify-center rounded-full bg-navy-950 text-sm font-semibold text-white">
                {workspace ? "My workspace" : "My account"}
              </Link>
            ) : (
              <>
                <Link href="/login" className="flex h-11 flex-1 items-center justify-center rounded-full border border-navy-950 text-sm font-semibold text-navy-950">
                  Log in
                </Link>
                <Link href="/signup" className="flex h-11 flex-1 items-center justify-center rounded-full bg-gold-500 text-sm font-semibold text-navy-950">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
