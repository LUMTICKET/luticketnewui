"use client";

import { usePathname } from "next/navigation";
import { PageHero } from "./PageHero";

/** Pages that render their own <PageHero> (nav included), or are standalone screens. */
const OWN_HERO = ["/business", "/contact", "/help", "/about", "/legal", "/offline"];
const STANDALONE = ["/login", "/signup"];

const ROUTES: { prefix: string; eyebrow: string; title: string; intro?: string }[] = [
  { prefix: "/bus-operator", eyebrow: "Workspace", title: "Bus operator workspace", intro: "Routes, schedules, fleet and payouts." },
  { prefix: "/organizer", eyebrow: "Workspace", title: "Organizer workspace", intro: "Events, tickets, gate scanning and payouts." },
  { prefix: "/courier", eyebrow: "Workspace", title: "Courier workspace", intro: "Parcels, drivers and deliveries." },
  { prefix: "/agent", eyebrow: "Workspace", title: "Agent workspace", intro: "Sell tickets and register parcels in person." },
  { prefix: "/admin", eyebrow: "Platform", title: "Admin console", intro: "Verification, operators and support." },
  { prefix: "/dashboard", eyebrow: "Workspace", title: "Your workspace" },
  { prefix: "/bus", eyebrow: "Bus tickets", title: "Find your bus", intro: "Search routes and pick your seat." },
  { prefix: "/events", eyebrow: "Events", title: "Find an event", intro: "Browse events and book your tickets." },
  { prefix: "/parcels", eyebrow: "Parcels", title: "Send and track parcels", intro: "Register a parcel and follow it to delivery." },
  { prefix: "/bookings", eyebrow: "Bookings", title: "My bookings", intro: "Bus tickets, event tickets and parcels in one place." },
  { prefix: "/account", eyebrow: "Account", title: "My account" },
  { prefix: "/team", eyebrow: "Team", title: "Team management", intro: "Invite people and manage roles." },
  { prefix: "/invitations", eyebrow: "Team", title: "Join your team" },
  { prefix: "/onboarding", eyebrow: "Get started", title: "Set up your business" },
];

const matches = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

export function RouteHero() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  if ([...STANDALONE, ...OWN_HERO].some((p) => matches(pathname, p))) return null;
  const route = ROUTES.find((r) => matches(pathname, r.prefix));
  return (
    <PageHero
      compact
      eyebrow={route?.eyebrow ?? "Lumticket"}
      title={route?.title ?? "Lumticket"}
      intro={route?.intro}
    />
  );
}
