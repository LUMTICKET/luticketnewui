import Link from "next/link";
import { LinkButton } from "@/components/ui/Button";
import { PageHero } from "@/components/layout/PageHero";

export const metadata = {
  title: "You're offline — Lumticket",
};

export default function OfflinePage() {
  return (
    <div>
      <PageHero
        align="center"
        eyebrow="No connection"
        title="You're offline"
        intro="This page hasn't been saved for offline use yet. Reconnect to search or book."
      >
        <LinkButton href="/" variant="accent" size="lg">
          Back to home
        </LinkButton>
      </PageHero>
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl bg-surface-alt p-6 text-center sm:p-8">
          <span aria-hidden className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold-100 text-gold-700">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01M3 3l18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 className="mt-4 text-lg font-medium tracking-tight text-navy-950">Still available offline</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Recently viewed tickets and parcel status stay available without a connection.{" "}
            <Link href="/parcels" className="font-medium text-navy-950 underline">Track a parcel</Link>{" "}
            and saved QR tickets may still work.
          </p>
        </div>
      </div>
    </div>
  );
}
