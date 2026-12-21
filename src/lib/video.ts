// Video source parsing. No scraping: only public URL patterns and official embed endpoints.

export type VideoProvider = "upload" | "youtube" | "vimeo" | "instagram";

export type ParsedVideo = {
  provider: VideoProvider;
  id?: string;
  /** iframe URL to load after the user taps play */
  embedUrl?: string;
  /** direct media file URL for <video> */
  fileUrl?: string;
  /** provider thumbnail when no poster is uploaded */
  thumbnailUrl?: string;
  watchUrl?: string;
};

export function parseVideo(input: {
  sourceType?: string | null;
  videoUrl?: string | null;
  externalUrl?: string | null;
}): ParsedVideo | null {
  const { sourceType, videoUrl, externalUrl } = input;

  if (sourceType === "upload" || (!sourceType && videoUrl)) {
    return videoUrl ? { provider: "upload", fileUrl: videoUrl } : null;
  }

  // Instagram reels copied into local storage play in the site's own player.
  if (sourceType === "instagram" && videoUrl) {
    const ig = externalUrl ? instagramCode(externalUrl) : null;
    return { provider: "upload", fileUrl: videoUrl, watchUrl: ig ? `https://www.instagram.com/${ig.kind}/${ig.code}/` : undefined };
  }

  const url = externalUrl?.trim();
  if (!url) return videoUrl ? { provider: "upload", fileUrl: videoUrl } : null;

  const yt = youtubeId(url);
  if (yt) {
    return {
      provider: "youtube",
      id: yt,
      embedUrl: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&playsinline=1&rel=0&modestbranding=1`,
      thumbnailUrl: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
      watchUrl: `https://www.youtube.com/watch?v=${yt}`,
    };
  }

  const vm = vimeoId(url);
  if (vm) {
    return {
      provider: "vimeo",
      id: vm,
      embedUrl: `https://player.vimeo.com/video/${vm}?autoplay=1&playsinline=1&title=0&byline=0&portrait=0`,
      watchUrl: `https://vimeo.com/${vm}`,
    };
  }

  const ig = instagramCode(url);
  if (ig) {
    return {
      provider: "instagram",
      id: ig.code,
      // Instagram's official embed endpoint. Loaded only on user interaction.
      embedUrl: `https://www.instagram.com/${ig.kind}/${ig.code}/embed/`,
      watchUrl: `https://www.instagram.com/${ig.kind}/${ig.code}/`,
    };
  }

  return null;
}

export function youtubeId(url: string) {
  const m =
    url.match(/youtu\.be\/([\w-]{11})/) ||
    url.match(/youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)([\w-]{11})/);
  return m?.[1];
}

export function vimeoId(url: string) {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d{6,})/);
  return m?.[1];
}

export function instagramCode(url: string) {
  const m = url.match(/instagram\.com\/(reel|reels|p|tv)\/([\w-]+)/);
  if (!m) return null;
  const kind = m[1] === "reels" ? "reel" : m[1];
  return { kind, code: m[2] };
}
