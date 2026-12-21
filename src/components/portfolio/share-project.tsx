"use client";

import { useState } from "react";
import { Check, LinkIcon, LinkedIn, WhatsApp } from "../ui/icons";

export function ShareProject({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const btn = "inline-flex min-h-11 items-center gap-2.5 border border-line bg-paper px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] transition-colors hover:border-ink";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="eyebrow mr-2 text-stone">Share</span>
      <button type="button" onClick={copy} className={btn}>
        {copied ? <Check size={16} /> : <LinkIcon size={16} />}
        <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
      </button>
      <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`} target="_blank" rel="noopener noreferrer">
        <WhatsApp size={16} /> WhatsApp
      </a>
      <a className={btn} href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
        <LinkedIn size={16} /> LinkedIn
      </a>
    </div>
  );
}

export function TrackView({ event, label }: { event: "project_view"; label: string }) {
  // Fires once per mount.
  useState(() => {
    if (typeof window !== "undefined") {
      void import("@/lib/analytics").then(({ track }) => track(event, { label }));
    }
    return null;
  });
  return null;
}
