import { Hero } from "@/components/home/Hero";
import { PartnersStrip } from "@/components/home/PartnersStrip";
import { StatsBento } from "@/components/home/StatsBento";
import { BusinessesShowcase } from "@/components/home/BusinessesShowcase";
import { EventsShowcase } from "@/components/home/EventsShowcase";

export const metadata = {
  title: "Lumticket Business — Event ticketing platform",
  description:
    "Create events, sell tickets, and manage your ticketing business with Lumticket.",
};

export default function Home() {
  return (
    <>
      <Hero />
      <PartnersStrip />
      <StatsBento />
      <BusinessesShowcase />
      <EventsShowcase />
      <footer className="border-t border-line py-8 text-center text-xs text-ink-faint">
        © {new Date().getFullYear()} Lumticket · A Lumina Holdings company
      </footer>
    </>
  );
}
