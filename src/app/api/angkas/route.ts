import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  try {
    const angkatas = await prisma.angkatan.findMany({
      orderBy: { id: "asc" },
    });
    return NextResponse.json({ angkatas: angkatas.map((item) => item.id) });
  } catch (error) {
    console.error("[GET /api/angkas] Failed to load angkatas:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar angkatan." },
      { status: 500 },
    );
  }
}
