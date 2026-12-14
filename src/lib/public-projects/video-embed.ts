export type VideoEmbedTarget =
  | { kind: "youtube"; embedUrl: string }
  | { kind: "video"; src: string };

function toYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}`;
}

function isYouTubeHost(host: string): boolean {
  return (
    host === "youtube.com" ||
    host === "www.youtube.com" ||
    host === "m.youtube.com" ||
    host === "music.youtube.com"
  );
}

function isVideoFilePath(pathname: string): boolean {
  return /\.(mp4|webm|ogv|ogg|mov|m4v)([?#]|$)/i.test(pathname);
}

export function resolveVideoEmbedTarget(
  url: string | null | undefined,
): VideoEmbedTarget | null {
  if (!url) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  if (host === "youtu.be") {
    const videoId = parsed.pathname.split("/")[1] ?? "";
    if (!videoId) {
      return null;
    }
    return { kind: "youtube", embedUrl: toYouTubeEmbedUrl(videoId) };
  }

  if (isYouTubeHost(host)) {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments[0] === "watch") {
      const videoId = parsed.searchParams.get("v");
      if (!videoId) {
        return null;
      }
      return { kind: "youtube", embedUrl: toYouTubeEmbedUrl(videoId) };
    }
    if (
      segments[0] === "embed" ||
      segments[0] === "shorts" ||
      segments[0] === "live" ||
      segments[0] === "v"
    ) {
      const videoId = segments[1];
      if (!videoId) {
        return null;
      }
      return { kind: "youtube", embedUrl: toYouTubeEmbedUrl(videoId) };
    }
    return null;
  }

  if (isVideoFilePath(parsed.pathname)) {
    return { kind: "video", src: url };
  }

  return null;
}
