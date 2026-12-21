"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { parseVideo } from "@/lib/video";
import { Dialog } from "../ui/dialog";
import { ArrowLeft, ArrowRight, ArrowUpRight, Close, Instagram, Play } from "../ui/icons";
import { MediaFrame } from "../ui/media-frame";
import { SampleBadge } from "../ui/typography";
import type { ReelItem } from "./types";

type Props = {
  reels: ReelItem[];
  dark?: boolean;
  layout?: "carousel" | "grid";
};

export function ReelGallery({ reels, dark = true, layout = "carousel" }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const scroller = useRef<HTMLUListElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 16), behavior: "smooth" });
  };

  if (!reels.length) return null;

  const list = (
    <ul
      ref={scroller}
      className={cn(
        layout === "carousel"
          ? "no-scrollbar -mx-[clamp(1.25rem,4vw,3rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[clamp(1.25rem,4vw,3rem)] px-[clamp(1.25rem,4vw,3rem)] pb-2"
          : "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 md:grid-cols-3 lg:grid-cols-4",
      )}
      aria-label="Reels"
    >
      {reels.map((reel, i) => (
        <li key={reel.id} className={cn(layout === "carousel" && "w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-[31vw] lg:w-[22.5rem]")}>
          <ReelCard reel={reel} dark={dark} onOpen={() => setActive(i)} compact={layout === "grid"} />
        </li>
      ))}
    </ul>
  );

  return (
    <div>
      {list}
      {layout === "carousel" && reels.length > 3 ? (
        <div className="mt-8 hidden items-center justify-end gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Previous reels"
            className={cn("inline-flex size-12 items-center justify-center border transition-colors", dark ? "border-white/20 hover:border-white/60" : "border-ink/20 hover:border-ink")}
          >
            <ArrowLeft />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Next reels"
            className={cn("inline-flex size-12 items-center justify-center border transition-colors", dark ? "border-white/20 hover:border-white/60" : "border-ink/20 hover:border-ink")}
          >
            <ArrowRight />
          </button>
        </div>
      ) : null}

      <ReelViewer reels={reels} index={active} onChange={setActive} />
    </div>
  );
}

function ReelCard({ reel, dark, onOpen, compact }: { reel: ReelItem; dark: boolean; onOpen: () => void; compact?: boolean }) {
  const parsed = parseVideo(reel);
  const poster = reel.posterUrl || parsed?.thumbnailUrl || null;
  const previewRef = useRef<HTMLVideoElement>(null);
  const [preview, setPreview] = useState(false);
  const canPreview = parsed?.provider === "upload";

  return (
    <article className="group">
      <button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => {
          if (canPreview && window.matchMedia("(hover: hover) and (pointer: fine)").matches) setPreview(true);
        }}
        onMouseLeave={() => {
          setPreview(false);
          previewRef.current?.pause();
        }}
        className="relative block w-full overflow-hidden text-left"
        aria-label={`Play reel: ${reel.title}`}
      >
        <MediaFrame
          src={poster}
          alt={reel.posterAlt ?? reel.title}
          ratio="9/16"
          dark={dark}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 44vw, 72vw"
          placeholderLabel="Reel · 9:16"
          imgClassName="transition-transform duration-[1400ms] ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
        >
          {preview && parsed?.fileUrl ? (
            <video ref={previewRef} src={parsed.fileUrl} muted loop playsInline autoPlay preload="none" className="absolute inset-0 size-full object-cover" aria-hidden />
          ) : null}
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/20" aria-hidden />
          <span className="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
            {reel.categoryName ? <span className="eyebrow !text-[0.58rem] text-white/85">{reel.categoryName}</span> : <span />}
            {reel.isPlaceholder ? <SampleBadge dark /> : null}
          </span>
          <span className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white opacity-90 backdrop-blur-sm transition-all duration-500 group-hover:scale-110 group-hover:bg-white group-hover:text-ink">
            <Play size={20} className="translate-x-0.5" />
          </span>
          <span className="absolute inset-x-3 bottom-3 text-white">
            {reel.harjotFeatured ? (
              <span className="eyebrow mb-2 flex items-center gap-2 !text-[0.56rem] text-bronze-soft">
                <span className="size-1 rounded-full bg-bronze-soft" aria-hidden /> Harjot featured
              </span>
            ) : null}
            <span className={cn("block font-display leading-[1.05]", compact ? "text-xl" : "text-2xl")}>{reel.title}</span>
            {(reel.brand || reel.location) && (
              <span className="mt-1.5 block text-xs text-white/65">{[reel.brand, reel.location].filter(Boolean).join(" · ")}</span>
            )}
          </span>
        </MediaFrame>
      </button>
      {!compact && reel.description ? (
        <p className={cn("mt-3 line-clamp-2 text-sm", dark ? "text-white/55" : "text-stone")}>{reel.description}</p>
      ) : null}
      {(reel.projectSlug || reel.instagramUrl) && (
        <div className={cn("mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em]", dark ? "text-white/80" : "text-ink/80")}>
          {reel.projectSlug ? (
            <Link href={`/projects/${reel.projectSlug}`} className="inline-flex min-h-8 items-center gap-1.5 hover:underline">
              View project <ArrowRight size={14} />
            </Link>
          ) : null}
          {reel.instagramUrl ? (
            <a
              href={reel.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("instagram_click", { label: reel.title })}
              className="inline-flex min-h-8 items-center gap-1.5 hover:underline"
            >
              Instagram <ArrowUpRight size={14} />
            </a>
          ) : null}
        </div>
      )}
    </article>
  );
}

