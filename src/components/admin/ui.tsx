import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        {back ? (
          <Link href={back.href} className="mb-3 inline-flex text-xs font-semibold uppercase tracking-[0.14em] text-stone hover:text-ink">
            ← {back.label}
          </Link>
        ) : null}
        <h1 className="font-display text-[2.6rem] leading-none">{title}</h1>
        {description ? <div className="mt-2 max-w-2xl text-sm text-stone">{description}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function Card({ title, description, children, className, actions }: { title?: string; description?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn("border border-line bg-paper", className)}>
      {title ? (
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold">{title}</h2>
            {description ? <p className="mt-0.5 text-xs text-stone">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatCard({ label, value, hint, href }: { label: string; value: number | string; hint?: string; href?: string }) {
  const body = (
    <>
      <p className="text-xs font-medium text-stone">{label}</p>
      <p className="mt-2 font-display text-[2.6rem] leading-none tabular-nums">{value}</p>
      {hint ? <p className="mt-2 text-[0.7rem] text-stone">{hint}</p> : null}
    </>
  );
  return href ? (
    <Link href={href} className="block border border-line bg-paper p-5 transition-colors hover:border-ink/40">
      {body}
    </Link>
  ) : (
    <div className="border border-line bg-paper p-5">{body}</div>
  );
}

const TONES: Record<string, string> = {
  accent: "bg-bronze/10 text-bronze-ink border-bronze/30",
  positive: "bg-success/10 text-success border-success/25",
  warning: "bg-warning/10 text-warning border-warning/25",
  muted: "bg-mist text-stone border-line",
  neutral: "bg-paper text-ink/75 border-line",
  danger: "bg-danger/10 text-danger border-danger/25",
};

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: string; className?: string }) {
  return <span className={cn("inline-flex items-center whitespace-nowrap border px-2 py-0.5 text-[0.68rem] font-semibold", TONES[tone] ?? TONES.neutral, className)}>{children}</span>;
}

/** Lightweight horizontal bar chart — no charting library needed. */
export function BarList({ data, empty = "No data yet" }: { data: { label: string; value: number }[]; empty?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="text-sm text-stone">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.label}>
          <div className="flex items-baseline justify-between gap-3 text-[0.8rem]">
            <span className="truncate">{d.label}</span>
            <span className="tabular-nums text-stone">{d.value}</span>
          </div>
          <div className="mt-1 h-1.5 bg-mist">
            <div className="h-full bg-ink" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ColumnChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-44 items-end gap-2" role="img" aria-label={`Monthly leads: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`}>
      {data.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
          <span className="text-[0.68rem] tabular-nums text-stone">{d.value}</span>
          <div className="w-full bg-ink" style={{ height: `${Math.max(2, (d.value / max) * 120)}px` }} />
          <span className="text-[0.68rem] text-stone">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="border border-dashed border-ink/20 bg-paper px-6 py-14 text-center">
      <p className="font-display text-3xl">{title}</p>
      {text ? <p className="mx-auto mt-2 max-w-md text-sm text-stone">{text}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export const adminButton = {
  primary: "inline-flex min-h-10 items-center justify-center gap-2 bg-ink px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-graphite disabled:opacity-50",
  secondary: "inline-flex min-h-10 items-center justify-center gap-2 border border-ink/20 bg-paper px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink hover:border-ink disabled:opacity-50",
  danger: "inline-flex min-h-10 items-center justify-center gap-2 border border-danger/30 bg-paper px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-danger hover:bg-danger hover:text-white disabled:opacity-50",
  ghost: "inline-flex min-h-9 items-center gap-1.5 px-2 text-xs font-semibold text-ink/70 hover:text-ink",
};

export function Flash({ saved, message }: { saved?: boolean; message?: string }) {
  if (!saved && !message) return null;
  return (
    <p role="status" className="mb-6 border-l-2 border-success bg-success/5 px-4 py-3 text-sm text-success">
      {message ?? "Saved. The public website has been updated."}
    </p>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th className={cn("whitespace-nowrap border-b border-line px-4 py-3 text-left text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-stone", className)}>{children}</th>;
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("border-b border-line px-4 py-3 align-top text-sm", className)}>{children}</td>;
}
