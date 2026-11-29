"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Logo, LogoMark } from "@/components/layout/Logo";
import {
  ApiError,
  clearAuthSession,
  getAuthSession,
  getBusinessProfile,
  getCurrentUser,
  logoutSession,
  type AuthUser,
  type BusinessProfile,
} from "@/lib/auth";
import { ROLES, getStoredRole, resolveRole, roleLanding, saveRole, staffAccess, type AccountRole } from "@/lib/roles";
import { WORKSPACE_NAV, workspaceHref, type WorkspaceRole } from "@/lib/workspace-nav";
import { WorkspaceContext } from "./WorkspaceContext";
import { NavIcon } from "./NavIcon";

/** The one action a role most often starts from; shown as the pill at the top of the sidebar. */
const PRIMARY_ACTION: Record<WorkspaceRole, { slug: string; label: string }> = {
  "bus-operator": { slug: "trips/new", label: "Publish a trip" },
  courier: { slug: "parcels", label: "Open parcel queue" },
  organizer: { slug: "events/new", label: "Create event" },
  agent: { slug: "sell", label: "New sale" },
  staff: { slug: "kyc", label: "Review KYC" },
};

/** The four slugs pinned to the mobile bottom bar per role; everything else lives under the three-dot menu. */
const MOBILE_TABS: Record<WorkspaceRole, string[]> = {
  "bus-operator": ["", "trips", "bookings", "scanning"],
  courier: ["", "parcels", "dispatch", "scanning"],
  organizer: ["", "events", "scanning", "reports"],
  agent: ["", "sell", "transactions", "reconciliation"],
  staff: ["", "kyc", "operators", "support"],
};

const SHORT_LABEL: Record<string, string> = {
  "": "Home",
  trips: "Trips",
  bookings: "Bookings",
  scanning: "Scan",
  parcels: "Parcels",
  dispatch: "Dispatch",
  events: "Events",
  reports: "Reports",
  sell: "Sell",
  transactions: "Sales",
  reconciliation: "Day end",
  kyc: "KYC",
  operators: "Operators",
  support: "Support",
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning," : h < 18 ? "Good afternoon," : "Good evening,";
}

type ShellState = "checking" | "ready" | "wrong-role" | "denied";

function loginUrl(role: WorkspaceRole) {
  const next = encodeURIComponent(window.location.pathname);
  return role === "staff" ? `/login?portal=staff&next=${next}` : `/login?next=${next}`;
}