/** Fullscreen reel viewer with swipe, arrow-key and button navigation. */
function ReelViewer({ reels, index, onChange }: { reels: ReelItem[]; index: number | null; onChange: (i: number | null) => void }) {
  const reel = index === null ? null : reels[index];
  const touchStart = useRef<number | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      onChange((index + dir + reels.length) % reels.length);
    },
    [index, onChange, reels.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  const parsed = reel ? parseVideo(reel) : null;

  useEffect(() => {
    if (reel && parsed) track("video_play", { label: reel.title, provider: parsed.provider });
    // Track each reel opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reel?.id]);

  return (
    <Dialog open={reel !== null} onClose={() => onChange(null)} title={reel?.title ?? "Reel"} tone="dark" size="lg" hideHeader className="sm:!h-[92dvh] sm:!max-h-[92dvh] sm:!w-[min(72rem,96vw)]">
      {reel ? (
        <div
          className="relative flex h-full flex-col items-center justify-center gap-4 px-3 py-14 sm:px-16"
          onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStart.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStart.current;
            if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
            touchStart.current = null;
          }}
        >
          <button type="button" onClick={() => onChange(null)} className="absolute right-2 top-2 z-10 inline-flex size-12 items-center justify-center text-white/80 hover:text-white" aria-label="Close">
            <Close size={26} />
          </button>

          <div
            key={reel.id}
            className={cn(
              "relative max-w-full",
              // Instagram's embed needs at least ~330px of width to render its player.
              parsed?.provider === "instagram" ? "h-[min(78dvh,760px)] w-[min(400px,94vw)] overflow-hidden rounded-sm bg-white" : "aspect-[9/16] h-[min(74dvh,780px)]",
            )}
          >
            {parsed?.provider === "upload" ? (
              <video src={parsed.fileUrl} poster={reel.posterUrl ?? undefined} controls autoPlay playsInline className="size-full bg-black object-contain" />
            ) : parsed?.embedUrl ? (
              <iframe
                src={parsed.embedUrl}
                title={reel.title}
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                className="size-full border-0 bg-black"
              />
            ) : (
              <MediaFrame src={reel.posterUrl} alt={reel.posterAlt ?? reel.title} ratio="9/16" dark fill className="size-full" placeholderLabel="Reel · 9:16">
                <span className="absolute inset-x-4 bottom-10 text-center text-sm text-white/70">
                  Video not added yet — upload an MP4 or add an Instagram, YouTube or Vimeo link in Admin → Videos.
                </span>
              </MediaFrame>
            )}
          </div>

          <div className="w-full max-w-md text-center">
            <p className="font-display text-2xl leading-tight">{reel.title}</p>
            <p className="mt-1 text-xs text-white/55">
              {[reel.brand, reel.location, reel.categoryName].filter(Boolean).join(" · ")} · {index! + 1} / {reels.length}
            </p>
            <div className="mt-3 flex justify-center gap-5 text-[0.7rem] font-semibold uppercase tracking-[0.14em]">
              {reel.projectSlug ? (
                <Link href={`/projects/${reel.projectSlug}`} className="inline-flex min-h-10 items-center gap-1.5 hover:underline">
                  View project <ArrowRight size={14} />
                </Link>
              ) : null}
              {reel.instagramUrl ? (
                <a href={reel.instagramUrl} target="_blank" rel="noopener noreferrer" onClick={() => track("instagram_click", { label: reel.title })} className="inline-flex min-h-10 items-center gap-1.5 hover:underline">
                  <Instagram size={15} /> Watch on Instagram
                </a>
              ) : null}
            </div>
          </div>

          {reels.length > 1 ? (
            <>
              <button type="button" onClick={() => go(-1)} className="absolute left-1 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center border border-white/20 hover:border-white/60 sm:inline-flex" aria-label="Previous reel">
                <ArrowLeft />
              </button>
              <button type="button" onClick={() => go(1)} className="absolute right-1 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center border border-white/20 hover:border-white/60 sm:inline-flex" aria-label="Next reel">
                <ArrowRight />
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}
