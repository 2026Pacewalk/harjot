"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { parseVideo } from "@/lib/video";
import { MediaFrame, type Ratio } from "../ui/media-frame";
import { Play } from "../ui/icons";
import { SampleBadge } from "../ui/typography";
import type { ReelItem } from "./types";

type Props = {
  video: Pick<ReelItem, "title" | "sourceType" | "videoUrl" | "externalUrl" | "posterUrl" | "posterAlt" | "isPlaceholder">;
  ratio?: Ratio;
  dark?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Rendered over the poster, e.g. a duration or caption. */
  caption?: string;
};

/**
 * Thumbnail-first player: only the poster image loads with the page.
 * The video file or third-party iframe is created when the visitor presses play.
 * Audio never autoplays.
 */
export function VideoPlayer({ video, ratio = "16/9", dark = true, sizes = "(min-width: 1280px) 80vw, 100vw", priority, className, caption }: Props) {
  const parsed = parseVideo(video);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const poster = video.posterUrl || parsed?.thumbnailUrl || null;
  const aspect = parsed?.provider === "instagram" ? "4/5" : ratio;

  const start = () => {
    if (!parsed) {
      setUnavailable(true);
      return;
    }
    setPlaying(true);
    track("video_play", { label: video.title, provider: parsed.provider });
  };

  return (
    <div className={cn("relative overflow-hidden bg-black", className)} style={{ aspectRatio: aspect.replace("/", " / ") }}>
      {playing && parsed ? (
        parsed.provider === "upload" ? (
          <video
            src={parsed.fileUrl}
            poster={poster ?? undefined}
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="absolute inset-0 size-full bg-black object-contain"
          >
            <track kind="captions" />
          </video>
        ) : (
          <iframe
            src={parsed.embedUrl}
            title={video.title}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        )
      ) : (
        <button type="button" onClick={start} className="group absolute inset-0 block w-full text-left" aria-label={`Play video: ${video.title}`}>
          <MediaFrame
            src={poster}
            alt={video.posterAlt ?? video.title}
            fill
            dark={dark}
            sizes={sizes}
            priority={priority}
            placeholderLabel=""
            className="absolute inset-0 size-full"
            imgClassName="transition-transform duration-[1400ms] ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" aria-hidden />
          <span className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur-sm transition-all duration-500 group-hover:scale-105 group-hover:bg-white group-hover:text-ink md:size-24">
            <Play size={26} className="translate-x-0.5" />
          </span>
          <span className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white md:bottom-6 md:left-6 md:right-6">
            <span className="eyebrow !text-[0.66rem] text-white/85">{caption ?? video.title}</span>
            {video.isPlaceholder ? <SampleBadge dark /> : null}
          </span>
        </button>
      )}

      {unavailable ? (
        <div role="status" className="absolute inset-x-4 bottom-16 bg-black/80 p-4 text-sm text-white/85 backdrop-blur md:inset-x-auto md:right-6 md:max-w-sm">
          This video hasn&apos;t been added yet. Add an MP4, YouTube, Vimeo or Instagram link in Admin → Videos.
        </div>
      ) : null}
    </div>
  );
}
