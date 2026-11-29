import { CountUp } from "./CountUp";
import { RemoteImage } from "./RemoteImage";
import { heroPhoto, landingStats, partners, teamPhotos } from "@/lib/landing";

export function StatsBento() {
  const { businessesRegistered, operationalCountries, liveCountryNames, eventsHosted } = landingStats;
  return (
    <section id="stats" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-16 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">• About us</p>
        <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-medium leading-tight tracking-tight text-navy-950 sm:text-5xl">
          A ticketing partner for businesses that are{" "}
          <span className="text-ink-faint">growing across the region</span>
        </h2>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* businesses registered */}
        <div className="relative flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-3xl bg-sky-600 p-4 md:row-span-2">
          <RemoteImage src={heroPhoto} alt="Registered business owner" className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />
          <div className="relative rounded-2xl bg-white p-5">
            <p className="text-5xl font-medium tracking-tight text-navy-950">
              <CountUp value={businessesRegistered} suffix="+" />
            </p>
            <p className="mt-2 text-sm text-ink-muted">Businesses registered on Lumticket</p>
          </div>
        </div>

        {/* partners */}
        <div className="flex min-h-[15rem] flex-col justify-between rounded-3xl bg-surface-sunken p-6">
          <p className="text-sm text-ink-muted">Payment partners</p>
          <p className="text-5xl font-medium tracking-tight text-navy-950">
            <CountUp value={partners.length} />
          </p>
          <div>
            <div className="mb-3 flex -space-x-2">
              {teamPhotos.map((src, i) => (
                <RemoteImage key={i} src={src} alt="" className="h-9 w-9 rounded-full border-2 border-surface-sunken" />
              ))}
            </div>
            <p className="text-sm text-ink-muted">
              {partners.slice(0, 3).map((p) => p.name).join(", ")} and more keep payments quick and trusted.
            </p>
          </div>
        </div>

        {/* countries */}
        <div className="flex min-h-[15rem] flex-col justify-between rounded-3xl bg-gold-400 p-6 text-navy-950">
          <p className="text-sm">Operational countries</p>
          <p className="text-5xl font-medium tracking-tight">
            <CountUp value={operationalCountries} />
          </p>
          <p className="text-sm">Live in {liveCountryNames.join(", ")} — more SADC markets coming.</p>
        </div>

        {/* events */}
        <div className="flex min-h-[10rem] items-end justify-between rounded-3xl bg-navy-950 p-6 text-white md:col-span-2">
          <p className="text-sm text-white/80">Events ticketed through Lumticket</p>
          <p className="text-5xl font-medium tracking-tight">
            <CountUp value={eventsHosted} suffix="+" />
          </p>
        </div>
      </div>
    </section>
  );
}
