import { NextResponse, type NextRequest } from "next/server";
import { Prisma, UserRole } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "@/lib/database/prisma";
import { parseUserRole, requireAdminApi } from "@/lib/auth/server";
import {
  adminUserSelect,
  validateAdminUserPayload,
} from "@/lib/admin/users/validation";

export async function GET(request: NextRequest) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q")?.trim() ?? "";
  const roleParam = searchParams.get("role");
  const parsedRole =
    roleParam && roleParam !== "ALL" ? parseUserRole(roleParam) : null;

  if (roleParam && roleParam !== "ALL" && !parsedRole) {
    return NextResponse.json(
      { message: "Filter role tidak valid." },
      { status: 400 },
    );
  }

  const pageRaw = Number(searchParams.get("page") ?? "1");
  const limitRaw = Number(searchParams.get("limit") ?? "15");
  const page = Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const limit =
    Number.isInteger(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 50) : 15;
  const skip = (page - 1) * limit;

  const where: Prisma.UserWhereInput = {
    ...(parsedRole ? { role: parsedRole } : {}),
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
            { nimOrNidn: { contains: query, mode: "insensitive" } },
            { githubUsername: { contains: query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [users, filteredTotal, groupedRoles] = await Promise.all([
    prisma.user.findMany({
      where,
      select: adminUserSelect,
      orderBy: [{ createdAt: "desc" }],
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
    prisma.user.groupBy({
      by: ["role"],
      _count: { _all: true },
    }),
  ]);

  const roleCounts: Record<UserRole, number> = {
    ADMIN: 0,
    MODERATOR: 0,
    LECTURER: 0,
    STUDENT: 0,
  };
  let totalUsers = 0;

  for (const item of groupedRoles) {
    roleCounts[item.role] = item._count._all;
    totalUsers += item._count._all;
  }

  return NextResponse.json({
    users,
    pagination: {
      page,
      limit,
      total: filteredTotal,
      totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
    },
    stats: {
      totalUsers,
      roleCounts,
    },
  });
}

export async function POST(request: NextRequest) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  let rawPayload: unknown;
  try {
    rawPayload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  if (!rawPayload || typeof rawPayload !== "object") {
    return NextResponse.json(
      { message: "Payload request tidak valid." },
      { status: 400 },
    );
  }

  const validated = validateAdminUserPayload(
    rawPayload as Record<string, unknown>,
    "create",
  );
  if (!validated.ok) {
    return NextResponse.json({ message: validated.message }, { status: 400 });
  }

  const input = validated.data;
  if (input.angkatan != null) {
    const registeredAngkatan = await prisma.angkatan.findUnique({
      where: { id: input.angkatan },
      select: { id: true },
    });
    if (!registeredAngkatan) {
      return NextResponse.json(
        { message: "Angkatan yang dipilih tidak tersedia." },
        { status: 400 },
      );
    }
  }
  const email = input.email!;
  const name = input.name!;
  const role = input.role!;
  const password = input.password!;

  const existingByEmail = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existingByEmail) {
    return NextResponse.json(
      { message: "Email sudah terdaftar pada akun lain." },
      { status: 409 },
    );
  }

  if (input.nimOrNidn) {
    const existingByNim = await prisma.user.findUnique({
      where: { nimOrNidn: input.nimOrNidn },
      select: { id: true },
    });
    if (existingByNim) {
      return NextResponse.json(
        { message: "NIM / NIDN sudah terdaftar pada akun lain." },
        { status: 409 },
      );
    }
  }

  try {
    const hashedPassword = await hashPassword(password);

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          role,
          nimOrNidn: input.nimOrNidn ?? null,
          angkatan: input.angkatan ?? null,
          graduationYear: input.graduationYear ?? null,
          githubUsername: input.githubUsername ?? null,
          bio: input.bio ?? null,
          emailVerified: input.emailVerified ?? true,
        },
        select: adminUserSelect,
      });

      await tx.account.create({
        data: {
          userId: user.id,
          accountId: user.id,
          providerId: "credential",
          password: hashedPassword,
        },
      });

      return user;
    });

    return NextResponse.json({ user: createdUser }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "Email atau NIM / NIDN sudah digunakan." },
        { status: 409 },
      );
    }

    console.error("[POST /api/admin/users] Unexpected error:", error);
    return NextResponse.json(
      { message: "Gagal membuat akun pengguna baru." },
      { status: 500 },
    );
  }
}
