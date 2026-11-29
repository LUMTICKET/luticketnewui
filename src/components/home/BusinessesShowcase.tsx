import Link from "next/link";
import { RemoteImage } from "./RemoteImage";
import { businessTypes } from "@/lib/landing";

export function BusinessesShowcase() {
  return (
    <section id="businesses" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-16 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">• Businesses</p>
          <h2 className="mt-3 max-w-xl text-3xl font-medium tracking-tight text-navy-950 sm:text-4xl">
            One workspace for every kind of ticketing business
          </h2>
        </div>
        <Link href="/business" className="text-sm font-semibold text-navy-950 hover:text-gold-600">
          See requirements →
        </Link>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {businessTypes.map((b) => (
          <Link key={b.title} href={b.href} className="group relative block h-80 overflow-hidden rounded-3xl bg-navy-950">
            <RemoteImage src={b.image} alt={b.title} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <h3 className="text-lg font-semibold">{b.title}</h3>
              <p className="mt-1 text-sm text-white/80">{b.body}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
