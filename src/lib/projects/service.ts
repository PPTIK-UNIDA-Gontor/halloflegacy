import "server-only";

import {
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";
import {
  Prisma,
  ProjectMemberRole,
  PublicationStatus,
  UserRole,
} from "@prisma/client";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/database/prisma";
import { recomputeSystemNominations } from "@/lib/nominations/service";
import { recomputeRankingSnapshots } from "@/lib/ranking/service";
import {
  projectActivityListSelection,
  recordProjectActivity,
  type ProjectActivityActor,
} from "@/lib/projects/server/activity";
import {
  getCuratedTechStackOptions,
  haveSameIdSet,
  mapProjectTechStack,
  projectTechStackSelect,
  resolveTechStackTaxonomies,
  syncProjectTechStack,
} from "@/lib/projects/server/tech-stack";
import type { ProjectSubmissionInput } from "./validation";
import {
  resolveSupervisorFields,
  supervisorOptionSelect,
} from "@/lib/projects/server/supervisor";

export async function getProjectSubmissionOptions() {
  const [academicTerms, techStackOptions, supervisors] = await Promise.all([
    prisma.academicTerm.findMany({
      orderBy: [{ startDate: "desc" }],
      select: {
        id: true,
        academicYear: true,
        startDate: true,
        endDate: true,
        label: true,
      },
    }),
    getCuratedTechStackOptions(),
    prisma.supervisor.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: supervisorOptionSelect(),
    }),
  ]);

  return { academicTerms, techStackOptions, supervisors };
}

