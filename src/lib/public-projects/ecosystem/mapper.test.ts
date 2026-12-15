import { describe, expect, it } from "bun:test";
import {
  ProjectMemberRole,
  PublicationStatus,
  RepoAccess,
  UserRole,
} from "@prisma/client";
import { mapPublicEcosystemData } from "@/lib/public-projects/ecosystem/mapper";

describe("mapPublicEcosystemData", () => {
  it("filters to PUBLISHED projects and separates public-source vs restricted repos and student creators", () => {
    const result = mapPublicEcosystemData({
      publishedLineageCount: 3,
      validatedVoteSum: 45,
      flaggedBotBatchCount: 2,
      activePublishedBadgesCount: 4,
      systemNominationsCount: 1,
      projects: [
        {
          id: "proj-open",
          slug: "smart-grid",
          title: "Smart Grid",
          tagline: "IoT Campus Energy",
          angkatan: 2023,
          domain: "IoT",
          projectSupervisors: [{ supervisor: { name: "Dr. Budi Santoso" } }],
          publicationStatus: PublicationStatus.PUBLISHED,
          repoAccess: RepoAccess.OPEN_SOURCE,
          academicTerm: { label: "Ganjil 2026/2027" },
          members: [
            {
              memberRole: ProjectMemberRole.CREATOR,
              user: {
                id: "stu-1",
                name: "Nadia Putri",
                role: UserRole.STUDENT,
                angkatan: 2023,
              },
            },
            {
              memberRole: ProjectMemberRole.SUPERVISOR,
              user: {
                id: "lec-1",
                name: "Dr. Budi Santoso",
                role: UserRole.LECTURER,
                angkatan: null,
              },
            },
          ],
          _count: { outgoingLineages: 2 },
        },
        {
          id: "proj-private",
          slug: "campus-sec",
          title: "Campus Security",
          tagline: "Internal Audit",
          angkatan: 2022,
          domain: "Security",
          projectSupervisors: [{ supervisor: { name: "dr. budi santoso" } }],
          publicationStatus: PublicationStatus.PUBLISHED,
          repoAccess: RepoAccess.INTERNAL_RESTRICTED,
          academicTerm: { label: "Genap 2025/2026" },
          members: [
            {
              memberRole: ProjectMemberRole.CONTRIBUTOR,
              user: {
                id: "stu-1",
                name: "Nadia Putri",
                role: UserRole.STUDENT,
                angkatan: 2023,
              },
            },
          ],
          _count: { outgoingLineages: 0 },
        },
        {
          id: "proj-draft",
          slug: "hidden-draft",
          title: "Hidden Draft",
          tagline: null,
          angkatan: 2024,
          domain: "AI",
          projectSupervisors: [{ supervisor: { name: "Prof. Rahasia" } }],
          publicationStatus: PublicationStatus.DRAFT,
          repoAccess: RepoAccess.OPEN_SOURCE,
          academicTerm: { label: "Ganjil 2026/2027" },
          members: [
            {
              memberRole: ProjectMemberRole.CREATOR,
              user: {
                id: "stu-draft",
                name: "Draft User",
                role: UserRole.STUDENT,
                angkatan: 2024,
              },
            },
          ],
          _count: { outgoingLineages: 10 },
        },
      ],
    });

    expect(result.telemetry).toEqual({
      publishedProjectsCount: 2,
      publicRepoProjectsCount: 1,
      restrictedRepoProjectsCount: 1,
      publishedLineageCount: 3,
      validatedVoteSum: 45,
      flaggedBotBatchCount: 2,
      activePublishedBadgesCount: 4,
      systemNominationsCount: 1,
    });

    expect(result.dewan.creators).toEqual([
      {
        id: "stu-1",
        name: "Nadia Putri",
        angkatan: 2023,
        publishedCount: 2,
        latestProjectTitle: "Smart Grid",
        latestProjectSlug: "smart-grid",
      },
    ]);
    expect(result.dewan.supervisors).toEqual([
      { name: "Dr. Budi Santoso", publishedCount: 2 },
    ]);

    expect(result.collaboration.openProjects).toHaveLength(1);
    expect(result.collaboration.openProjects[0]?.slug).toBe("smart-grid");
    expect(result.collaboration.openProjects[0]?.continuationCount).toBe(2);
  });
});
