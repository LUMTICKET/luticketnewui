import Link from "next/link";
import { LinkButton } from "@/components/ui/Button";
import { PageHero } from "@/components/layout/PageHero";
import { RemoteImage } from "@/components/home/RemoteImage";
import { businessTypes } from "@/lib/landing";

export const metadata = {
  title: "For business — Lumticket",
};

const requirements: Record<string, string[]> = {
  "Bus operators": [
    "Transport operator license & TPIN",
    "Vehicle registration & roadworthiness",
    "Signed settlement agreement",
  ],
  "Courier operators": [
    "National ID or courier operating license",
    "Vehicle/rider registration & operating zones",
    "Goods-in-transit insurance (above threshold)",
  ],
  "Event organizers": [
    "National ID or business registration",
    "Venue/council approval per event",
    "Refund & cancellation policy on file",
  ],
  "Retail & POS agents": [
    "Business or sole-trader registration",
    "ID verification with photo capture",
    "POS device registration & daily limits",
  ],
};

export default function BusinessPage() {
  return (
    <div>
      <PageHero
        eyebrow="Partner with Lumticket"
        title="Reach more customers across the SADC region"
        intro="Every operator, courier, organizer, and agent completes a verification (KYC) step before going live — it keeps payouts and tickets trustworthy for everyone on the platform."
      >
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/signup" variant="accent" size="lg">
            Start onboarding
          </LinkButton>
          <LinkButton href="/login" variant="primary" size="lg" className="!bg-white/15 backdrop-blur hover:!bg-white/25">
            Log in
          </LinkButton>
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-muted">• Requirements</p>
        <h2 className="mt-3 text-3xl font-medium tracking-tight text-navy-950 sm:text-4xl">
          What you&apos;ll need for each business type
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {businessTypes.map((role) => (
            <div key={role.title} className="overflow-hidden rounded-3xl bg-surface-alt">
              <RemoteImage src={role.image} alt={role.title} className="h-44 w-full" />
              <div className="p-6">
                <h3 className="text-lg font-medium tracking-tight text-navy-950">{role.title}</h3>
                <ul className="mt-4 space-y-2 text-sm text-ink-muted">
                  {(requirements[role.title] ?? []).map((req) => (
                    <li key={req} className="flex items-start gap-2">
                      <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                      {req}
                    </li>
                  ))}
                </ul>
                <Link href={role.href} className="mt-5 inline-flex text-sm font-semibold text-navy-950 hover:text-gold-600">
                  View requirements →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-start gap-4 rounded-3xl bg-navy-950 p-8 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-medium tracking-tight">Ready to submit your documents?</h2>
            <p className="mt-1 text-sm text-white/70">
              Onboarding takes about 15 minutes; verification typically completes within 1–3 business days.
            </p>
          </div>
          <LinkButton href="/signup" variant="accent" size="lg" className="shrink-0">
            Start onboarding
          </LinkButton>
        </div>
        <div className="mt-4 flex flex-col items-start gap-3 rounded-3xl bg-surface-alt p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-medium tracking-tight text-navy-950">Already verified?</h2>
            <p className="mt-1 text-sm text-ink-muted">Manage roles and invite your business team from the workspace.</p>
          </div>
          <LinkButton href="/team" variant="outline" size="md" className="shrink-0">
            Open team workspace
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
