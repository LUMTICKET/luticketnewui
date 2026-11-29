"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ROLES, businessTypeFromServer } from "@/lib/roles";
import type { AuthUser } from "@/lib/auth";
import { workspaceHasPage, workspaceHref, type WorkspaceRole } from "@/lib/workspace-nav";
import { formatPrice } from "@/lib/format";
import { posterSrc } from "@/lib/poster";
import { NavIcon } from "../NavIcon";
import { GlassTrend } from "../GlassTrend";
import { useWorkspace } from "../WorkspaceContext";
import { useDashboardData } from "../useDashboardData";

interface OverviewContent {
  tagline: string;
  /** Fallback KPIs shown only when the live data can't be loaded. */
  kpis: { label: string; value: string; hint?: string }[];
  actions: { slug: string; title: string; body: string }[];
  /** Business roles: the role-specific last step of the onboarding checklist. */
  finalStep?: { slug: string; title: string; body: string };
}

const OVERVIEW: Record<WorkspaceRole, OverviewContent> = {
  "bus-operator": {
    tagline: "Publish routes and schedules, keep your fleet compliant, and watch seats sell across the region.",
    kpis: [
      { label: "Departures today", value: "6" },
      { label: "Seats sold (7 days)", value: "1,284" },
      { label: "Average occupancy", value: "78%" },
      { label: "Pending settlement", value: "MWK 486,000" },
    ],
    actions: [
      { slug: "schedules", title: "Schedules & fleet", body: "Departures, vehicles and seat-hold rules." },
      { slug: "trips/new", title: "Publish a trip", body: "List a new departure with seat classes and pricing." },
      { slug: "bookings", title: "Bookings", body: "Process bookings and cancellations." },
      { slug: "scanning", title: "Ticket scanning", body: "Validate boarding passes, online or offline." },
    ],
    finalStep: { slug: "trips/new", title: "Publish your first trip", body: "Add a route, departure time and seat classes." },
  },
  courier: {
    tagline: "Run your parcel queue, dispatch couriers, and close every delivery with a verifiable record.",
    kpis: [
      { label: "Parcels in queue", value: "14" },
      { label: "Out for delivery", value: "5" },
      { label: "Delivered today", value: "23" },
      { label: "Compliance alerts", value: "2", hint: "Renew before accounts are suspended" },
    ],
    actions: [
      { slug: "parcels", title: "Parcel queue", body: "Move parcels through each handling stage." },
      { slug: "dispatch", title: "Couriers & dispatch", body: "See who's available and assign parcels." },
      { slug: "scanning", title: "Delivery scanning", body: "Confirm handovers and deliveries." },
      { slug: "compliance", title: "Compliance", body: "Licences, registrations and insurance." },
    ],
    finalStep: { slug: "dispatch", title: "Set up couriers & dispatch", body: "Add your couriers and the zones they cover." },
  },
  organizer: {
    tagline: "Create events and ticket types, sell across the region, and validate entry at the gate.",
    kpis: [
      { label: "Live events", value: "3" },
      { label: "Tickets sold", value: "948" },
      { label: "Gross presales", value: "MWK 24.7M" },
      { label: "Check-in rate", value: "71%" },
    ],
    actions: [
      { slug: "events/new", title: "Create event", body: "Set ticket types, capacity and pricing." },
      { slug: "events", title: "My events", body: "Everything you've published." },
      { slug: "scanning", title: "Entry scanning", body: "Validate tickets at the gate." },
      { slug: "reports", title: "Sales & attendance", body: "Tickets sold against capacity." },
    ],
    finalStep: { slug: "events/new", title: "Create your first event", body: "Publish an event with its ticket types." },
  },
  agent: {
    tagline: "Sell tickets and register parcels in person, and reconcile your till at the end of every day.",
    kpis: [
      { label: "Sales today", value: "12" },
      { label: "Cash in till", value: "MWK 62,000" },
      { label: "Float used", value: "62%", hint: "Limit MWK 100,000" },
      { label: "Commission earned", value: "MWK 4,180" },
    ],
    actions: [
      { slug: "sell", title: "Sell & register", body: "Tickets and parcels for walk-in customers." },
      { slug: "transactions", title: "Transactions", body: "Today's sales by payment method." },
      { slug: "reconciliation", title: "End of day", body: "Count your till and close the day." },
      { slug: "team", title: "Team", body: "Individually attributable staff accounts." },
    ],
    finalStep: { slug: "sell", title: "Make your first sale", body: "Sell a ticket or register a parcel." },
  },
  staff: {
    tagline: "System administration and customer support for Lumina Holdings.",
    kpis: [
      { label: "KYC pending", value: "3" },
      { label: "Active merchants", value: "42" },
      { label: "Payouts pending", value: "5" },
      { label: "Reconciliation flags", value: "1", hint: "Needs review" },
    ],
    actions: [
      { slug: "kyc", title: "KYC review", body: "Approve, reject or request re-verification." },
      { slug: "operators", title: "Operators & agents", body: "Commission and account controls." },
      { slug: "support", title: "Support console", body: "Look up bookings and parcels." },
      { slug: "reconciliation", title: "Payment reconciliation", body: "Resolve payment/booking mismatches." },
    ],
  },
};

