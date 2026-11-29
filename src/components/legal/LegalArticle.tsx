import { PageHero } from "@/components/layout/PageHero";

export function LegalArticle({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <PageHero
        eyebrow="Legal & safety"
        title={title}
        intro={`Last updated ${updated}`}
        back={{ href: "/", label: "Back to Lumticket" }}
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4">{children}</div>
      </div>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-surface-alt p-6 sm:p-8">
      <h2 className="text-lg font-medium tracking-tight text-navy-950">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-ink-muted">
        {children}
      </div>
    </section>
  );
}
