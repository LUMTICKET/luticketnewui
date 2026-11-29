import { Badge } from "@/components/ui/Badge";

export function DemoBadge() {
  return <Badge tone="warning">Sample data — not yet wired to a live backend</Badge>;
}

export function PageHeader({
  title,
  description,
  demo = false,
  action,
}: {
  title: string;
  description?: string;
  demo?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight text-navy-950 sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-ink-muted">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {demo && <DemoBadge />}
        {action}
      </div>
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`glass rounded-[1.75rem] p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
  featured = false,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: "default" | "warning";
  featured?: boolean;
}) {
  return (
    <div
      className={`glass relative flex min-h-32 min-w-0 flex-col justify-between overflow-hidden rounded-3xl p-5 ${
        featured ? "ring-1 ring-gold-400/50" : ""
      }`}
    >
      {featured && (
        <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-500/25 blur-2xl" />
      )}
      <p className="relative flex items-center gap-2 text-xs font-medium text-ink-muted">
        <span
          aria-hidden
          className={`h-1.5 w-1.5 rounded-full ${tone === "warning" ? "bg-warning" : featured ? "bg-gold-400" : "bg-navy-300"}`}
        />
        {label}
      </p>
      <div className="relative mt-4 min-w-0">
        <p
          className={`break-words text-[1.65rem] font-semibold leading-none tracking-tight tabular-nums ${
            tone === "warning" ? "text-warning" : featured ? "text-gold-200" : "text-white"
          }`}
        >
          {value}
        </p>
        {hint && <p className="mt-2 text-xs leading-snug text-ink-muted">{hint}</p>}
      </div>
    </div>
  );
}

type IconName = "edit" | "trash" | "image" | "close" | "refresh" | "plus" | "check";

const ICON_PATHS: Record<IconName, React.ReactNode> = {
  edit: <><path d="M4 20h4L19 9a2.1 2.1 0 00-3-3L5 17v3z" /><path d="M14.5 7.5l3 3" /></>,
  trash: <><path d="M5 7h14M10 11v6M14 11v6M6.5 7l.8 11a2 2 0 002 1.9h5.4a2 2 0 002-1.9l.8-11M9.5 7V5a1 1 0 011-1h3a1 1 0 011 1v2" /></>,
  image: <><rect x="3.5" y="5" width="17" height="14" rx="2.5" /><circle cx="9" cy="10.5" r="1.6" /><path d="M4 17l4.5-4.5 3.5 3.5 3-3 5 5" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  refresh: <><path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICON_PATHS[name]}
    </svg>
  );
}

/** Round icon-only button. `label` is the accessible name and the hover tooltip. */
export function IconButton({
  icon,
  label,
  tone = "default",
  size = 36,
  ...props
}: {
  icon: IconName;
  label: string;
  tone?: "default" | "danger" | "gold";
  size?: number;
} & Omit<React.ComponentPropsWithoutRef<"button">, "children" | "aria-label" | "title">) {
  const tones = {
    default: "bg-white/10 text-white hover:bg-white/20",
    gold: "bg-gold-500/20 text-gold-300 hover:bg-gold-500 hover:text-on-gold",
    danger: "bg-error/20 text-[#ff9aa3] hover:bg-error hover:text-white",
  } as const;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full transition-colors disabled:pointer-events-none disabled:opacity-50 ${tones[tone]}`}
      {...props}
    >
      <Icon name={icon} size={Math.round(size * 0.45)} />
    </button>
  );
}

export function TableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ columns }: { columns: string[] }) {
  return (
    <thead className="border-b border-white/10 text-xs text-ink-faint">
      <tr>
        {columns.map((column, index) => (
          <th key={index} className="px-4 py-3 font-medium">
            {column}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export const cell = "px-4 py-3";
export const rowClass = "border-b border-white/[0.07] transition-colors last:border-0 hover:bg-white/[0.06]";

export const inputClass =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm";