export async function searchStudentCollaborators(
  query: string,
  requesterId: string,
) {
  return prisma.user.findMany({
    where: {
      role: UserRole.STUDENT,
      id: { not: requesterId },
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { name: "asc" },
    take: 8,
    select: { id: true, name: true, email: true },
  });
}

type PreparedInvitation = {
  email: string;
  token: string;
  tokenHash: string;
  expiresAt: Date;
};

type CollaboratorSelection =
  | {
      ok: true;
      memberIds: string[];
      pendingEmails: string[];
      invitations: PreparedInvitation[];
    }
  | { ok: false; message: string };

function prepareInvitation(email: string): PreparedInvitation {
  const token = randomBytes(32).toString("base64url");
  return {
    email,
    token,
    tokenHash: createHash("sha256").update(token).digest("hex"),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  };
}

async function resolveCollaborators(
  tx: Prisma.TransactionClient,
  collaboratorIds: string[],
  collaboratorEmails: string[],
  creator: { id: string; email: string },
  existingPendingEmails: string[] = [],
): Promise<CollaboratorSelection> {
  const selectedUsers = collaboratorIds.length
    ? await tx.user.findMany({
        where: { id: { in: collaboratorIds } },
        select: { id: true, email: true, role: true },
      })
    : [];
  if (
    selectedUsers.length !== collaboratorIds.length ||
    selectedUsers.some(
      (user) => user.role !== UserRole.STUDENT || user.id === creator.id,
    )
  ) {
    return {
      ok: false,
      message: "Pilih collaborator yang merupakan akun mahasiswa lain.",
    };
  }

  const emails = collaboratorEmails.map((email) => email.toLowerCase());
  if (emails.includes(creator.email.toLowerCase())) {
    return {
      ok: false,
      message: "Email penginisiasi tidak dapat diundang sebagai collaborator.",
    };
  }

  const usersByEmail = emails.length
    ? await tx.user.findMany({
        where: { email: { in: emails, mode: "insensitive" } },
        select: { id: true, email: true, role: true },
      })
    : [];
  const memberIds = [...collaboratorIds];
  const pendingEmails: string[] = [];
  const invitations: PreparedInvitation[] = [];

  for (const email of emails) {
    const user = usersByEmail.find(
      (candidate) => candidate.email.toLowerCase() === email,
    );
    if (user) {
      if (user.role !== UserRole.STUDENT) {
        return {
          ok: false,
          message: "Email yang sudah terdaftar harus milik akun mahasiswa.",
        };
      }
      if (memberIds.includes(user.id)) {
        return {
          ok: false,
          message: "Akun collaborator tidak boleh dipilih lebih dari sekali.",
        };
      }
      memberIds.push(user.id);
      continue;
    }

    pendingEmails.push(email);
    if (!existingPendingEmails.includes(email)) {
      invitations.push(prepareInvitation(email));
    }
  }

  return { ok: true, memberIds, pendingEmails, invitations };
}

async function saveInvitations(
  tx: Prisma.TransactionClient,
  projectId: string,
  invitations: PreparedInvitation[],
) {
  if (invitations.length === 0) return;
  await tx.projectInvitation.createMany({
    data: invitations.map(({ email, tokenHash, expiresAt }) => ({
      projectId,
      email,
      tokenHash,
      expiresAt,
    })),
  });
}

export async function acceptProjectInvitation(
  actor: ProjectActivityActor & { email: string },
  token: string,
) {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  return prisma.$transaction(async (tx) => {
    const invitation = await tx.projectInvitation.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        projectId: true,
        email: true,
        expiresAt: true,
        acceptedAt: true,
      },
    });

    if (!invitation) {
      return {
        ok: false as const,
        status: 404,
        message: "Undangan tidak ditemukan atau tautannya tidak valid.",
      };
    }
    if (invitation.email.toLowerCase() !== actor.email.toLowerCase()) {
      return {
        ok: false as const,
        status: 403,
        message: "Masuk dengan email yang menerima undangan tersebut.",
      };
    }
    if (invitation.acceptedAt) {
      return {
        ok: false as const,
        status: 409,
        message: "Undangan ini sudah pernah digunakan.",
      };
    }
    if (invitation.expiresAt <= new Date()) {
      return {
        ok: false as const,
        status: 410,
        message: "Undangan sudah kedaluwarsa. Minta penginisiasi mengirim ulang.",
      };
    }

    const updated = await tx.projectInvitation.updateMany({
      where: {
        id: invitation.id,
        acceptedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: { acceptedAt: new Date() },
    });
    if (updated.count !== 1) {
      return {
        ok: false as const,
        status: 409,
        message: "Undangan sudah digunakan atau kedaluwarsa.",
      };
    }

    const maxOrder = await tx.projectMember.aggregate({
      where: { projectId: invitation.projectId },
      _max: { displayOrder: true },
    });
    await tx.projectMember.createMany({
      data: [
        {
          projectId: invitation.projectId,
          userId: actor.id,
          memberRole: ProjectMemberRole.CONTRIBUTOR,
          displayOrder: (maxOrder._max.displayOrder ?? 0) + 1,
        },
      ],
      skipDuplicates: true,
    });

    return { ok: true as const };
  });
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
    select: { id: true, name: true, email: true, role: true, angkatan: true },
  });
  if (!creator || creator.role !== UserRole.STUDENT) {
    return {
      ok: false as const,
      status: 403,
      message: "Inisiasi proyek hanya tersedia untuk akun mahasiswa.",
    };
  }
  if (creator.angkatan === null) {
    return {
      ok: false as const,
      status: 400,
      message: "Angkatan pada akun belum tersedia. Lengkapi angkatan akun sebelum inisiasi proyek.",
    };
  }
  const creatorAngkatan = creator.angkatan;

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
    const collaborators = await resolveCollaborators(
      tx,
      input.collaboratorIds ?? [],
      input.collaboratorEmails ?? [],
      creator,
    );
    if (!collaborators.ok) {
      return {
        ok: false as const,
        status: 400,
        message: collaborators.message,
      };
    }

    const techStack = await resolveTechStackTaxonomies(
      tx,
      input.techStackIds ?? [],
      input.customTechStacks ?? [],
    );
    if (!techStack.ok) {
      return {
        ok: false as const,
        status: 400,
        message: techStack.message,
      };
    }

    const supervisorResult = await resolveSupervisorFields(tx, input);
    if (!supervisorResult.ok) {
      return {
        ok: false as const,
        status: 400,
        message: supervisorResult.message,
      };
    }

    const project = await tx.project.create({
      data: {
        slug: createProjectSlug(input.title),
        title: input.title,
        tagline: input.tagline,
        description: input.description,
        academicTermId: input.academicTermId,
        angkatan: creatorAngkatan,
        studyLevel: input.studyLevel,
        projectType: input.projectType,
        domain: input.domain,
        courseName: input.courseName,
        repoAccess: input.repoAccess,
        repoUrl: input.repoUrl,
        licenseName: input.licenseName,
        liveDemoUrl: input.liveDemoUrl,
        videoDemoUrl: input.videoDemoUrl,
        publicationStatus: PublicationStatus.PENDING_REVIEW,
        ...(techStack.ids.length > 0
          ? {
              taxonomies: {
                create: techStack.ids.map((taxonomyId) => ({
                  taxonomyId,
                })),
              },
            }
          : {}),
        members: {
          create: [
            {
              userId: creator.id,
              memberRole: ProjectMemberRole.CREATOR,
              displayOrder: 0,
            },
            ...collaborators.memberIds.map((userId, index) => ({
              userId,
              memberRole: ProjectMemberRole.CONTRIBUTOR,
              displayOrder: index + 1,
            })),
          ],
        },
        projectSupervisors: {
          create: supervisorResult.data.supervisors.map((supervisor) => ({
            supervisorId: supervisor.id,
          })),
        },
        ...((input.achievements?.length ?? 0) > 0
          ? {
              achievements: {
                create: (input.achievements ?? []).map((achievement) => ({
                  title: achievement.title,
                  organizer: achievement.organizer,
                  level: achievement.level,
                  category: achievement.category,
                  placementLabel: achievement.placementLabel,
                  placementRank: achievement.placementRank ?? null,
                  awardedAt: new Date(achievement.awardedAt),
                  description: achievement.description ?? null,
                  evidenceUrl: achievement.evidenceUrl,
                  submittedByUserId: creator.id,
                })),
              },
            }
          : {}),
        activities: {
          create: {
            actorUserId: creator.id,
            actorName: creator.name,
            actorRole: creator.role,
            activityType: "SUBMITTED",
            toStatus: PublicationStatus.PENDING_REVIEW,
            changedFields:
              (input.achievements?.length ?? 0) > 0 ? ["achievements"] : [],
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

    await saveInvitations(tx, project.id, collaborators.invitations);
    return {
      ok: true as const,
      project,
      invitations: collaborators.invitations.map(({ email, token }) => ({
        email,
        token,
      })),
    };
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
        taxonomies: projectTechStackSelect,
        achievements: {
          orderBy: [{ awardedAt: "desc" }, { createdAt: "desc" }],
          select: {
            id: true,
            title: true,
            organizer: true,
            level: true,
            category: true,
            placementLabel: true,
            placementRank: true,
            awardedAt: true,
            description: true,
            evidenceUrl: true,
            verificationStatus: true,
            lecturerVerificationNote: true,
            lecturerReviewedAt: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        activities: projectActivityListSelection,
        invitations: {
          where: {
            acceptedAt: null,
            expiresAt: { gt: new Date() },
          },
          select: { email: true },
        },
        projectSupervisors: {
          select: { supervisor: { select: { id: true, name: true } } },
        },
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
    projects: projects.map(
      ({ members, invitations, taxonomies, achievements, projectSupervisors, ...project }) => {
        const isCreator = members.some(
          (member) =>
            member.userId === studentId &&
            member.memberRole === ProjectMemberRole.CREATOR,
        );

        return {
          ...project,
          supervisors: projectSupervisors.map(({ supervisor }) => supervisor),
          isCreator,
          achievements: achievements.map((achievement) => ({
            ...achievement,
            evidenceUrl: isCreator ? achievement.evidenceUrl : null,
            awardedAt: achievement.awardedAt.toISOString(),
            lecturerReviewedAt:
              achievement.lecturerReviewedAt?.toISOString() ?? null,
            createdAt: achievement.createdAt.toISOString(),
            updatedAt: achievement.updatedAt.toISOString(),
          })),
        techStack: mapProjectTechStack(taxonomies),
        invitedEmails: isCreator
          ? invitations.map((invitation) => invitation.email)
          : [],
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
    techStackOptions: options.techStackOptions,
    supervisors: options.supervisors,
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
        title: true,
        tagline: true,
        description: true,
        academicTermId: true,
        studyLevel: true,
        projectType: true,
        domain: true,
        courseName: true,
        repoAccess: true,
        repoUrl: true,
        licenseName: true,
        liveDemoUrl: true,
        videoDemoUrl: true,
        publicationStatus: true,
        projectSupervisors: {
          select: { supervisor: { select: { id: true, name: true } } },
        },
        members: {
          where: { memberRole: ProjectMemberRole.CREATOR },
          select: { userId: true, user: { select: { email: true } } },
        },
        invitations: {
          where: {
            acceptedAt: null,
            expiresAt: { gt: new Date() },
          },
          select: { email: true },
        },
        taxonomies: projectTechStackSelect,
      },
    });

    if (!project) {
      return {
        ok: false as const,
        status: 404,
        message: "Proyek tidak ditemukan.",
      };
    }

    const currentStatus = project.publicationStatus;
    // Edit pemilik selalu kembali ke antrean verifikasi dosen, kecuali draft
    // yang memang belum pernah diajukan. Proyek terbit yang diedit pemilik
    // berhenti tampil publik sampai dosen menyetujui versi terbaru.
    const targetStatus =
      currentStatus === PublicationStatus.DRAFT
        ? PublicationStatus.DRAFT
        : PublicationStatus.PENDING_REVIEW;

    const creatorId = project.members[0]?.userId;
    const creatorEmail = project.members[0]?.user.email;
    if (!creatorId || !creatorEmail) {
      return {
        ok: false as const,
        status: 409,
        message: "Penginisiasi proyek tidak ditemukan.",
      };
    }

    const collaborators = await resolveCollaborators(
      tx,
      input.collaboratorIds ?? [],
      input.collaboratorEmails ?? [],
      { id: creatorId, email: creatorEmail },
      project.invitations.map((invitation) => invitation.email),
    );
    if (!collaborators.ok) {
      return {
        ok: false as const,
        status: 400,
        message: collaborators.message,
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

    const supervisorResult = await resolveSupervisorFields(tx, input, {
      allowInactiveIds: project.projectSupervisors.map(
        ({ supervisor }) => supervisor.id,
      ),
    });
    if (!supervisorResult.ok) {
      return {
        ok: false as const,
        status: 400,
        message: supervisorResult.message,
      };
    }

    const techStack =
      input.techStackIds !== undefined || input.customTechStacks !== undefined
        ? await resolveTechStackTaxonomies(
            tx,
            input.techStackIds ?? [],
            input.customTechStacks ?? [],
          )
        : null;
    if (techStack && !techStack.ok) {
      return {
        ok: false as const,
        status: 400,
        message: techStack.message,
      };
    }

    const nextData = {
      title: input.title,
      tagline: input.tagline,
      description: input.description,
      academicTermId: input.academicTermId,
      studyLevel: input.studyLevel,
      projectType: input.projectType,
      domain: input.domain,
      courseName: input.courseName,
      repoAccess: input.repoAccess,
      repoUrl: input.repoUrl,
      licenseName: input.licenseName,
      liveDemoUrl: input.liveDemoUrl,
      videoDemoUrl: input.videoDemoUrl,
      publicationStatus: targetStatus,
    };

    const updated = await tx.project.updateMany({
      where: {
        id: projectId,
        publicationStatus: currentStatus,
        members: {
          some: {
            userId: actor.id,
            memberRole: ProjectMemberRole.CREATOR,
          },
        },
      },
      // Slug dipertahankan agar tautan publik proyek tidak berubah karena edit.
      data: nextData,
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
        ...(collaborators.memberIds.length > 0
          ? { userId: { notIn: collaborators.memberIds } }
          : {}),
      },
    });
    if (collaborators.memberIds.length > 0) {
      await tx.projectMember.createMany({
        data: collaborators.memberIds.map((userId, index) => ({
          projectId,
          userId,
          memberRole: ProjectMemberRole.CONTRIBUTOR,
          displayOrder: index + 1,
        })),
        skipDuplicates: true,
      });
    }
    await tx.projectInvitation.deleteMany({
      where: {
        projectId,
        acceptedAt: null,
        ...(collaborators.pendingEmails.length > 0
          ? {
              OR: [
                { expiresAt: { lte: new Date() } },
                { email: { notIn: collaborators.pendingEmails } },
              ],
            }
          : {}),
      },
    });
    await saveInvitations(tx, projectId, collaborators.invitations);

    const existingSupervisorIds = project.projectSupervisors.map(
      ({ supervisor }) => supervisor.id,
    );
    const nextSupervisorIds = supervisorResult.data.supervisors.map(
      ({ id }) => id,
    );
    const supervisorsChanged = !haveSameIdSet(
      existingSupervisorIds,
      nextSupervisorIds,
    );
    if (supervisorsChanged) {
      await tx.projectSupervisor.deleteMany({ where: { projectId } });
      if (nextSupervisorIds.length > 0) {
        await tx.projectSupervisor.createMany({
          data: nextSupervisorIds.map((supervisorId) => ({
            projectId,
            supervisorId,
          })),
        });
      }
    }

    const existingTechStackIds = project.taxonomies.map(
      (item) => item.taxonomy.id,
    );
    const nextTechStackIds = techStack?.ok ? techStack.ids : existingTechStackIds;
    const techStackChanged =
      techStack?.ok === true &&
      !haveSameIdSet(existingTechStackIds, nextTechStackIds);
    if (techStack?.ok) {
      await syncProjectTechStack(tx, projectId, techStack.ids);
    }

    const changedFields = [
      ...(Object.keys(nextData) as Array<keyof typeof nextData>).filter(
        (field) =>
          field !== "publicationStatus" &&
          project[field] !== nextData[field],
      ),
      ...(techStackChanged ? ["techStack"] : []),
      ...(supervisorsChanged ? ["supervisors"] : []),
    ];

    const statusChanged = targetStatus !== currentStatus;
    await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: statusChanged ? "RESUBMITTED" : "METADATA_UPDATED",
      fromStatus: currentStatus,
      toStatus: targetStatus,
      changedFields,
    });

    if (currentStatus === PublicationStatus.PUBLISHED && statusChanged) {
      await recomputeRankingSnapshots(tx, {
        academicTermId: nextData.academicTermId,
      });
      await recomputeSystemNominations(tx);
    }

    const message =
      targetStatus === PublicationStatus.DRAFT
        ? "Draft proyek berhasil diperbarui."
        : currentStatus === PublicationStatus.PUBLISHED
          ? "Perubahan tersimpan dan proyek menunggu verifikasi ulang dosen. Selama proses ini proyek tidak tampil di Hall of Legacy."
          : currentStatus === PublicationStatus.PENDING_REVIEW
            ? "Perubahan tersimpan pada pengajuan yang sedang menunggu verifikasi dosen."
            : "Perubahan berhasil dikirim dan menunggu verifikasi dosen.";

    return {
      ok: true as const,
      message,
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
      invitations: collaborators.invitations.map(({ email, token }) => ({
        email,
        token,
      })),
    };
  });
}

/** Alias nama generik: fungsi yang sama menangani revisi, edit pengajuan
 * berjalan, dan edit proyek terbit (semua kembali ke verifikasi dosen). */
export const updateStudentProject = resubmitStudentProject;
