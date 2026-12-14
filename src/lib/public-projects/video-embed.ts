export type VideoEmbedTarget =
  | { kind: "youtube"; embedUrl: string }
  | { kind: "drive"; embedUrl: string }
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

function isDriveHost(host: string): boolean {
  return host === "drive.google.com" || host === "www.drive.google.com";
}

function extractDriveFileId(parsed: URL): string | null {
  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments.length > 0 && segments[0] === "file") {
    if (segments[1] === "d" && segments[2]) {
      return segments[2];
    }
    return null;
  }
  if (segments.length > 0 && segments[0] === "d" && segments[1]) {
    return segments[1];
  }
  if (segments.length === 0) {
    if (parsed.searchParams.has("sz")) {
      return null;
    }
    return parsed.searchParams.get("id");
  }
  if (
    segments[0] === "open" ||
    segments[0] === "uc" ||
    segments[0] === "embed" ||
    segments[0] === "video"
  ) {
    return parsed.searchParams.get("id");
  }
  return null;
}

function toDriveEmbedUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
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

  if (isDriveHost(host)) {
    const fileId = extractDriveFileId(parsed);
    if (!fileId) {
      return null;
    }
    return { kind: "drive", embedUrl: toDriveEmbedUrl(fileId) };
  }

  if (isVideoFilePath(parsed.pathname)) {
    return { kind: "video", src: url };
  }

  return null;
}
