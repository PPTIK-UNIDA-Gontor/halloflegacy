import { NextResponse, type NextRequest } from "next/server";
import { Prisma, UserRole } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "@/lib/database/prisma";
import { requireAdminApi } from "@/lib/auth/server";
import {
  adminUserSelect,
  validateAdminUserPayload,
} from "@/lib/admin/users/validation";

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/admin/users/[id]">,
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await ctx.params;
  const targetUser = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, role: true, nimOrNidn: true },
  });

  if (!targetUser) {
    return NextResponse.json(
      { message: "Pengguna tidak ditemukan." },
      { status: 404 },
    );
  }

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
    "update",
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

  if (
    input.role &&
    targetUser.role === UserRole.ADMIN &&
    input.role !== UserRole.ADMIN
  ) {
    if (targetUser.id === authResult.actor.id) {
      return NextResponse.json(
        { message: "Anda tidak dapat menurunkan role ADMIN milik sendiri." },
        { status: 400 },
      );
    }

    const adminCount = await prisma.user.count({
      where: { role: UserRole.ADMIN },
    });
    if (adminCount <= 1) {
      return NextResponse.json(
        { message: "Sistem harus memiliki minimal satu akun ADMIN." },
        { status: 400 },
      );
    }
  }

  if (input.email && input.email !== targetUser.email) {
    const existingByEmail = await prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });
    if (existingByEmail && existingByEmail.id !== targetUser.id) {
      return NextResponse.json(
        { message: "Email sudah digunakan oleh akun lain." },
        { status: 409 },
      );
    }
  }

  if (input.nimOrNidn && input.nimOrNidn !== targetUser.nimOrNidn) {
    const existingByNim = await prisma.user.findUnique({
      where: { nimOrNidn: input.nimOrNidn },
      select: { id: true },
    });
    if (existingByNim && existingByNim.id !== targetUser.id) {
      return NextResponse.json(
        { message: "NIM / NIDN sudah digunakan oleh akun lain." },
        { status: 409 },
      );
    }
  }

  try {
    const hashedPassword = input.password
      ? await hashPassword(input.password)
      : null;

    const updatedUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.email !== undefined ? { email: input.email } : {}),
          ...(input.role !== undefined ? { role: input.role } : {}),
          ...(input.nimOrNidn !== undefined
            ? { nimOrNidn: input.nimOrNidn }
            : {}),
          ...(input.angkatan !== undefined ? { angkatan: input.angkatan } : {}),
          ...(input.graduationYear !== undefined
            ? { graduationYear: input.graduationYear }
            : {}),
          ...(input.githubUsername !== undefined
            ? { githubUsername: input.githubUsername }
            : {}),
          ...(input.bio !== undefined ? { bio: input.bio } : {}),
          ...(input.emailVerified !== undefined
            ? { emailVerified: input.emailVerified }
            : {}),
        },
        select: adminUserSelect,
      });

      if (hashedPassword) {
        const credentialAccount = await tx.account.findFirst({
          where: { userId: user.id, providerId: "credential" },
          select: { id: true },
        });

        if (credentialAccount) {
          await tx.account.update({
            where: { id: credentialAccount.id },
            data: { accountId: user.id, password: hashedPassword },
          });
        } else {
          await tx.account.create({
            data: {
              userId: user.id,
              accountId: user.id,
              providerId: "credential",
              password: hashedPassword,
            },
          });
        }
      }

      return user;
    });

    return NextResponse.json({ user: updatedUser });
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

    console.error("[PATCH /api/admin/users/[id]] Unexpected error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui data pengguna." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  ctx: RouteContext<"/api/admin/users/[id]">,
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await ctx.params;

  if (id === authResult.actor.id) {
    return NextResponse.json(
      { message: "Tidak dapat menghapus akun Anda sendiri yang sedang aktif." },
      { status: 400 },
    );
  }

  const targetUser = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });

  if (!targetUser) {
    return NextResponse.json(
      { message: "Pengguna tidak ditemukan." },
      { status: 404 },
    );
  }

  if (targetUser.role === UserRole.ADMIN) {
    const adminCount = await prisma.user.count({
      where: { role: UserRole.ADMIN },
    });
    if (adminCount <= 1) {
      return NextResponse.json(
        { message: "Tidak dapat menghapus akun ADMIN terakhir di sistem." },
        { status: 400 },
      );
    }
  }

  await prisma.user.delete({ where: { id } });

  return NextResponse.json({ deletedId: id });
}
