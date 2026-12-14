import { cache } from "react";

export type OpenGraphData = {
  title: string | null;
  description: string | null;
  image: string | null;
  url: string | null;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractMetaContent(html: string, key: string): string | null {
  const tagPattern = /<meta\b[^>]*>/gi;
  let tagMatch: RegExpExecArray | null;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    const tag = tagMatch[0];
    const keyPattern = new RegExp(
      `(?:property|name)\\s*=\\s*["']${escapeRegExp(key)}["']`,
      "i",
    );
    if (!keyPattern.test(tag)) {
      continue;
    }
    const contentMatch = tag.match(/content\s*=\s*["']([^"']*)["']/i);
    if (contentMatch) {
      return contentMatch[1];
    }
  }
  return null;
}

export async function fetchOpenGraph(
  url: string,
): Promise<OpenGraphData | null> {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return null;
    }
    const html = await response.text();
    const image = extractMetaContent(html, "og:image");
    if (!image) {
      return null;
    }
    let absoluteImage: string | null = null;
    try {
      absoluteImage = new URL(image, url).toString();
    } catch {
      absoluteImage = image;
    }
    return {
      title: extractMetaContent(html, "og:title"),
      description: extractMetaContent(html, "og:description"),
      image: absoluteImage,
      url: extractMetaContent(html, "og:url"),
    };
  } catch {
    return null;
  }
}

export const loadOpenGraph = cache(fetchOpenGraph);
