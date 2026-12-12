import "server-only";

import { randomUUID } from "node:crypto";
import {
  Prisma,
  ProjectMemberRole,
  PublicationStatus,
  UserRole,
} from "@prisma/client";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/database/prisma";
import {
  projectActivityListSelection,
  recordProjectActivity,
  type ProjectActivityActor,
} from "./activity";
import type { ProjectSubmissionInput } from "./validation";

export async function getProjectSubmissionOptions() {
  const academicTerms = await prisma.academicTerm.findMany({
    orderBy: [{ startDate: "desc" }, { semesterNumber: "desc" }],
    select: {
      id: true,
      academicYear: true,
      semesterType: true,
      semesterNumber: true,
      startDate: true,
      endDate: true,
      label: true,
    },
  });

  return { academicTerms };
}

export async function findStudentCollaboratorByEmail(
  email: string,
  requesterId: string,
) {
  return prisma.user.findFirst({
    where: {
      email: { equals: email, mode: "insensitive" },
      role: UserRole.STUDENT,
      id: { not: requesterId },
    },
    select: { id: true, name: true },
  });
}

async function validateCollaboratorIds(
  tx: Prisma.TransactionClient,
  collaboratorIds: string[],
  excludedUserIds: string[],
) {
  if (collaboratorIds.some((id) => excludedUserIds.includes(id))) {
    return null;
  }
  if (collaboratorIds.length === 0) return [];

  const students = await tx.user.findMany({
    where: {
      id: { in: collaboratorIds },
      role: UserRole.STUDENT,
    },
    select: { id: true },
  });

  return students.length === collaboratorIds.length
    ? collaboratorIds
    : null;
}

function createProjectSlug(title: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);

  return `${base || "project"}-${randomUUID()}`;
}

export async function submitProject(request: Request, input: ProjectSubmissionInput) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id) {
    return {
      ok: false as const,
      status: 401,
      message: "Masuk ke akun mahasiswa untuk menginisiasi proyek.",
    };
  }

  const creator = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, role: true },
  });
  if (!creator || creator.role !== UserRole.STUDENT) {
    return {
      ok: false as const,
      status: 403,
      message: "Inisiasi proyek hanya tersedia untuk akun mahasiswa.",
    };
  }

  const academicTerm = await prisma.academicTerm.findUnique({
    where: { id: input.academicTermId },
    select: { id: true },
  });
  if (!academicTerm) {
    return {
      ok: false as const,
      status: 400,
      message: "Term akademik yang dipilih tidak tersedia.",
    };
  }

  const result = await prisma.$transaction(async (tx) => {
    const collaboratorIds = await validateCollaboratorIds(
      tx,
      input.collaboratorIds ?? [],
      [creator.id],
    );
    if (!collaboratorIds) {
      return {
        ok: false as const,
        status: 400,
        message:
          "Pastikan setiap collaborator adalah akun mahasiswa lain yang belum dipilih.",
      };
    }

    const project = await tx.project.create({
      data: {
        slug: createProjectSlug(input.title),
        title: input.title,
        tagline: input.tagline,
        description: input.description,
        academicTermId: input.academicTermId,
        angkatan: input.angkatan,
        studyLevel: input.studyLevel,
        projectType: input.projectType,
        domain: input.domain,
        courseName: input.courseName,
        supervisorName: input.supervisorName,
        repoAccess: input.repoAccess,
        repoUrl: input.repoUrl,
        licenseName: input.licenseName,
        liveDemoUrl: input.liveDemoUrl,
        videoDemoUrl: input.videoDemoUrl,
        publicationStatus: PublicationStatus.PENDING_REVIEW,
        members: {
          create: [
            {
              userId: creator.id,
              memberRole: ProjectMemberRole.CREATOR,
              displayOrder: 0,
            },
            ...collaboratorIds.map((userId, index) => ({
              userId,
              memberRole: ProjectMemberRole.CONTRIBUTOR,
              displayOrder: index + 1,
            })),
          ],
        },
        activities: {
          create: {
            actorUserId: creator.id,
            actorName: creator.name,
            actorRole: creator.role,
            activityType: "SUBMITTED",
            toStatus: PublicationStatus.PENDING_REVIEW,
          },
        },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        publicationStatus: true,
        createdAt: true,
      },
    });

    return { ok: true as const, project };
  });

  return result;
}

