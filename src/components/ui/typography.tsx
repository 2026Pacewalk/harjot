import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Renders admin-entered text, turning "\n" into line breaks. */
export function Lines({ text }: { text?: string | null }) {
  if (!text) return null;
  const parts = text.split("\n");
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 ? <br /> : null}
        </span>
      ))}
    </>
  );
}

/** Simple rich text: blank line = paragraph, "## " = subheading. No HTML is interpreted. */
export function RichText({ text, className }: { text?: string | null; className?: string }) {
  if (!text) return null;
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className={cn("prose-editorial", className)}>
      {blocks.map((block, i) =>
        block.startsWith("## ") ? (
          <h2 key={i}>{block.slice(3)}</h2>
        ) : (
          <p key={i}>
            <Lines text={block} />
          </p>
        ),
      )}
    </div>
  );
}

export function Eyebrow({ children, className, dark }: { children: ReactNode; className?: string; dark?: boolean }) {
  return <p className={cn("eyebrow", dark ? "text-bronze-soft" : "text-bronze-ink", className)}>{children}</p>;
}

type SectionHeaderProps = {
  index?: string;
  label?: string;
  heading: string;
  text?: string | null;
  action?: ReactNode;
  dark?: boolean;
  as?: "h1" | "h2";
  size?: "lg" | "xl";
  className?: string;
};

/** Magazine-style section header: folio number, hairline, label, headline. */
export function SectionHeader({ index, label, heading, text, action, dark, as: Tag = "h2", size = "lg", className }: SectionHeaderProps) {
  return (
    <header className={cn("grid gap-8 md:grid-cols-12 md:items-end", className)}>
      <div className="md:col-span-7" data-reveal>
        {(index || label) && (
          <div className={cn("mb-6 flex items-center gap-4", dark ? "text-bronze-soft" : "text-bronze-ink")}>
            {index ? <span className="eyebrow tabular-nums">{index}</span> : null}
            {index ? <span className="hairline w-10" aria-hidden /> : null}
            {label ? <span className="eyebrow">{label}</span> : null}
          </div>
        )}
        <Tag className={cn("font-display", size === "xl" ? "text-display-xl" : "text-display-lg")}>
          <Lines text={heading} />
        </Tag>
      </div>
      {(text || action) && (
        <div className="flex flex-col items-start gap-6 md:col-span-5 md:items-end md:text-right" data-reveal style={{ ["--reveal-delay" as string]: 120 }}>
          {text ? <p className={cn("max-w-md text-[1.02rem] leading-relaxed", dark ? "text-white/65" : "text-stone")}>{text}</p> : null}
          {action}
        </div>
      )}
    </header>
  );
}

export function SampleBadge({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span
      className={cn(
        "eyebrow inline-flex items-center gap-1.5 border px-2 py-1 !text-[0.6rem]",
        dark ? "border-white/25 bg-black/40 text-white/80 backdrop-blur" : "border-ink/15 bg-ivory/90 text-stone backdrop-blur",
        className,
      )}
      title="Sample content created during development — replace before launch"
    >
      <span className="size-1.5 rounded-full bg-bronze" aria-hidden />
      Sample
    </span>
  );
}
