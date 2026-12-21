"use client";

import type { ComponentProps } from "react";
import { track, type TrackEvent } from "@/lib/analytics";

type Props = ComponentProps<"a"> & { href: string; event: TrackEvent; label?: string };

/** External link that records an analytics event. Opens http(s) links in a new tab. */
export function TrackedAnchor({ href, event, label, onClick, children, ...rest }: Props) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={(e) => {
        track(event, { label: label ?? href });
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
