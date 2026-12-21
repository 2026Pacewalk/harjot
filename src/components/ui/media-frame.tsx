import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Ratio = "9/16" | "4/5" | "3/4" | "1/1" | "3/2" | "16/9" | "21/9";

type MediaFrameProps = {
  src?: string | null;
  alt?: string | null;
  ratio?: Ratio;
  sizes?: string;
  priority?: boolean;
  dark?: boolean;
  /** Shown on placeholder frames so missing assets are obvious during development. */
  placeholderLabel?: string;
  className?: string;
  imgClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
  fill?: boolean;
};

/**
 * Image with a fixed aspect ratio (no layout shift). Local uploads go through
 * next/image (AVIF/WebP, responsive sizes); external URLs fall back to a lazy <img>.
 * Without a source it renders a designed placeholder frame.
 */
export function MediaFrame({
  src,
  alt,
  ratio = "4/5",
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority,
  dark,
  placeholderLabel,
  className,
  imgClassName,
  children,
  style,
  fill,
}: MediaFrameProps) {
  return (
    <div
      className={cn("relative overflow-hidden", !src && "media-placeholder", !src && dark && "is-dark", className)}
      style={fill ? style : { aspectRatio: ratio.replace("/", " / "), ...style }}
    >
      {src ? (
        src.startsWith("/") ? (
          <Image
            src={src}
            alt={alt ?? ""}
            fill
            sizes={sizes}
            priority={priority}
            quality={75}
            className={cn("object-cover", imgClassName)}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt ?? ""}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className={cn("absolute inset-0 size-full object-cover", imgClassName)}
          />
        )
      ) : (
        <PlaceholderArt dark={dark} label={placeholderLabel ?? `Image · ${ratio.replace("/", ":")}`} />
      )}
      {children}
    </div>
  );
}

function PlaceholderArt({ dark, label }: { dark?: boolean; label: string }) {
  return (
    <div className="absolute inset-0" role="img" aria-label={`Placeholder: ${label}`}>
      <span
        className={cn(
          "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[min(38cqw,9rem)] italic leading-none select-none",
          dark ? "text-white/[0.07]" : "text-ink/[0.08]",
        )}
        style={{ fontSize: "clamp(4rem, 30%, 9rem)" }}
        aria-hidden
      >
        ×
      </span>
      {label ? <span className={cn("eyebrow absolute bottom-3 left-3 !text-[0.58rem]", dark ? "text-white/35" : "text-ink/35")}>{label}</span> : null}
    </div>
  );
}
