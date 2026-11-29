import Link from "next/link";
import { RemoteImage } from "./RemoteImage";
import { showcaseEvents } from "@/lib/landing";

export function EventsShowcase() {
  return (
    <section id="events" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-16 sm:px-6">
      <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">• Events</p>
      <h2 className="mt-3 max-w-xl text-3xl font-medium tracking-tight text-navy-950 sm:text-4xl">
        Events sold out faster with Lumticket
      </h2>
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {showcaseEvents.map((e) => (
          <article key={e.title} className="overflow-hidden rounded-3xl border border-line bg-white">
            <div className="relative aspect-[4/5]">
              <RemoteImage src={e.image} alt={e.title} className="h-full w-full" />
              <span className="absolute left-3 top-3 rounded-full bg-gold-400 px-3 py-1 text-[11px] font-semibold text-navy-950">
                {e.tag}
              </span>
            </div>
            <div className="p-4">
              <h3 className="text-sm font-semibold text-navy-950 sm:text-base">{e.title}</h3>
              <p className="mt-1 text-xs text-ink-muted sm:text-sm">{e.meta}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs text-ink-faint">Sample events shown for illustration.</p>

      <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl bg-navy-950 p-8 text-white sm:flex-row sm:items-center sm:p-10">
        <div>
          <h3 className="text-2xl font-medium sm:text-3xl">Ready to put your events on Lumticket?</h3>
          <p className="mt-2 text-sm text-white/70">Create your business account and start selling in minutes.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 text-xs font-semibold uppercase tracking-widest hover:bg-white hover:text-navy-950">
            Log in
          </Link>
          <Link href="/signup" className="inline-flex h-12 items-center rounded-full bg-gold-400 px-6 text-xs font-semibold uppercase tracking-widest text-navy-950 hover:bg-gold-300">
            Sign up
          </Link>
        </div>
      </div>
    </section>
  );
}
