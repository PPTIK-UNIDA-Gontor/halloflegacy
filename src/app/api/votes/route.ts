import { NextResponse } from "next/server";
import { getServerSessionFromHeaders } from "@/lib/auth/server";
import { submitProjectVoteBatch } from "@/lib/votes/service";

export async function POST(request: Request) {
  let rawPayload: unknown;
  try {
    rawPayload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  let userId: string | null = null;
  try {
    const session = await getServerSessionFromHeaders(request.headers);
    userId = session?.user?.id ?? null;
  } catch {
    userId = null;
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp =
    forwardedFor?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    null;
  const userAgent = request.headers.get("user-agent");

  try {
    const result = await submitProjectVoteBatch({
      rawInput: rawPayload,
      userId,
      clientIp,
      userAgent,
    });

    if (!result.ok) {
      if (result.reason === "not-found") {
        return NextResponse.json({ message: result.message }, { status: 404 });
      }
      if (result.reason === "rate-limited") {
        return NextResponse.json(
          {
            message: result.message,
            totalVotes: result.totalVotes,
            remainingWindowClicks: result.remainingWindowClicks,
          },
          { status: 429 },
        );
      }
      return NextResponse.json({ message: result.message }, { status: 400 });
    }

    return NextResponse.json(
      {
        clicksValid: result.clicksValid,
        intensityTier: result.intensityTier,
        totalVotes: result.totalVotes,
        remainingWindowClicks: result.remainingWindowClicks,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/votes] Failed:", error);
    return NextResponse.json(
      { message: "Gagal memproses apresiasi proyek." },
      { status: 500 },
    );
  }
}
