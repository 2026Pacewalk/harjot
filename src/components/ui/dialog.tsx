"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Close } from "./icons";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: "md" | "lg";
  tone?: "light" | "dark";
  hideHeader?: boolean;
  className?: string;
};

/**
 * Native <dialog> (focus trap, Esc, inert background handled by the browser).
 * Mobile: full-height sheet. Desktop: centred panel.
 */
export function Dialog({ open, onClose, title, description, children, size = "md", tone = "light", hideHeader, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && el.open) {
      el.close();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={() => {
        document.documentElement.style.overflow = "";
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-0 h-dvh max-h-none w-full max-w-none p-0 backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:m-auto sm:h-auto sm:max-h-[92dvh]",
        size === "lg" ? "sm:w-[min(56rem,94vw)]" : "sm:w-[min(40rem,94vw)]",
        tone === "dark" ? "bg-ink text-ivory" : "bg-ivory text-ink",
        className,
      )}
    >
      {open ? (
        <div className="flex h-full max-h-[inherit] flex-col">
          {!hideHeader ? (
            <div className={cn("flex items-start justify-between gap-6 border-b px-5 py-4 sm:px-8 sm:py-6", tone === "dark" ? "border-white/10" : "border-line")}>
              <div>
                <h2 className="font-display text-3xl leading-tight">{title}</h2>
                {description ? <p className={cn("mt-1 text-sm", tone === "dark" ? "text-white/60" : "text-stone")}>{description}</p> : null}
              </div>
              <button type="button" onClick={onClose} className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center" aria-label="Close">
                <Close size={24} />
              </button>
            </div>
          ) : null}
          <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        </div>
      ) : null}
    </dialog>
  );
}
