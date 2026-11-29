import { partners } from "@/lib/landing";

function Item({ name, logo }: { name: string; logo?: string }) {
  return (
    <li className="flex shrink-0 items-center gap-2.5 px-8 text-ink-muted">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" width={28} height={28} className="h-7 w-7 rounded-md object-contain" />
      ) : (
        <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-100 text-xs font-bold text-navy-700">
          {name[0]}
        </span>
      )}
      <span className="text-base font-semibold">{name}</span>
    </li>
  );
}

export function PartnersStrip() {
  return (
    <section id="partners" aria-label="Payment partners" className="scroll-mt-4 py-12">
      <p className="mb-6 text-center text-xs font-medium uppercase tracking-widest text-ink-faint">
        Our payment partners
      </p>
      <div className="marquee-mask overflow-hidden">
        <ul className="marquee-track flex w-max">
          {[0, 1].map((copy) =>
            partners.concat(partners).map((p, i) => (
              <Item key={`${copy}-${i}`} {...p} />
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
