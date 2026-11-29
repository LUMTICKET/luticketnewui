import { countries } from "./data";

const unsplash = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

/**
 * Headline numbers on the landing page.
 *
 * `businessesRegistered` and `eventsHosted` are PLACEHOLDERS — the API has no
 * public stats endpoint yet. Replace them with a fetch (e.g. GET /api/stats)
 * once one exists. Countries and partners are derived from real data below.
 */
export const landingStats = {
  businessesRegistered: 480,
  eventsHosted: 1250,
  operationalCountries: countries.filter((c) => c.live).length,
  liveCountryNames: countries.filter((c) => c.live).map((c) => c.name),
};

export const partners = [
  { name: "PayChangu" },
  { name: "OneKhusa" },
  { name: "Airtel Money", logo: "/icons/airtelmoney.png" },
  { name: "TNM Mpamba", logo: "/icons/tnm-mpamba.jpg" },
  { name: "Bank transfer", logo: "/icons/bank-icon.jpg" },
];

export const landingStatsPartnerCount = partners.length;

export const heroPhoto = unsplash("1573496359142-b8d87734a5a2", 600);

export const businessTypes = [
  {
    title: "Event organizers",
    body: "Publish events, set ticket types and validate entry at the gate.",
    href: "/business/organizers",
    image: unsplash("1540575467063-178a50c2df87"),
  },
  {
    title: "Bus operators",
    body: "List routes, manage your fleet and get paid out automatically.",
    href: "/business/bus-operators",
    image: unsplash("1544620347-c4fd4a3d5957"),
  },
  {
    title: "Courier operators",
    body: "Register parcels, assign drivers and track deliveries end to end.",
    href: "/business/couriers",
    image: unsplash("1566576721346-d4a3b4eaeb55"),
  },
  {
    title: "Retail & POS agents",
    body: "Sell tickets and register parcels in person, on Lumticket's behalf.",
    href: "/business/agents",
    image: unsplash("1556740738-b6a63e27c4df"),
  },
];

export const showcaseEvents = [
  {
    title: "Lake of Stars Weekend",
    meta: "Festival · Mangochi",
    image: unsplash("1514525253161-7a46d19cd819"),
    tag: "Selling fast",
  },
  {
    title: "Live Nights Concert",
    meta: "Concert · Lilongwe",
    image: unsplash("1501386761578-eac5c94b800a"),
    tag: "On sale",
  },
  {
    title: "Business Leaders Summit",
    meta: "Conference · Blantyre",
    image: unsplash("1540575467063-178a50c2df87"),
    tag: "On sale",
  },
  {
    title: "Rooftop Party Night",
    meta: "Party · Lusaka",
    image: unsplash("1492684223066-81342ee5ff30"),
    tag: "Selling fast",
  },
];

export const teamPhotos = [
  unsplash("1507679799987-c73779587ccf", 200),
  unsplash("1531123897727-8f129e1688ce", 200),
  unsplash("1521737604893-d14cc237f11d", 200),
];