export async function getStudentProjects(studentId: string) {
  const [projects, options] = await Promise.all([
    prisma.project.findMany({
      where: {
        members: {
          some: {
            userId: studentId,
            memberRole: {
              in: [ProjectMemberRole.CREATOR, ProjectMemberRole.CONTRIBUTOR],
            },
          },
        },
      },
      orderBy: [{ updatedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        tagline: true,
        description: true,
        academicTermId: true,
        angkatan: true,
        studyLevel: true,
        projectType: true,
        domain: true,
        courseName: true,
        supervisorName: true,
        repoAccess: true,
        repoUrl: true,
        licenseName: true,
        liveDemoUrl: true,
        videoDemoUrl: true,
        publicationStatus: true,
        reviewNote: true,
        reviewedAt: true,
        createdAt: true,
        updatedAt: true,
        academicTerm: { select: { label: true } },
        activities: projectActivityListSelection,
        members: {
          where: {
            memberRole: {
              in: [ProjectMemberRole.CREATOR, ProjectMemberRole.CONTRIBUTOR],
            },
          },
          orderBy: { displayOrder: "asc" },
          select: {
            userId: true,
            memberRole: true,
            user: { select: { name: true } },
          },
        },
      },
    }),
    getProjectSubmissionOptions(),
  ]);

  return {
    projects: projects.map(({ members, ...project }) => {
      const isCreator = members.some(
        (member) =>
          member.userId === studentId &&
          member.memberRole === ProjectMemberRole.CREATOR,
      );

      return {
        ...project,
        isCreator,
        ...(isCreator
          ? {}
          : {
              repoUrl: null,
              liveDemoUrl: null,
              videoDemoUrl: null,
              licenseName: null,
            }),
        members: members.map((member) => ({
          id: isCreator ? member.userId : null,
          name: member.user.name,
          memberRole: member.memberRole,
        })),
      };
    }),
    academicTerms: options.academicTerms,
  };
}

export async function resubmitStudentProject(
  actor: ProjectActivityActor,
  projectId: string,
  input: ProjectSubmissionInput,
) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findFirst({
      where: {
        id: projectId,
        members: {
          some: {
            userId: actor.id,
            memberRole: ProjectMemberRole.CREATOR,
          },
        },
      },
      select: {
        id: true,
        publicationStatus: true,
        members: {
          where: { memberRole: ProjectMemberRole.CREATOR },
          select: { userId: true },
        },
      },
    });

    if (!project) {
      return {
        ok: false as const,
        status: 404,
        message: "Proyek tidak ditemukan.",
      };
    }

    if (project.publicationStatus !== PublicationStatus.REVISION_REQUESTED) {
      return {
        ok: false as const,
        status: 409,
        message: "Proyek ini tidak sedang menunggu revisi.",
      };
    }

    const creatorId = project.members[0]?.userId;
    if (!creatorId) {
      return {
        ok: false as const,
        status: 409,
        message: "Penginisiasi proyek tidak ditemukan.",
      };
    }

    const collaboratorIds = await validateCollaboratorIds(
      tx,
      input.collaboratorIds ?? [],
      [actor.id, creatorId],
    );
    if (!collaboratorIds) {
      return {
        ok: false as const,
        status: 400,
        message:
          "Pastikan setiap collaborator adalah akun mahasiswa lain yang belum dipilih.",
      };
    }

    const academicTerm = await tx.academicTerm.findUnique({
      where: { id: input.academicTermId },
      select: { id: true },
    });
    if (!academicTerm) {
      return {
        ok: false as const,
        status: 400,
        message: "Term akademik yang dipilih tidak tersedia.",
      };
    }

    const updated = await tx.project.updateMany({
      where: {
        id: projectId,
        publicationStatus: PublicationStatus.REVISION_REQUESTED,
        members: {
          some: {
            userId: actor.id,
            memberRole: ProjectMemberRole.CREATOR,
          },
        },
      },
      data: {
        slug: createProjectSlug(input.title),
        title: input.title,
        tagline: input.tagline,
        description: input.description,
        academicTermId: input.academicTermId,
        angkatan: input.angkatan,
        studyLevel: input.studyLevel,
        projectType: input.projectType,
        domain: input.domain,
        courseName: input.courseName,
        supervisorName: input.supervisorName,
        repoAccess: input.repoAccess,
        repoUrl: input.repoUrl,
        licenseName: input.licenseName,
        liveDemoUrl: input.liveDemoUrl,
        videoDemoUrl: input.videoDemoUrl,
        publicationStatus: PublicationStatus.PENDING_REVIEW,
      },
    });

    if (updated.count === 0) {
      return {
        ok: false as const,
        status: 409,
        message: "Status proyek berubah. Muat ulang halaman lalu coba lagi.",
      };
    }

    await tx.projectMember.deleteMany({
      where: {
        projectId,
        memberRole: ProjectMemberRole.CONTRIBUTOR,
      },
    });
    if (collaboratorIds.length > 0) {
      await tx.projectMember.createMany({
        data: collaboratorIds.map((userId, index) => ({
          projectId,
          userId,
          memberRole: ProjectMemberRole.CONTRIBUTOR,
          displayOrder: index + 1,
        })),
      });
    }

    await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: "RESUBMITTED",
      fromStatus: PublicationStatus.REVISION_REQUESTED,
      toStatus: PublicationStatus.PENDING_REVIEW,
    });

    return {
      ok: true as const,
      project: await tx.project.findUniqueOrThrow({
        where: { id: projectId },
        select: {
          id: true,
          slug: true,
          title: true,
          publicationStatus: true,
          updatedAt: true,
        },
      }),
    };
  });
}
