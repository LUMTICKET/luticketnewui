import Link from "next/link";
import { HomeNav } from "./HomeNav";
import { RemoteImage } from "./RemoteImage";
import { heroPhoto } from "@/lib/landing";

const card =
  "hero-card absolute top-1/2 rounded-2xl bg-white p-3 text-navy-950 shadow-[0_20px_40px_-12px_rgba(4,32,69,0.45)]";

function Bars({ values }: { values: number[] }) {
  return (
    <div className="flex h-16 items-end gap-1.5">
      {values.map((v, i) => (
        <span key={i} className="flex-1 rounded-sm bg-navy-950" style={{ height: `${v}%`, opacity: 0.35 + v / 160 }} />
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section className="p-2 sm:p-3">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-[linear-gradient(180deg,#021733_0%,#042045_55%,#0c2c56_100%)]">
        {/* grassy hills */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]">
          <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d="M0 120 C200 40 380 70 560 110 C760 160 960 60 1200 100 V300 H0Z" fill="#14532d" />
            <path d="M0 180 C220 110 420 150 620 170 C820 190 1000 120 1200 160 V300 H0Z" fill="#1f7a3d" />
            <path d="M0 240 C240 190 460 230 680 240 C900 250 1060 205 1200 225 V300 H0Z" fill="#2f9e4f" />
          </svg>
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0c2c56] to-transparent" />
        </div>

        <HomeNav />

        <div className="relative z-10 mx-auto max-w-3xl px-5 pt-10 text-center sm:pt-14">
          <h1 className="text-4xl font-medium leading-[1.05] tracking-tight text-white sm:text-6xl">
            Sell tickets and grow
            <br />
            <span className="text-white/70">your event business</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
            Lumticket gives organizers, bus operators, couriers and agents one workspace
            for ticketing, payouts and teams across the SADC region.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-navy-950/80 px-7 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur hover:bg-navy-950 sm:w-auto"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-gold-400 pl-7 pr-2 text-xs font-semibold uppercase tracking-widest text-navy-950 hover:bg-gold-300 sm:w-auto"
            >
              Sign up
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-950 text-white">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path d="M3 9l6-6M4 3h5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          </div>
        </div>

        {/* floating cards */}
        <div className="relative z-10 mx-auto mt-10 h-[17rem] max-w-6xl overflow-hidden sm:h-[24rem]" style={{ perspective: "1400px" }}>
          <div className={`${card} left-[2%] hidden w-28 lg:block`} style={{ transform: "translateY(-50%) rotateY(38deg) scale(.85)" }}>
            <p className="text-[10px] text-ink-muted">Tickets sold</p>
            <p className="text-lg font-semibold">8,420</p>
            <Bars values={[40, 65, 50, 80, 95]} />
          </div>
          <div className={`${card} left-[12%] hidden w-36 md:block`} style={{ transform: "translateY(-50%) rotateY(28deg)" }}>
            <p className="text-[10px] text-ink-muted">This month</p>
            <p className="text-xl font-semibold">MWK 4.9M</p>
            <div className="mt-2 h-1.5 rounded-full bg-navy-100"><div className="h-full w-3/4 rounded-full bg-navy-950" /></div>
            <div className="mt-3 space-y-1.5 text-[10px] text-ink-muted">
              <p className="flex justify-between"><span>Regular</span><span>MWK 12k</span></p>
              <p className="flex justify-between"><span>VIP</span><span>MWK 30k</span></p>
            </div>
          </div>
          <div className={`${card} left-[4%] w-36 overflow-hidden !p-0 sm:left-[8%] sm:w-44 md:left-[24%]`} style={{ transform: "translateY(-50%) rotateY(14deg)" }}>
            <RemoteImage src={heroPhoto} alt="Business owner smiling" className="h-36 w-full sm:h-52" />
            <div className="absolute inset-x-2 bottom-2 flex justify-between rounded-xl bg-white/95 px-2 py-1.5 text-[10px]">
              <span><b className="block text-xs">MWK 2.6k</b>Today</span>
              <span><b className="block text-xs">1,200</b>Scans</span>
            </div>
          </div>
          <div className={`${card} right-[4%] w-40 -translate-y-1/2 sm:right-[8%] sm:w-48 md:left-1/2 md:right-auto md:w-52 md:-translate-x-1/2`}>
            <p className="text-[11px] font-semibold">Sales insight</p>
            <svg viewBox="0 0 120 50" className="mt-2 h-20 w-full" aria-hidden>
              <path d="M0 42 L20 36 L40 40 L60 24 L80 28 L100 10 L120 4" fill="none" stroke="#2f8fe8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M0 42 L20 36 L40 40 L60 24 L80 28 L100 10 L120 4 V50 H0Z" fill="#2f8fe8" opacity=".12" />
            </svg>
          </div>
          <div className={`${card} right-[24%] hidden w-44 !bg-navy-950 !text-white md:right-[24%] md:block`} style={{ transform: "translateY(-50%) rotateY(-14deg)" }}>
            <p className="text-sm font-semibold leading-snug">
              Built for events <span className="text-gold-400">&amp;</span> transport businesses
            </p>
            <p className="mt-2 text-[10px] text-white/70">Ticketing · Payouts · Teams · QR entry</p>
          </div>
          <div className={`${card} right-[12%] hidden w-36 !bg-sky-500/80 !text-white backdrop-blur md:block`} style={{ transform: "translateY(-50%) rotateY(-28deg)" }}>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-bold text-sky-600">+</span>
            <p className="mt-3 text-sm font-semibold">Instant payouts</p>
            <p className="text-[10px] text-white/80">Straight to your account</p>
          </div>
          <div className={`${card} right-[2%] hidden w-28 lg:block`} style={{ transform: "translateY(-50%) rotateY(-38deg) scale(.85)" }}>
            <p className="text-[10px] text-ink-muted">Events live</p>
            <p className="text-lg font-semibold">120+</p>
            <Bars values={[90, 60, 75, 45, 55]} />
          </div>
        </div>

        <p className="relative z-10 -mt-6 pb-8 text-center text-xs text-white/90">
          Trusted by event businesses across Malawi, Zambia and Zimbabwe
        </p>
      </div>
    </section>
  );
}
