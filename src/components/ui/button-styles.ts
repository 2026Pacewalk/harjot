// Button class names. Kept free of "use client" so server components can use them too.
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "light" | "outline" | "outline-light" | "link" | "link-light";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "group/btn inline-flex items-center justify-center gap-3 font-sans font-semibold uppercase tracking-[0.16em] transition-[background-color,color,border-color,transform] duration-300 ease-[var(--ease-editorial)] disabled:pointer-events-none disabled:opacity-50 select-none";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-ivory hover:bg-graphite active:scale-[0.99]",
  light: "bg-ivory text-ink hover:bg-white active:scale-[0.99]",
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-ivory",
  "outline-light": "border border-white/30 text-ivory hover:border-ivory hover:bg-ivory hover:text-ink",
  link: "text-ink underline-offset-[6px] decoration-ink/30 hover:decoration-ink underline decoration-1 !tracking-[0.14em]",
  "link-light": "text-ivory underline-offset-[6px] decoration-white/30 hover:decoration-white underline decoration-1 !tracking-[0.14em]",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 text-[0.68rem]",
  md: "min-h-12 px-6 text-[0.72rem]",
  lg: "min-h-14 px-8 text-[0.75rem]",
};

/** Note: to hide a button responsively use `max-sm:hidden` style variants — base classes include `inline-flex`. */
export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  const isLink = variant === "link" || variant === "link-light";
  return cn(base, variants[variant], isLink ? "min-h-11 px-0 text-[0.72rem]" : sizes[size], className);
}
