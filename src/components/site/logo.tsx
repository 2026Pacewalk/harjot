import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, onDark }: { className?: string; onDark?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Harjot Singh Bains — home"
      className={cn("inline-flex items-center whitespace-nowrap leading-none", onDark ? "text-ivory" : "text-ink", className)}
    >
      <span className="text-[0.72rem] font-semibold tracking-[0.24em] sm:text-[0.78rem]">HARJOT SINGH BAINS</span>
    </Link>
  );
}