/** Display label for the account's business type — API name first, prettified slug as fallback. */
function ventureLabel(user: AuthUser | null) {
  const name = user?.businessType?.name;
  if (name) return name;
  const slug = businessTypeFromServer(user)?.slug;
  if (!slug) return null;
  const words = slug.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}


interface SaleRow {
  id: string;
  event: string;
  image: string | null;
  quantity: number;
  amount: number;
  currency: string;
  method: string;
  status: string;
  at: Date | null;
}

interface TicketSlide {
  id: string;
  title: string;
  meta: string;
  image: string | null;
  sold: number;
  remaining: number | null;
  capacity: number | null;
  revenue: number;
  currency: string;
}

/** Sample data shown only when the account has no business profile yet. */
const SAMPLE_SALES = (): SaleRow[] => {
  const now = Date.now();
  const rows: [string, number, number, string, string, number][] = [
    ["Lake of Stars Festival", 2, 60000, "airtel", "succeeded", 0.4],
    ["Blantyre Jazz Night", 4, 48000, "tnm", "succeeded", 5],
    ["Lake of Stars Festival", 1, 30000, "card", "succeeded", 27],
    ["Comedy Club Live", 3, 21000, "airtel", "pending", 30],
    ["Blantyre Jazz Night", 2, 24000, "tnm", "succeeded", 52],
  ];
  return rows.map(([event, quantity, amount, method, status, hours], i) => ({
    id: `demo-${i}`,
    event,
    image: null,
    quantity,
    amount,
    currency: "MWK",
    method,
    status,
    at: new Date(now - hours * 3_600_000),
  }));
};

const SAMPLE_SLIDE: TicketSlide = {
  id: "demo",
  title: "Lake of Stars Festival",
  meta: "Sample listing · Mangochi",
  image: null,
  sold: 412,
  remaining: 588,
  capacity: 1000,
  revenue: 12360000,
  currency: "MWK",
};

const METHOD_LABEL: Record<string, string> = { card: "Card", tnm: "TNM Mpamba", airtel: "Airtel Money" };

const glassPanel = "glass relative overflow-hidden rounded-[1.75rem]";

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function Dot({ tone }: { tone: "gold" | "green" | "blue" }) {
  const c = tone === "gold" ? "bg-gold-400" : tone === "green" ? "bg-success" : "bg-navy-300";
  return <span aria-hidden className={`inline-block h-2 w-2 rounded-full ${c}`} />;
}

function StatusPill({ status }: { status: string }) {
  const ok = status === "succeeded";
  const bad = status === "failed" || status === "cancelled";
  const cls = ok ? "bg-success/20 text-[#7fe0ae]" : bad ? "bg-error/25 text-[#ff9aa3]" : "bg-gold-500/20 text-gold-300";
  const label = ok ? "Paid" : bad ? "Failed" : "Pending";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{label}</span>;
}

