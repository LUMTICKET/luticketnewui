import Link from "next/link";
import { HomeNav } from "@/components/home/HomeNav";

/** Navy hero panel with grassy hills — the compact version of the landing page hero. */
export function PageHero({
  eyebrow,
  title,
  intro,
  back,
  align = "left",
  compact = false,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  back?: { href: string; label: string };
  align?: "left" | "center";
  compact?: boolean;
  children?: React.ReactNode;
}) {
  const center = align === "center";
  return (
    <section className="p-2 sm:p-3">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-[linear-gradient(180deg,#021733_0%,#042045_60%,#0c2c56_100%)]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2">
          <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d="M0 120 C200 40 380 70 560 110 C760 160 960 60 1200 100 V300 H0Z" fill="#14532d" />
            <path d="M0 180 C220 110 420 150 620 170 C820 190 1000 120 1200 160 V300 H0Z" fill="#1f7a3d" />
            <path d="M0 240 C240 190 460 230 680 240 C900 250 1060 205 1200 225 V300 H0Z" fill="#2f9e4f" />
          </svg>
        </div>
        <HomeNav />
        <div
          className={`relative z-10 mx-auto max-w-5xl px-5 sm:px-8 ${
            compact ? "pb-16 pt-6 sm:pb-20 sm:pt-8" : "pb-20 pt-10 sm:pb-24 sm:pt-12"
          } ${center ? "text-center" : ""}`}
        >
          {back && (
            <Link
              href={back.href}
              className="text-xs font-medium uppercase tracking-widest text-white/70 hover:text-gold-400"
            >
              ← {back.label}
            </Link>
          )}
          {eyebrow && (
            <p className={`text-xs font-medium uppercase tracking-widest text-gold-400 ${back ? "mt-5" : ""}`}>
              • {eyebrow}
            </p>
          )}
          <h1 className={`mt-3 max-w-3xl text-3xl font-medium leading-[1.1] tracking-tight text-white sm:text-5xl ${center ? "mx-auto" : ""}`}>
            {title}
          </h1>
          {intro && (
            <p className={`mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base ${center ? "mx-auto" : ""}`}>
              {intro}
            </p>
          )}
          {children && <div className="mt-7">{children}</div>}
        </div>
      </div>
    </section>
  );
}
