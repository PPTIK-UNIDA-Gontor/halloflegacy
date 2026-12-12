import "server-only";

import { randomUUID } from "node:crypto";
import {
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

  const project = await prisma.project.create({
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
}

export async function getStudentProjects(studentId: string) {
  const [projects, options] = await Promise.all([
    prisma.project.findMany({
      where: {
        members: {
          some: {
            userId: studentId,
            memberRole: ProjectMemberRole.CREATOR,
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
      },
    }),
    getProjectSubmissionOptions(),
  ]);

  return { projects, academicTerms: options.academicTerms };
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
      select: { id: true, publicationStatus: true },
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