function TicketThumb({ src, className = "" }: { src: string | null; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`object-cover ${className}`} loading="lazy" />
  ) : (
    <span aria-hidden className={`flex items-center justify-center bg-gradient-to-br from-gold-500/40 to-navy-600/50 text-gold-200 ${className}`}>
      <NavIcon slug="events" size={18} />
    </span>
  );
}

export function WorkspaceOverview() {
  const { role, token, user, profile, profileError, reloadProfile } = useWorkspace();
  const config = ROLES[role];
  const content = OVERVIEW[role];
  const firstName = user?.name?.split(" ")[0];
  const businessName = profile?.businessName ?? user?.businessName ?? null;
  const ventureType = ventureLabel(user);
  const live = Boolean(profile);

  const data = useDashboardData(token, profile?.id ?? null);

  const [slideIndex, setSlideIndex] = useState(0);
  const [metric, setMetric] = useState<"tickets" | "revenue">("tickets");
  const [sort, setSort] = useState<"latest" | "amount">("latest");

  // Every successful or pending customer ticket payment, joined to its event.
  const { sales, slides, currency } = useMemo(() => {
    if (!live) return { sales: SAMPLE_SALES(), slides: [SAMPLE_SLIDE], currency: "MWK" };

    const eventById = new Map(data.events.map((e) => [String(e.id), e]));
    const ticketPayments = data.payments.filter((p) => p.paymentType === "ticket-purchase");
    const cur =
      ticketPayments.find((p) => p.currency)?.currency ??
      Object.values(data.details).flatMap((d) => d.tickets ?? [])[0]?.currency ??
      "MWK";

    const rows: SaleRow[] = ticketPayments.map((p) => {
      const eventId = p.metadata?.intent?.eventId;
      const event = eventId !== undefined ? eventById.get(String(eventId)) : undefined;
      const qty = Number(p.metadata?.intent?.quantity ?? 1);
      return {
        id: String(p.id),
        event: event?.title ?? "Ticket purchase",
        image: posterSrc(event?.image),
        quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
        amount: typeof p.amount === "number" ? p.amount : 0,
        currency: p.currency ?? cur,
        method: p.method ?? "",
        status: p.status ?? "pending",
        at: p.paidAt ? new Date(p.paidAt) : null,
      };
    });
    // Keep the event id alongside, for per-event totals.
    const paidByEvent = new Map<string, { sold: number; revenue: number }>();
    ticketPayments.forEach((p, i) => {
      if (p.status !== "succeeded") return;
      const key = String(p.metadata?.intent?.eventId ?? "");
      const acc = paidByEvent.get(key) ?? { sold: 0, revenue: 0 };
      acc.sold += rows[i].quantity;
      acc.revenue += rows[i].amount;
      paidByEvent.set(key, acc);
    });

    const now = Date.now();
    const ordered = [...data.events].sort((a, b) => {
      const ta = new Date(a.startsAt).getTime();
      const tb = new Date(b.startsAt).getTime();
      const ua = ta >= now ? 0 : 1;
      const ub = tb >= now ? 0 : 1;
      return ua - ub || (ua === 0 ? ta - tb : tb - ta);
    });

    const list: TicketSlide[] = ordered.map((event) => {
      const tickets = data.details[String(event.id)]?.tickets ?? [];
      const capacity = tickets.reduce((n, t) => n + (t.capacity ?? 0), 0);
      const remaining = tickets.reduce((n, t) => n + (t.remaining ?? 0), 0);
      const paid = paidByEvent.get(String(event.id));
      const when = new Date(event.startsAt);
      return {
        id: String(event.id),
        title: event.title,
        meta: [
          Number.isNaN(when.getTime()) ? null : when.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }),
          event.location,
        ]
          .filter(Boolean)
          .join(" · "),
        image: posterSrc(event.image),
        sold: tickets.length ? Math.max(0, capacity - remaining) : (paid?.sold ?? 0),
        remaining: tickets.length ? remaining : null,
        capacity: tickets.length ? capacity : null,
        revenue: paid?.revenue ?? 0,
        currency: cur,
      };
    });
    return { sales: rows, slides: list, currency: cur };
  }, [live, data.events, data.details, data.payments]);

  const slide = slides.length ? slides[Math.min(slideIndex, slides.length - 1)] : null;

  const paidSales = useMemo(() => sales.filter((s) => s.status === "succeeded"), [sales]);
  const totalRevenue = paidSales.reduce((n, s) => n + s.amount, 0);
  const totalSold = paidSales.reduce((n, s) => n + s.quantity, 0);

  // Last 14 days of paid sales, bucketed by day.
  const trend = useMemo(() => {
    const days: Date[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      days.push(d);
    }
    const buckets = new Map(days.map((d) => [dayKey(d), { tickets: 0, revenue: 0 }]));
    paidSales.forEach((s) => {
      if (!s.at) return;
      const b = buckets.get(dayKey(s.at));
      if (b) {
        b.tickets += s.quantity;
        b.revenue += s.amount;
      }
    });
    return days.map((d) => ({
      label: d.toLocaleDateString(undefined, { day: "numeric", month: "short" }),
      value: buckets.get(dayKey(d))?.[metric] ?? 0,
    }));
  }, [paidSales, metric]);

  const latest = [...sales].filter((s) => s.at).sort((a, b) => (b.at?.getTime() ?? 0) - (a.at?.getTime() ?? 0))[0];
  const history = useMemo(() => {
    const copy = [...sales];
    copy.sort((a, b) => (sort === "amount" ? b.amount - a.amount : (b.at?.getTime() ?? 0) - (a.at?.getTime() ?? 0)));
    return copy.slice(0, 8);
  }, [sales, sort]);

  const pct = slide?.capacity ? Math.round((slide.sold / slide.capacity) * 100) : null;
  const historyHref = workspaceHasPage(role, "finance")
    ? workspaceHref(role, "finance")
    : workspaceHasPage(role, "transactions")
      ? workspaceHref(role, "transactions")
      : workspaceHref(role, "reports");
  const eventsHref = workspaceHref(role, workspaceHasPage(role, "events") ? "events" : "trips");

  const incomplete = config.business && (!profile || profile.isVerified !== true);
  const facts = [
    businessName && { label: "Business", value: businessName },
    ventureType && { label: "Type", value: ventureType },
    user?.businessId && { label: "ID", value: user.businessId, mono: true },
  ].filter(Boolean) as { label: string; value: string; mono?: boolean }[];

  const th = "px-4 pb-1 text-left text-xs font-medium text-navy-300";
  const td = "bg-white/[0.07] px-4 py-3 first:rounded-l-2xl last:rounded-r-2xl";

  return (
    <div className="flex flex-col gap-5">
      {/* header */}
      <section className="flex flex-wrap items-end justify-end gap-4 px-1 pt-1 empty:hidden lg:justify-between">
        <div className="hidden min-w-0 lg:block">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{config.workspace}</h1>
          <p className="mt-1.5 max-w-xl text-sm text-navy-200">
            Welcome{firstName ? `, ${firstName}` : ""}. {content.tagline}
          </p>
          {facts.length > 0 && (
            <dl className="mt-3 flex flex-wrap gap-2">
              {facts.map((fact) => (
                <div key={fact.label} className="glass-soft flex items-center gap-2 rounded-full px-3 py-1 text-xs">
                  <dt className="text-navy-300">{fact.label}</dt>
                  <dd className={`font-semibold text-white ${fact.mono ? "font-mono" : ""}`}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!live && (
            <span className="rounded-full bg-gold-500/20 px-3 py-1.5 text-xs font-semibold text-gold-300">Sample data</span>
          )}
          {live && data.loading && <span className="text-xs text-navy-300">Refreshing…</span>}
          {live && (
            <button
              type="button"
              onClick={() => {
                data.reload();
                void reloadProfile();
              }}
              className="glass-soft rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              Refresh
            </button>
          )}
        </div>
      </section>

      {profileError && (
        <p role="alert" className="rounded-2xl bg-error/20 px-4 py-3 text-sm text-[#ffb3ba]">{profileError}</p>
      )}
      {live && Object.keys(data.errors).length > 0 && (
        <p role="alert" className="rounded-2xl bg-error/20 px-4 py-3 text-sm text-[#ffb3ba]">
          Some live data couldn&apos;t load ({Object.values(data.errors).join("; ")}).
        </p>
      )}

      {incomplete && (
        <Link
          href={workspaceHref(role, "profile")}
          className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-sm transition-colors hover:bg-white/10"
        >
          <span className="flex items-center gap-3 text-navy-100">
            <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-500/20 text-gold-300">
              <NavIcon slug="compliance" size={16} />
            </span>
            {!profile ? "Complete your business profile to start selling and receiving payouts." : "Your verification is in review. We’ll notify you once it’s approved."}
          </span>
          <span className="font-semibold text-gold-300">{!profile ? "Set up profile" : "View status"} →</span>
        </Link>
      )}

      {/* hero + analytics */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* current ticket */}
        <section aria-label="Current ticket" className={`${glassPanel} flex min-h-[29rem] flex-col sm:min-h-[23rem]`}>
          {slide?.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={slide.image}
              alt={`${slide.title} poster`}
              className="absolute inset-y-0 right-0 h-full w-full object-cover object-top sm:w-[62%]"
            />
          )}
          {!slide?.image && (
            <div aria-hidden className="absolute inset-y-0 right-0 hidden w-[55%] items-center justify-center sm:flex">
              <svg viewBox="0 0 200 140" className="h-56 w-auto text-gold-400/40" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 30a10 10 0 0110-10h152a10 10 0 0110 10v24a14 14 0 000 32v24a10 10 0 01-10 10H24a10 10 0 01-10-10V86a14 14 0 000-32V30z" />
                <path d="M136 20v100" strokeDasharray="4 6" />
                <circle cx="75" cy="70" r="22" />
                <path d="M65 70l7 7 14-15" />
              </svg>
            </div>
          )}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#0a1c38] via-[#0a1c38]/75 to-transparent sm:via-[#0a1c38]/55" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#061327]/80 to-transparent" />

          <div className="relative flex flex-1 flex-col justify-center px-6 pb-44 pt-8 sm:px-9 sm:pb-28">
            <p className="flex items-center gap-2 text-xs font-medium text-gold-300">
              <Dot tone="gold" /> {slide ? "Current ticket" : "No tickets yet"}
            </p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold leading-[1.1] tracking-tight text-white sm:text-[2.6rem]">
              {slide ? slide.title : "Publish your first listing"}
            </h2>
            <p className="mt-3 max-w-sm text-sm text-navy-100">
              {slide ? slide.meta : "Once you publish a ticket, its sales and remaining stock show up here."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={slide && live ? eventsHref : workspaceHref(role, content.finalStep?.slug ?? "")}
                className="inline-flex h-11 items-center rounded-xl bg-white px-6 text-sm font-semibold text-navy-950 shadow-lg shadow-black/20 transition-colors hover:bg-gold-100"
              >
                {slide && live ? "Manage listing" : (content.finalStep?.title ?? "Get started")}
              </Link>
              {pct !== null && (
                <span className="glass-soft rounded-full px-3.5 py-2 text-xs font-medium text-white">{pct}% sold</span>
              )}
            </div>
          </div>

          {/* numbers strip */}
          <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5">
            <div className="glass flex items-center gap-2 rounded-[1.4rem] bg-white/[0.12] px-5 py-4 sm:gap-4 sm:px-6">
              <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
                {[
                  { label: "Bought", value: slide ? slide.sold.toLocaleString() : "0", tone: "gold" as const },
                  {
                    label: "Remaining",
                    value: slide?.remaining != null ? slide.remaining.toLocaleString() : "—",
                    tone: "blue" as const,
                  },
                  {
                    label: "Revenue",
                    value: slide ? formatCompactMoney(slide.revenue, slide.currency) : "—",
                    tone: "green" as const,
                  },
                  { label: "Capacity", value: slide?.capacity != null ? slide.capacity.toLocaleString() : "—", tone: "gold" as const },
                ].map((item) => (
                  <div key={item.label}>
                    <dd className="text-2xl font-semibold leading-none tracking-tight text-white sm:text-[1.75rem]">{item.value}</dd>
                    <dt className="mt-2 flex items-center gap-1.5 text-xs text-navy-200">
                      <Dot tone={item.tone} /> {item.label}
                    </dt>
                  </div>
                ))}
              </dl>
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSlideIndex((i) => (i + 1) % slides.length)}
                  aria-label={`Show next ticket (${(slideIndex % slides.length) + 1} of ${slides.length})`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-action text-on-action ring-1 ring-white/20 transition-colors hover:bg-gold-500 hover:text-navy-950"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* right column */}
        <div className="flex flex-col gap-5">
          <section aria-label="Sales activity" className={`${glassPanel} p-5`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-white">Sales activity · 14 days</h2>
              <div role="group" aria-label="Chart metric" className="glass-soft flex rounded-full p-0.5 text-xs font-semibold">
                {(["tickets", "revenue"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={metric === m}
                    onClick={() => setMetric(m)}
                    className={`rounded-full px-3 py-1 capitalize transition-colors ${
                      metric === m ? "bg-gold-500 text-navy-950" : "text-navy-100 hover:text-white"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2">
              <GlassTrend
                points={trend}
                format={(v) => (metric === "revenue" ? formatCompactMoney(v, currency) : `${v} sold`)}
                summary={`Daily ${metric} over the last 14 days`}
              />
            </div>
            {!paidSales.length && <p className="mt-1 text-center text-xs text-navy-300">No paid sales in this period yet.</p>}
          </section>

          <section aria-label="Latest sale" className={`${glassPanel} flex flex-1 items-stretch gap-4 p-5`}>
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <h2 className="text-sm font-medium text-white">Latest sale</h2>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-gold-300">
                  {latest ? formatPrice(latest.amount, latest.currency) : "—"}
                </p>
                <p className="mt-1 truncate text-xs text-navy-200">
                  {latest
                    ? `${latest.quantity} × ${latest.event} · ${latest.at ? relativeTime(latest.at) : ""}`
                    : "Sales appear here as customers buy."}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-gold-300">
                  <NavIcon slug="finance" size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{formatPrice(totalRevenue, currency)}</p>
                  <p className="text-xs text-navy-300">
                    Total revenue · {totalSold.toLocaleString()} ticket{totalSold === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            </div>
            <div className="glass-soft hidden w-32 shrink-0 overflow-hidden rounded-2xl sm:block">
              <TicketThumb src={latest?.image ?? slide?.image ?? null} className="h-full min-h-28 w-full" />
            </div>
          </section>
        </div>
      </div>

      {/* tickets history */}
      <section aria-label="Tickets history" className={`${glassPanel} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-medium text-white">Tickets history</h2>
          <div className="flex items-center gap-3">
            <label className="glass-soft relative flex items-center rounded-xl text-sm text-white">
              <span className="sr-only">Sort tickets history</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as "latest" | "amount")}
                className="h-10 cursor-pointer appearance-none rounded-xl bg-transparent pl-4 pr-9 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold-500/50 [&>option]:text-navy-950"
              >
                <option value="latest">Latest</option>
                <option value="amount">Highest amount</option>
              </select>
              <svg className="pointer-events-none absolute right-3" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 9l6 6 6-6" />
              </svg>
            </label>
            <Link href={historyHref} className="text-sm font-semibold text-gold-300 hover:text-gold-200">
              View all
            </Link>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-white/[0.05] px-4 py-10 text-center text-sm text-navy-200">
            No ticket purchases yet. They’ll be listed here the moment a customer buys.
          </p>
        ) : (
          <>
          <ul className="mt-4 flex flex-col gap-2.5 md:hidden">
            {history.map((row) => (
              <li key={row.id} className="glass-soft flex items-center gap-3 rounded-2xl p-3">
                <TicketThumb src={row.image} className="h-12 w-12 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">{row.event}</p>
                  <p className="mt-0.5 text-xs text-navy-200">
                    {row.quantity} ticket{row.quantity === 1 ? "" : "s"}
                    {row.at ? ` · ${row.at.toLocaleDateString(undefined, { day: "numeric", month: "short" })}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <p className="text-sm font-semibold tabular-nums text-white">{formatPrice(row.amount, row.currency)}</p>
                  <StatusPill status={row.status} />
                </div>
              </li>
            ))}
          </ul>
          <div className="glass-scrollbar mt-3 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[40rem] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr>
                  <th className={th}>Ticket</th>
                  <th className={th}>Qty</th>
                  <th className={th}>Amount</th>
                  <th className={`${th} hidden md:table-cell`}>Method</th>
                  <th className={th}>Status</th>
                  <th className={th}>Date</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr key={row.id} className="transition-colors [&:hover>td]:bg-white/[0.11]">
                    <td className={td}>
                      <span className="flex items-center gap-3">
                        <TicketThumb src={row.image} className="h-10 w-10 shrink-0 rounded-xl" />
                        <span className="max-w-[16rem] truncate font-medium text-white">{row.event}</span>
                      </span>
                    </td>
                    <td className={`${td} text-navy-100`}>
                      <span className="flex items-center gap-2"><Dot tone="gold" />{row.quantity}</span>
                    </td>
                    <td className={`${td} font-semibold text-white`}>{formatPrice(row.amount, row.currency)}</td>
                    <td className={`${td} hidden text-navy-100 md:table-cell`}>{METHOD_LABEL[row.method] ?? (row.method || "—")}</td>
                    <td className={td}><StatusPill status={row.status} /></td>
                    <td className={`${td} whitespace-nowrap text-navy-200`}>
                      {row.at ? row.at.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + " · " + row.at.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {/* quick access */}
      <section aria-label="Quick access" className={`${glassPanel} p-5 lg:hidden`}>
        <h2 className="text-sm font-medium text-white">Quick access</h2>
        <ul className="mt-4 grid grid-cols-4 gap-2">
          {content.actions.slice(0, 4).map((action, index) => (
            <li key={action.slug}>
              <Link href={workspaceHref(role, action.slug)} className="flex flex-col items-center gap-2 text-center">
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-full ${
                    index === 0 ? "bg-gold-500 text-navy-950" : "bg-white/10 text-gold-300"
                  }`}
                >
                  <NavIcon slug={action.slug} size={22} />
                </span>
                <span className="text-[11px] font-medium leading-tight text-navy-100">{action.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <nav aria-label="Quick access" className="hidden flex-wrap gap-2 px-1 lg:flex">
        {content.actions.map((action) => (
          <Link
            key={action.slug}
            href={workspaceHref(role, action.slug)}
            title={action.body}
            className="glass-soft flex items-center gap-2 rounded-full py-2 pl-3 pr-4 text-xs font-semibold text-navy-50 transition-colors hover:bg-white/15 hover:text-white"
          >
            <span className="text-gold-300"><NavIcon slug={action.slug} size={15} /></span>
            {action.title}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function formatCompactMoney(amount: number, currency: string) {
  if (amount >= 1_000_000) return `${currency} ${+(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 10_000) return `${currency} ${+(amount / 1_000).toFixed(1)}k`;
  return formatPrice(amount, currency);
}

function relativeTime(date: Date) {
  const mins = Math.round((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
