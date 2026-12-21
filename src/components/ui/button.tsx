"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { track, type TrackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-styles";

export { buttonClasses, type ButtonSize, type ButtonVariant };

type TrackProps = { trackEvent?: TrackEvent; trackLabel?: string };

type ButtonLinkProps = TrackProps & {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
  arrow?: boolean | "up-right";
  external?: boolean;
} & Omit<ComponentProps<"a">, "href" | "className" | "children">;

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  arrow,
  external,
  trackEvent,
  trackLabel,
  onClick,
  ...rest
}: ButtonLinkProps) {
  const isExternal = external ?? /^(https?:|mailto:|tel:)/.test(href);
  const content = (
    <>
      <span>{children}</span>
      {arrow ? <ArrowGlyph direction={arrow === "up-right" ? "up-right" : "right"} /> : null}
    </>
  );
  const handleClick: ComponentProps<"a">["onClick"] = (e) => {
    if (trackEvent) track(trackEvent, { label: trackLabel ?? String(children), href });
    onClick?.(e);
  };

  if (isExternal) {
    const newTab = href.startsWith("http");
    return (
      <a
        href={href}
        className={buttonClasses(variant, size, className)}
        onClick={handleClick}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} onClick={handleClick} {...rest}>
      {content}
    </Link>
  );
}

type ButtonProps = TrackProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
} & ComponentProps<"button">;

export function Button({ variant = "primary", size = "md", className, children, arrow, trackEvent, trackLabel, onClick, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      onClick={(e) => {
        if (trackEvent) track(trackEvent, { label: trackLabel ?? String(children) });
        onClick?.(e);
      }}
      {...rest}
    >
      <span>{children}</span>
      {arrow ? <ArrowGlyph /> : null}
    </button>
  );
}

function ArrowGlyph({ direction = "right" }: { direction?: "right" | "up-right" }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
      className={cn(
        "shrink-0 transition-transform duration-300 ease-[var(--ease-editorial)]",
        direction === "right" ? "group-hover/btn:translate-x-1" : "group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5",
      )}
    >
      {direction === "right" ? <path d="M4 12h15M13 6l6 6-6 6" /> : <path d="M7 17 17 7M8 7h9v9" />}
    </svg>
  );
}
