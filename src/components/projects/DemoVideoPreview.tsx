import { resolveVideoEmbedTarget } from "@/lib/public-projects/video-embed";

type DemoVideoPreviewProps = {
  url: string;
  title: string;
};

export function DemoVideoPreview({ url, title }: DemoVideoPreviewProps) {
  const target = resolveVideoEmbedTarget(url);
  if (!target) {
    return null;
  }

  if (target.kind === "youtube") {
    return (
      <div className="border border-[#ee6436]/40 bg-[#141414] p-2">
        <iframe
          src={target.embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full"
        />
      </div>
    );
  }

  return (
    <div className="border border-[#ee6436]/40 bg-[#141414] p-2">
      <video src={target.src} controls className="aspect-video w-full" />
    </div>
  );
}
