import { NextResponse } from "next/server";
import { getProjectSubmissionOptions } from "@/lib/projects/service";

export async function GET() {
  try {
    return NextResponse.json(await getProjectSubmissionOptions());
  } catch (error) {
    console.error("[GET /api/projects/options] Failed to load terms:", error);
    return NextResponse.json(
      { message: "Gagal memuat pilihan term akademik." },
      { status: 500 },
    );
  }
}
