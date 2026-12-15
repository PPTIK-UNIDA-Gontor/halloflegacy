import { afterEach, describe, expect, it } from "bun:test";
import { fetchOpenGraph } from "@/lib/public-projects/media/open-graph";

const originalFetch = globalThis.fetch;

function metaTag(name: string, content: string): string {
  return `<meta property="${name}" content="${content}">`;
}

function htmlWith(...tags: string[]): string {
  return `<html><head>${tags.join("")}</head><body></body></html>`;
}

describe("fetchOpenGraph", () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("extracts og tags from a fetched page", async () => {
    const page = htmlWith(
      metaTag("og:title", "Demo Website"),
      metaTag("og:description", "Contoh demo"),
      metaTag("og:image", "https://example.com/img.png"),
      metaTag("og:url", "https://example.com/"),
    );
    globalThis.fetch = (async () =>
      new Response(page, { status: 200 })) as unknown as typeof fetch;

    expect(await fetchOpenGraph("https://example.com/")).toEqual({
      title: "Demo Website",
      description: "Contoh demo",
      image: "https://example.com/img.png",
      url: "https://example.com/",
    });
  });

  it("resolves relative og:image against the page url", async () => {
    const page = htmlWith(metaTag("og:image", "/img.png"));
    globalThis.fetch = (async () =>
      new Response(page, { status: 200 })) as unknown as typeof fetch;

    expect((await fetchOpenGraph("https://example.com/page"))?.image).toBe(
      "https://example.com/img.png",
    );
  });

  it("returns null when og:image is missing", async () => {
    globalThis.fetch = (async () =>
      new Response(htmlWith(metaTag("og:title", "Only title")), {
        status: 200,
      })) as unknown as typeof fetch;

    expect(await fetchOpenGraph("https://example.com/")).toBeNull();
  });

  it("returns null when fetch fails", async () => {
    globalThis.fetch = (async () => {
      throw new Error("network down");
    }) as unknown as typeof fetch;

    expect(await fetchOpenGraph("https://example.com/")).toBeNull();
  });
});

