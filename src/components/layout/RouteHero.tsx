"use client";

import { usePathname } from "next/navigation";
import { isWorkspacePath } from "@/lib/roles";
import { PageHero } from "./PageHero";

/** Pages that render their own <PageHero> (nav included), or are standalone screens. */
const OWN_HERO = ["/business", "/contact", "/help", "/about", "/legal", "/offline"];
const STANDALONE = ["/login", "/signup", "/forgot-password"];

const ROUTES: { prefix: string; eyebrow: string; title: string; intro?: string }[] = [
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
  if (pathname === "/" || isWorkspacePath(pathname) || matches(pathname, "/dashboard")) return null;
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
