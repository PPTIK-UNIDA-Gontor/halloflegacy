import "server-only";

import {
  ProjectMemberRole,
  PublicationStatus,
  RepoAccess,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import type { PublicProject, PublicProjectGalleryData } from "./types";

function safeHttpUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export async function getPublicProjects(): Promise<PublicProjectGalleryData> {
  const projects = await prisma.project.findMany({
    where: { publicationStatus: PublicationStatus.PUBLISHED },
    orderBy: [{ reviewedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      tagline: true,
      description: true,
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
      totalVotesCached: true,
      createdAt: true,
      reviewedAt: true,
      academicTerm: { select: { label: true } },
      members: {
        where: {
          memberRole: {
            in: [ProjectMemberRole.CREATOR, ProjectMemberRole.CONTRIBUTOR],
          },
        },
        orderBy: { displayOrder: "asc" },
        select: {
          user: { select: { name: true } },
        },
      },
    },
  });

  const publicProjects: PublicProject[] = projects.map((project) => {
    const sourceIsPublic =
      project.repoAccess === RepoAccess.OPEN_SOURCE ||
      project.repoAccess === RepoAccess.SOURCE_AVAILABLE;

    return {
      id: project.id,
      slug: project.slug,
      title: project.title,
      tagline: project.tagline,
      description: project.description,
      angkatan: project.angkatan,
      studyLevel: project.studyLevel,
      projectType: project.projectType,
      domain: project.domain,
      courseName: project.courseName,
      supervisorName: project.supervisorName,
      repoAccess: project.repoAccess,
      repoUrl: sourceIsPublic ? safeHttpUrl(project.repoUrl) : null,
      licenseName: sourceIsPublic ? project.licenseName : null,
      liveDemoUrl: sourceIsPublic ? safeHttpUrl(project.liveDemoUrl) : null,
      videoDemoUrl: sourceIsPublic ? safeHttpUrl(project.videoDemoUrl) : null,
      totalVotesCached: project.totalVotesCached,
      createdAt: project.createdAt.toISOString(),
      publishedAt: (project.reviewedAt ?? project.createdAt).toISOString(),
      academicTermLabel: project.academicTerm.label,
      members: project.members.map((member) => member.user.name),
    };
  });

  return {
    projects: publicProjects,
    stats: {
      projects: publicProjects.length,
      cohorts: new Set(publicProjects.map((project) => project.angkatan)).size,
      projectTypes: new Set(
        publicProjects.map((project) => project.projectType),
      ).size,
    },
  };
}