export function WorkspaceShell({ role, children }: { role: WorkspaceRole; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const config = ROLES[role];

  const [state, setState] = useState<ShellState>("checking");
  const [otherRole, setOtherRole] = useState<AccountRole | null>(null);
  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [staffPreview, setStaffPreview] = useState(false);
  const [profile, setProfile] = useState<BusinessProfile | null | undefined>(config.business ? undefined : null);
  const [profileError, setProfileError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [query, setQuery] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  useEffect(() => {
    let cancelled = false;
    const session = getAuthSession();
    if (!session) {
      router.replace(loginUrl(role));
      return;
    }

    const stored = getStoredRole();
    if (stored && stored !== role) {
      // The remembered role lives in localStorage, so it can only be compared after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOtherRole(stored);
      setState("wrong-role");
      return;
    }

    (async () => {
      let me: AuthUser | null = null;
      try {
        me = await getCurrentUser(session.token);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          clearAuthSession();
          router.replace(loginUrl(role));
          return;
        }
      }
      if (cancelled) return;

      if (role === "staff") {
        const access = staffAccess(me);
        if (access === "denied") {
          setState("denied");
          return;
        }
        setStaffPreview(access === "preview");
      }

      if (!stored) saveRole(role, true);
      setToken(session.token);
      setUser(me);
      setState("ready");

      // The account's stored businessType is the source of truth: a user who
      // signed up as an event organizer but landed here via /bus-operator is
      // redirected to their own dashboard instead of seeing the wrong workspace.
      if (me && role !== "staff") {
        const homeRole = resolveRole(me);
        // null = the account hasn't picked a venture yet — send it to venture
        // selection instead of letting it into a workspace it didn't choose.
        if (homeRole !== role) {
          if (homeRole) saveRole(homeRole, true);
          router.replace(homeRole ? roleLanding(homeRole) : "/onboarding/business-type");
          return;
        }
      }

      if (ROLES[role].business) {
        try {
          const loaded = await getBusinessProfile(session.token);
          if (!cancelled) setProfile(loaded);
        } catch (error) {
          if (!cancelled) setProfileError(error instanceof Error ? error.message : "Could not load your business profile.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [role, router]);

  const reloadProfile = useCallback(async () => {
    if (!ROLES[role].business) return;
    try {
      setProfileError("");
      setProfile(await getBusinessProfile(getAuthSession()?.token ?? ""));
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Could not load your business profile.");
    }
  }, [role]);

  async function signOut() {
    setSigningOut(true);
    const session = getAuthSession();
    if (session) await logoutSession(session.token);
    clearAuthSession();
    router.replace("/");
    router.refresh();
  }

  function switchToThisWorkspace() {
    saveRole(role, true);
    setState("checking");
    window.location.reload();
  }

  if (state === "checking") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <LogoMark size={48} className="animate-pulse" />
        <p className="text-sm text-ink-muted">Opening your workspace…</p>
      </div>
    );
  }

  if (state === "wrong-role") {
    const mine = otherRole ? ROLES[otherRole] : null;
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-16">
        <LogoMark size={44} />
        <h1 className="mt-5 text-2xl font-bold text-navy-950">This is the {config.workspace}</h1>
        <p className="mt-2 text-sm text-ink-muted">
          You&apos;re signed in as <strong className="text-navy-950">{mine?.label}</strong>, so this workspace
          isn&apos;t your home.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          {mine && (
            <Link
              href={roleLanding(otherRole)}
              className="inline-flex h-12 items-center justify-center rounded-full bg-navy-950 px-6 text-sm font-semibold text-white hover:bg-navy-800"
            >
              Go to my {mine.workspace.toLowerCase()}
            </Link>
          )}
          {role === "staff" ? (
            <Link
              href="/login?portal=staff"
              className="inline-flex h-12 items-center justify-center rounded-full border border-navy-950 px-6 text-sm font-semibold text-navy-950 hover:bg-navy-950 hover:text-white"
            >
              Staff sign-in
            </Link>
          ) : (
            <Button type="button" variant="outline" size="lg" onClick={switchToThisWorkspace}>
              Open the {config.label.toLowerCase()} workspace instead
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (state === "denied") {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-16">
        <LogoMark size={44} />
        <h1 className="mt-5 text-2xl font-bold text-navy-950">Staff access required</h1>
        <p className="mt-2 text-sm text-ink-muted">
          This account isn&apos;t provisioned for the Lumina staff console. Ask an administrator to enable it,
          or sign in with a staff account.
        </p>
        <Button type="button" variant="outline" size="lg" className="mt-6" onClick={signOut} disabled={signingOut}>
          {signingOut ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    );
  }

  // Individuals/sole traders can't invite staff (see TeamPanel) — hide the
  // nav entry rather than showing a page that immediately turns them away.
  const isIndividual = ROLES[role].business && profile?.type === "individual";
  const groups = WORKSPACE_NAV[role]
    .map((group) => ({ ...group, items: group.items.filter((item) => !(isIndividual && item.slug === "team")) }))
    .filter((group) => group.items.length > 0);
  const items = groups.flatMap((group) => group.items.map((item) => ({ ...item, href: workspaceHref(role, item.slug) })));
  // The most specific matching item wins, so /events/new highlights "Create event" but not "My events".
  const activeHref = items
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const isOverview = pathname === workspaceHref(role, "");
  const displayName = user?.name || user?.email || config.label;

  const primary = PRIMARY_ACTION[role];
  const profileStatus = !config.business
    ? null
    : !profile
      ? { label: "Profile not set up", pct: 12 }
      : profile.isVerified === true
        ? { label: "Verified business", pct: 100 }
        : { label: "Verification in review", pct: 60 };

  function runSearch(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const hit = items.find((item) => item.label.toLowerCase().includes(q));
    if (hit) {
      router.push(hit.href);
      setQuery("");
    }
  }

  const auditItem = items.find((item) => item.href.endsWith("/audit"));
  const profileItem = items.find((item) => item.href.endsWith("/profile"));
  const iconBtn =
    "flex h-10 w-10 items-center justify-center rounded-full text-navy-100 transition-colors hover:bg-white/10";

  return (
    <WorkspaceContext.Provider value={{ role, token, user, profile, profileError, reloadProfile, staffPreview }}>
      <div className="workspace-shell glass-canvas min-h-screen lg:h-dvh lg:min-h-0 lg:overflow-hidden">
        <div className="flex min-h-screen flex-col lg:h-full lg:min-h-0 lg:overflow-hidden">
          {/* top bar */}
          <header className="hidden h-20 shrink-0 items-center gap-0 lg:flex">
            <div
              className={`flex shrink-0 items-center justify-between lg:px-2 ${
                sidebarCollapsed ? "lg:w-24" : "lg:w-72 lg:px-9"
              }`}
            >
              <Link href={config.landing} aria-label={`${config.workspace} home`}>
                {sidebarCollapsed ? <LogoMark size={26} tone="light" /> : <Logo markSize={30} tone="light" />}
              </Link>
              <button
                type="button"
                onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!sidebarCollapsed}
                aria-controls="workspace-sidebar"
                title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="hidden h-8 w-8 items-center justify-center rounded-full text-navy-200 transition-colors hover:bg-white/10 lg:flex"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  {sidebarCollapsed ? (
                    <>
                      <path d="M9 5l7 7-7 7" />
                      <path d="M4 5v14" />
                    </>
                  ) : (
                    <>
                      <path d="M15 5l-7 7 7 7" />
                      <path d="M20 5v14" />
                    </>
                  )}
                </svg>
              </button>
            </div>

            <form onSubmit={runSearch} role="search" className="relative ml-auto hidden max-w-md flex-1 md:block lg:ml-0">
              <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-300" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4 4" />
              </svg>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search workspace pages"
                placeholder="Jump to a page…"
                className="h-11 w-full glass-soft rounded-full pl-11 pr-4 text-sm text-white placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-gold-500/50"
              />
            </form>

            <div className="ml-auto flex items-center gap-1 lg:pr-9">
              {auditItem && (
                <Link href={auditItem.href} aria-label="Activity" title="Activity" className={iconBtn}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15L6 16zM10 20a2 2 0 004 0" />
                  </svg>
                </Link>
              )}
              <Link href="/help" aria-label="Help centre" title="Help centre" className={iconBtn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M9.6 9.5a2.5 2.5 0 114 2c-.9.6-1.6 1-1.6 2M12 16.8h.01" />
                </svg>
              </Link>
              {profileItem && (
                <Link href={profileItem.href} aria-label="Business profile" title="Business profile" className={iconBtn}>
                  <NavIcon slug="profile" size={20} />
                </Link>
              )}
              <div className="ml-3 flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="max-w-[12rem] truncate text-sm font-medium text-white">{displayName}</p>
                  <p className="text-xs text-navy-300">{config.label}</p>
                </div>
                <span
                  aria-hidden
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-sm font-semibold text-navy-950 ring-2 ring-white/20"
                >
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  disabled={signingOut}
                  className="rounded-full px-3 py-1.5 text-sm font-medium text-navy-200 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
                >
                  {signingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            </div>
          </header>

          {/* mobile top bar */}
          <header className="flex shrink-0 items-center gap-3 px-5 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))] lg:hidden">
            {isOverview ? (
              <>
                <span
                  aria-hidden
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold-500 text-lg font-semibold text-navy-950 ring-2 ring-white/20"
                >
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-navy-200">{greeting()}</p>
                  <p className="truncate text-xl font-semibold leading-tight text-white">{displayName}</p>
                </div>
              </>
            ) : (
              <>
                <Link
                  href={config.landing}
                  aria-label="Back to overview"
                  className="glass-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </Link>
                <p className="min-w-0 flex-1 truncate text-lg font-semibold text-white">
                  {items.find((item) => item.href === activeHref)?.label ?? config.workspace}
                </p>
              </>
            )}
            {auditItem && (
              <Link
                href={auditItem.href}
                aria-label="Activity"
                className="glass-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15L6 16zM10 20a2 2 0 004 0" />
                </svg>
              </Link>
            )}
          </header>

          <div className="flex min-h-0 flex-1">
            {/* sidebar */}
            <aside
              id="workspace-sidebar"
              className={`glass hidden shrink-0 flex-col overflow-hidden rounded-[2rem] bg-navy-950/60 text-navy-100 transition-[width] duration-200 lg:mb-5 lg:ml-5 lg:flex ${
                sidebarCollapsed ? "w-[4.5rem]" : "w-64"
              }`}
            >
              <div className={`pb-2 pt-9 ${sidebarCollapsed ? "px-4" : "px-8"}`}>
                <Link
                  href={workspaceHref(role, primary.slug)}
                  aria-label={sidebarCollapsed ? primary.label : undefined}
                  title={sidebarCollapsed ? primary.label : undefined}
                  className={`flex h-11 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-200 ${
                    sidebarCollapsed ? "" : "px-2"
                  }`}
                >
                  {sidebarCollapsed ? <NavIcon slug={primary.slug} size={20} /> : primary.label}
                </Link>
              </div>

              <nav
                aria-label={`${config.workspace} navigation`}
                className={`glass-scrollbar min-h-0 flex-1 overflow-y-auto pb-4 pt-4 ${
                  sidebarCollapsed ? "px-2" : "px-5"
                }`}
              >
                {groups.map((group) => (
                  <div key={group.label} className="mt-5 first:mt-0">
                    <p className={`px-3 text-xs text-navy-300 ${sidebarCollapsed ? "sr-only" : ""}`}>
                      {group.label}
                    </p>
                    <div className="mt-1.5 flex flex-col gap-0.5">
                      {group.items.map((item) => {
                        const href = workspaceHref(role, item.slug);
                        const active = href === activeHref;
                        return (
                          <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            aria-label={sidebarCollapsed ? item.label : undefined}
                            title={sidebarCollapsed ? item.label : undefined}
                            className={`flex items-center rounded-xl py-2.5 text-sm transition-colors ${
                              sidebarCollapsed ? "justify-center px-0" : "gap-3 px-3"
                            } ${
                              active
                                ? "bg-white/15 font-semibold text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]"
                                : "font-medium text-navy-200 hover:bg-white/8 hover:text-white"
                            }`}
                          >
                            <span className={active ? "text-gold-400" : "text-navy-300"}>
                              <NavIcon slug={item.slug} />
                            </span>
                            <span className={sidebarCollapsed ? "sr-only" : ""}>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>

              <div
                className={`border-t border-white/10 py-5 text-xs ${
                  sidebarCollapsed ? "hidden" : "px-8"
                }`}
              >
                {profileStatus && (
                  <div className="mb-4">
                    <p className="font-semibold text-white">Account status</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15" role="presentation">
                      <div className="h-full rounded-full bg-gold-500" style={{ width: `${profileStatus.pct}%` }} />
                    </div>
                    <p className="mt-1.5 text-navy-200">{profileStatus.label}</p>
                  </div>
                )}
                {user?.businessId && (
                  <p className="mb-3 truncate text-navy-200">
                    Business ID <span className="font-mono font-semibold text-white">{user.businessId}</span>
                  </p>
                )}
                <Link href="/" className="font-semibold text-white hover:text-gold-300">
                  Lumticket public site ↗
                </Link>
              </div>
            </aside>

            <main className="glass-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain px-4 pb-32 pt-3 sm:px-6 lg:px-6 lg:pb-16 lg:pt-4">
              <div className="w-full">
                {staffPreview && (
                  <p role="note" className="mb-6 rounded-xl bg-warning-surface px-4 py-3 text-sm text-warning">
                    <strong>Preview access.</strong> The API doesn&apos;t report staff roles yet, so this console is open to
                    any staff-portal sign-in. Enforce staff provisioning on the API (or set
                    NEXT_PUBLIC_STAFF_EMAIL_DOMAINS) before go-live.
                  </p>
                )}
                {isOverview ? (
                  children
                ) : (
                  <div className="glass-content px-1 pb-4 pt-2 sm:px-2">{children}</div>
                )}
              </div>
            </main>
          </div>
        </div>

        {/* mobile bottom bar: four pinned tabs + a three-dot menu */}
        {(() => {
          const tabs = MOBILE_TABS[role]
            .map((slug) => items.find((item) => item.href === workspaceHref(role, slug)))
            .filter(Boolean) as typeof items;
          const tabHrefs = new Set(tabs.map((tab) => tab.href));
          const rest = items.filter((item) => !tabHrefs.has(item.href));
          const moreActive = Boolean(activeHref) && !tabHrefs.has(activeHref as string);
          return (
            <>
              <nav
                aria-label={`${config.workspace} tabs`}
                className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
              >
                <ul className="glass flex items-center justify-between rounded-[2rem] bg-[#0a1c38]/80 p-2 shadow-2xl shadow-black/40">
                  {tabs.map((tab) => {
                    const slug = tab.href === config.landing ? "" : tab.href.slice(config.landing.length + 1);
                    const active = tab.href === activeHref;
                    return (
                      <li key={tab.href}>
                        <Link
                          href={tab.href}
                          aria-label={tab.label}
                          aria-current={active ? "page" : undefined}
                          className={`flex h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all ${
                            active ? "bg-gold-500 px-4 text-navy-950" : "w-12 text-navy-200 hover:text-white"
                          }`}
                        >
                          <NavIcon slug={slug} size={21} />
                          {active && <span>{SHORT_LABEL[slug] ?? tab.label.split(" ")[0]}</span>}
                        </Link>
                      </li>
                    );
                  })}
                  <li>
                    <button
                      type="button"
                      aria-label="More"
                      aria-haspopup="dialog"
                      aria-expanded={moreOpen}
                      onClick={() => setMoreOpen(true)}
                      className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                        moreActive ? "bg-gold-500 text-navy-950" : "text-navy-200 hover:text-white"
                      }`}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                        <circle cx="5" cy="12" r="1.9" />
                        <circle cx="12" cy="12" r="1.9" />
                        <circle cx="19" cy="12" r="1.9" />
                      </svg>
                    </button>
                  </li>
                </ul>
              </nav>

              {moreOpen && (
                <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="More">
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMoreOpen(false)}
                    className="absolute inset-0 bg-black/55 backdrop-blur-sm"
                  />
                  <div className="glass-canvas absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-[2rem] border-t border-white/15 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl">
                    <span aria-hidden className="mx-auto block h-1 w-10 rounded-full bg-white/25" />
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-base font-semibold text-white">More</p>
                      <button
                        type="button"
                        onClick={() => setMoreOpen(false)}
                        aria-label="Close"
                        className="glass-soft flex h-9 w-9 items-center justify-center rounded-full text-white"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    </div>

                    <ul className="mt-4 grid grid-cols-3 gap-3">
                      {rest.map((item) => {
                        const slug = item.href.slice(config.landing.length + 1);
                        const active = item.href === activeHref;
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setMoreOpen(false)}
                              aria-current={active ? "page" : undefined}
                              className={`flex h-full flex-col items-center gap-2 rounded-2xl px-2 py-4 text-center text-xs font-medium leading-tight ${
                                active ? "bg-gold-500 text-navy-950" : "glass-soft text-navy-50"
                              }`}
                            >
                              <span className={active ? "text-navy-950" : "text-gold-300"}>
                                <NavIcon slug={slug} size={22} />
                              </span>
                              {item.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="mt-5 flex flex-col gap-2 border-t border-white/10 pt-4 text-sm">
                      <Link href="/help" onClick={() => setMoreOpen(false)} className="glass-soft rounded-2xl px-4 py-3 font-medium text-white">
                        Help centre
                      </Link>
                      <Link href="/" className="glass-soft rounded-2xl px-4 py-3 font-medium text-white">
                        Lumticket public site ↗
                      </Link>
                      <button
                        type="button"
                        onClick={signOut}
                        disabled={signingOut}
                        className="rounded-2xl bg-error/20 px-4 py-3 text-left font-semibold text-[#ffb3ba] disabled:opacity-50"
                      >
                        {signingOut ? "Signing out…" : "Sign out"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </div>
    </WorkspaceContext.Provider>
  );
}
