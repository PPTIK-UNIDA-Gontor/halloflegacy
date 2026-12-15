import { describe, expect, it } from "bun:test";
import { resolveVideoEmbedTarget } from "@/lib/public-projects/media/video-embed";

describe("resolveVideoEmbedTarget", () => {
  it("resolves watch URLs to a youtube embed", () => {
    expect(
      resolveVideoEmbedTarget(
        "https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123",
      ),
    ).toEqual({
      kind: "youtube",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("resolves youtu.be short links", () => {
    expect(resolveVideoEmbedTarget("https://youtu.be/dQw4w9WgXcQ")).toEqual({
      kind: "youtube",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("resolves embed, shorts, live, and v path URLs", () => {
    expect(
      resolveVideoEmbedTarget("https://www.youtube.com/embed/dQw4w9WgXcQ"),
    ).toEqual({
      kind: "youtube",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
    expect(
      resolveVideoEmbedTarget("https://www.youtube.com/shorts/dQw4w9WgXcQ"),
    ).toEqual({
      kind: "youtube",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
    expect(
      resolveVideoEmbedTarget("https://www.youtube.com/live/dQw4w9WgXcQ"),
    ).toEqual({
      kind: "youtube",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("resolves direct video file URLs", () => {
    expect(
      resolveVideoEmbedTarget("https://cdn.example.com/demo.mp4"),
    ).toEqual({ kind: "video", src: "https://cdn.example.com/demo.mp4" });
    expect(
      resolveVideoEmbedTarget("https://cdn.example.com/demo.webm?t=1"),
    ).toEqual({ kind: "video", src: "https://cdn.example.com/demo.webm?t=1" });
  });

  it("resolves Google Drive file links to a drive embed", () => {
    expect(
      resolveVideoEmbedTarget(
        "https://drive.google.com/file/d/1AbC2D3Ef/view?usp=sharing",
      ),
    ).toEqual({
      kind: "drive",
      embedUrl: "https://drive.google.com/file/d/1AbC2D3Ef/preview",
    });
    expect(
      resolveVideoEmbedTarget("https://drive.google.com/file/d/1AbC2D3Ef/preview"),
    ).toEqual({
      kind: "drive",
      embedUrl: "https://drive.google.com/file/d/1AbC2D3Ef/preview",
    });
    expect(
      resolveVideoEmbedTarget("https://drive.google.com/open?id=1AbC2D3Ef"),
    ).toEqual({
      kind: "drive",
      embedUrl: "https://drive.google.com/file/d/1AbC2D3Ef/preview",
    });
    expect(
      resolveVideoEmbedTarget("https://drive.google.com/uc?id=1AbC2D3Ef&export=view"),
    ).toEqual({
      kind: "drive",
      embedUrl: "https://drive.google.com/file/d/1AbC2D3Ef/preview",
    });
  });

  it("returns null for Google Drive folder and non file URLs", () => {
    expect(resolveVideoEmbedTarget("https://drive.google.com/drive/folders/1AbC2D3Ef")).toBeNull();
    expect(resolveVideoEmbedTarget("https://drive.google.com/thumbnail?id=1AbC2D3Ef&sz=w1000")).toBeNull();
    expect(resolveVideoEmbedTarget("https://drive.google.com/")).toBeNull();
  });

  it("returns null for non video URLs", () => {
    expect(resolveVideoEmbedTarget("https://demo.halloflegacy.ac.id")).toBeNull();
    expect(resolveVideoEmbedTarget("not a url")).toBeNull();
    expect(resolveVideoEmbedTarget(null)).toBeNull();
    expect(resolveVideoEmbedTarget("ftp://example.com/video.mp4")).toBeNull();
    expect(resolveVideoEmbedTarget("https://www.youtube.com/")).toBeNull();
    expect(resolveVideoEmbedTarget("https://youtu.be/")).toBeNull();
  });
});
