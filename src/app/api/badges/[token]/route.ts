import { NextResponse } from "next/server";
import { resolvePublicBadgeSvgByToken } from "@/lib/badges/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  try {
    const result = await resolvePublicBadgeSvgByToken(token);
    if (!result.ok) {
      if (result.svg) {
        return new NextResponse(result.svg, {
          status: result.status,
          headers: {
            "Content-Type": "image/svg+xml; charset=utf-8",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "no-cache, no-store, must-revalidate",
          },
        });
      }
      return NextResponse.json(
        { message: "GitBadge tidak ditemukan." },
        { status: 404 },
      );
    }

    return new NextResponse(result.svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    console.error("[GET /api/badges/[token]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal merender GitBadge." },
      { status: 500 },
    );
  }
}
