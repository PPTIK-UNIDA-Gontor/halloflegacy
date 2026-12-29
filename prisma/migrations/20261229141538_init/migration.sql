-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `emailVerified` BOOLEAN NOT NULL DEFAULT false,
    `image` VARCHAR(191) NULL,
    `role` ENUM('STUDENT', 'LECTURER', 'ADMIN', 'MODERATOR') NOT NULL DEFAULT 'STUDENT',
    `nimOrNidn` VARCHAR(191) NULL,
    `angkatan` INTEGER NULL,
    `graduationYear` INTEGER NULL,
    `githubUsername` VARCHAR(191) NULL,
    `linkedinUrl` VARCHAR(191) NULL,
    `avatarUrl` VARCHAR(191) NULL,
    `bio` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    UNIQUE INDEX `User_nimOrNidn_key`(`nimOrNidn`),
    INDEX `User_angkatan_idx`(`angkatan`),
    INDEX `User_role_idx`(`role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Session` (
    `id` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,
    `userId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Session_token_key`(`token`),
    INDEX `Session_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Account` (
    `id` VARCHAR(191) NOT NULL,
    `accountId` VARCHAR(191) NOT NULL,
    `providerId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `accessToken` VARCHAR(191) NULL,
    `refreshToken` VARCHAR(191) NULL,
    `idToken` VARCHAR(191) NULL,
    `accessTokenExpiresAt` DATETIME(3) NULL,
    `refreshTokenExpiresAt` DATETIME(3) NULL,
    `scope` VARCHAR(191) NULL,
    `password` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Account_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Verification` (
    `id` VARCHAR(191) NOT NULL,
    `identifier` VARCHAR(191) NOT NULL,
    `value` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Verification_identifier_idx`(`identifier`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AcademicTerm` (
    `id` VARCHAR(191) NOT NULL,
    `academicYear` VARCHAR(191) NOT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NOT NULL,
    `label` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `AcademicTerm_academicYear_key`(`academicYear`),
    INDEX `AcademicTerm_startDate_endDate_idx`(`startDate`, `endDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Supervisor` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `nidn` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Supervisor_name_key`(`name`),
    UNIQUE INDEX `Supervisor_nidn_key`(`nidn`),
    UNIQUE INDEX `Supervisor_email_key`(`email`),
    INDEX `Supervisor_isActive_name_idx`(`isActive`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectSupervisor` (
    `projectId` VARCHAR(191) NOT NULL,
    `supervisorId` VARCHAR(191) NOT NULL,

    INDEX `ProjectSupervisor_supervisorId_idx`(`supervisorId`),
    PRIMARY KEY (`projectId`, `supervisorId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Angkatan` (
    `id` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CohortSummary` (
    `angkatan` INTEGER NOT NULL,
    `entryYear` INTEGER NOT NULL,
    `estimatedGradYear` INTEGER NULL,
    `totalStudents` INTEGER NOT NULL DEFAULT 0,
    `verifiedProjectsCnt` INTEGER NOT NULL DEFAULT 0,
    `verifiedStudentRatio` DOUBLE NOT NULL DEFAULT 0,
    `highlightsJson` JSON NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`angkatan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Project` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `tagline` VARCHAR(191) NULL,
    `description` VARCHAR(191) NOT NULL,
    `academicTermId` VARCHAR(191) NOT NULL,
    `angkatan` INTEGER NOT NULL,
    `studyLevel` ENUM('ROOKIE', 'VANGUARD', 'MASTERPIECE', 'ALUMNI') NOT NULL,
    `projectType` ENUM('SKRIPSI_TA', 'KP', 'COURSEWORK', 'COMPETITION', 'RESEARCH', 'SIDE_PROJECT', 'OPEN_SOURCE') NOT NULL,
    `domain` VARCHAR(191) NULL,
    `courseName` VARCHAR(191) NULL,
    `startedAt` DATETIME(3) NULL,
    `finishedAt` DATETIME(3) NULL,
    `publicationStatus` ENUM('DRAFT', 'PENDING_REVIEW', 'REVISION_REQUESTED', 'PUBLISHED', 'ARCHIVED', 'UNAVAILABLE') NOT NULL DEFAULT 'DRAFT',
    `reviewNote` VARCHAR(191) NULL,
    `reviewedAt` DATETIME(3) NULL,
    `repoAccess` ENUM('OPEN_SOURCE', 'SOURCE_AVAILABLE', 'PRIVATE', 'INTERNAL_RESTRICTED', 'UNAVAILABLE') NOT NULL DEFAULT 'PRIVATE',
    `repoUrl` VARCHAR(191) NULL,
    `repoPlatform` VARCHAR(191) NULL,
    `repoOrg` VARCHAR(191) NULL,
    `repoBranch` VARCHAR(191) NULL,
    `licenseName` VARCHAR(191) NULL,
    `repoLastCheckedAt` DATETIME(3) NULL,
    `isRepoArchived` BOOLEAN NOT NULL DEFAULT false,
    `accessReason` VARCHAR(191) NULL,
    `liveDemoUrl` VARCHAR(191) NULL,
    `videoDemoUrl` VARCHAR(191) NULL,
    `architectureDiagramUrl` VARCHAR(191) NULL,
    `erdDiagramUrl` VARCHAR(191) NULL,
    `totalVotesCached` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Project_slug_key`(`slug`),
    INDEX `Project_academicTermId_idx`(`academicTermId`),
    INDEX `Project_angkatan_idx`(`angkatan`),
    INDEX `Project_publicationStatus_idx`(`publicationStatus`),
    INDEX `Project_projectType_idx`(`projectType`),
    INDEX `Project_studyLevel_idx`(`studyLevel`),
    INDEX `Project_totalVotesCached_idx`(`totalVotesCached` DESC),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectActivity` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `actorUserId` VARCHAR(191) NULL,
    `actorName` VARCHAR(191) NOT NULL,
    `actorRole` ENUM('STUDENT', 'LECTURER', 'ADMIN', 'MODERATOR') NOT NULL,
    `activityType` ENUM('SUBMITTED', 'REVISION_REQUESTED', 'RESUBMITTED', 'PUBLISHED', 'ARCHIVED', 'MARKED_UNAVAILABLE', 'METADATA_UPDATED', 'ACHIEVEMENT_SUBMITTED', 'ACHIEVEMENT_UPDATED', 'ACHIEVEMENT_VERIFIED', 'ACHIEVEMENT_REVISION_REQUESTED', 'ACHIEVEMENT_REJECTED', 'ACHIEVEMENT_REMOVED', 'PUBLISHED_REVISION_SUBMITTED', 'PUBLISHED_REVISION_APPLIED', 'PUBLISHED_REVISION_CHANGES_REQUESTED', 'PUBLISHED_REVISION_REJECTED') NOT NULL,
    `fromStatus` ENUM('DRAFT', 'PENDING_REVIEW', 'REVISION_REQUESTED', 'PUBLISHED', 'ARCHIVED', 'UNAVAILABLE') NULL,
    `toStatus` ENUM('DRAFT', 'PENDING_REVIEW', 'REVISION_REQUESTED', 'PUBLISHED', 'ARCHIVED', 'UNAVAILABLE') NULL,
    `note` VARCHAR(191) NULL,
    `changedFields` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ProjectActivity_projectId_createdAt_idx`(`projectId`, `createdAt`),
    INDEX `ProjectActivity_actorUserId_idx`(`actorUserId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectNotification` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `projectActivityId` VARCHAR(191) NOT NULL,
    `readAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ProjectNotification_userId_readAt_createdAt_idx`(`userId`, `readAt`, `createdAt`),
    UNIQUE INDEX `ProjectNotification_userId_projectActivityId_key`(`userId`, `projectActivityId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectMember` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `memberRole` ENUM('CREATOR', 'CONTRIBUTOR', 'SUPERVISOR') NOT NULL DEFAULT 'CREATOR',
    `displayOrder` INTEGER NOT NULL DEFAULT 0,

    INDEX `ProjectMember_userId_memberRole_idx`(`userId`, `memberRole`),
    UNIQUE INDEX `ProjectMember_projectId_userId_memberRole_key`(`projectId`, `userId`, `memberRole`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectInvitation` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `tokenHash` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `acceptedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ProjectInvitation_tokenHash_key`(`tokenHash`),
    INDEX `ProjectInvitation_email_acceptedAt_expiresAt_idx`(`email`, `acceptedAt`, `expiresAt`),
    UNIQUE INDEX `ProjectInvitation_projectId_email_key`(`projectId`, `email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectMedia` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `mediaType` ENUM('SCREENSHOT', 'EMBED_3D', 'ARCHITECTURE', 'ERD') NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `caption` VARCHAR(191) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    INDEX `ProjectMedia_projectId_sortOrder_idx`(`projectId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectLineage` (
    `id` VARCHAR(191) NOT NULL,
    `sourceProjectId` VARCHAR(191) NOT NULL,
    `targetProjectId` VARCHAR(191) NOT NULL,
    `relationType` ENUM('BUILT_UPON', 'INSPIRED_BY', 'FORKED_EXTENSION') NOT NULL DEFAULT 'BUILT_UPON',
    `notes` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ProjectLineage_sourceProjectId_idx`(`sourceProjectId`),
    INDEX `ProjectLineage_targetProjectId_idx`(`targetProjectId`),
    UNIQUE INDEX `ProjectLineage_sourceProjectId_targetProjectId_relationType_key`(`sourceProjectId`, `targetProjectId`, `relationType`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Taxonomy` (
    `id` VARCHAR(191) NOT NULL,
    `category` ENUM('PLATFORM', 'USE_CASE', 'TECH_LANGUAGE', 'TECH_FRAMEWORK', 'TECH_DATABASE', 'TECH_INFRA_TOOLS') NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `iconKey` VARCHAR(191) NULL,
    `parentId` VARCHAR(191) NULL,

    UNIQUE INDEX `Taxonomy_slug_key`(`slug`),
    INDEX `Taxonomy_category_idx`(`category`),
    UNIQUE INDEX `Taxonomy_category_name_key`(`category`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectTaxonomy` (
    `projectId` VARCHAR(191) NOT NULL,
    `taxonomyId` VARCHAR(191) NOT NULL,
    `isPrimary` BOOLEAN NOT NULL DEFAULT false,

    INDEX `ProjectTaxonomy_taxonomyId_idx`(`taxonomyId`),
    PRIMARY KEY (`projectId`, `taxonomyId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TechPeriodMetric` (
    `id` VARCHAR(191) NOT NULL,
    `academicTermId` VARCHAR(191) NULL,
    `year` INTEGER NOT NULL,
    `month` INTEGER NULL,
    `taxonomyId` VARCHAR(191) NOT NULL,
    `domain` VARCHAR(191) NULL,
    `angkatan` INTEGER NULL,
    `projectCount` INTEGER NOT NULL DEFAULT 0,
    `studentCount` INTEGER NOT NULL DEFAULT 0,
    `adoptionRate` DOUBLE NOT NULL DEFAULT 0,
    `growthRate` DOUBLE NOT NULL DEFAULT 0,
    `activeProjectCnt` INTEGER NOT NULL DEFAULT 0,
    `computedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TechPeriodMetric_year_month_idx`(`year`, `month`),
    INDEX `TechPeriodMetric_taxonomyId_year_idx`(`taxonomyId`, `year`),
    INDEX `TechPeriodMetric_academicTermId_idx`(`academicTermId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VoteBatch` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `actorFingerprintHash` VARCHAR(191) NOT NULL,
    `clicksClaimed` INTEGER NOT NULL,
    `clicksValid` INTEGER NOT NULL,
    `intensityTier` ENUM('LIKE', 'SUPER_RESPECT', 'LEGEND_STATUS') NOT NULL DEFAULT 'LIKE',
    `isFlaggedBot` BOOLEAN NOT NULL DEFAULT false,
    `flagReason` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `VoteBatch_projectId_createdAt_idx`(`projectId`, `createdAt`),
    INDEX `VoteBatch_actorFingerprintHash_createdAt_idx`(`actorFingerprintHash`, `createdAt`),
    INDEX `VoteBatch_isFlaggedBot_idx`(`isFlaggedBot`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VoteTierConfig` (
    `id` VARCHAR(191) NOT NULL,
    `tier` ENUM('LEGENDARY', 'BELOVED', 'RESPECTED', 'NOTICED', 'FIRST_APPLAUSE') NOT NULL,
    `minVotes` INTEGER NOT NULL,
    `maxVotes` INTEGER NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `VoteTierConfig_tier_key`(`tier`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RankingSnapshot` (
    `id` VARCHAR(191) NOT NULL,
    `scopeType` ENUM('GLOBAL', 'PERIOD', 'COHORT', 'CATEGORY', 'SUPERVISOR', 'STUDY_LEVEL') NOT NULL,
    `scopeKey` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `rankPosition` INTEGER NOT NULL,
    `isJointRank` BOOLEAN NOT NULL DEFAULT false,
    `validatedVotes` INTEGER NOT NULL,
    `positionTitle` ENUM('ETERNAL_LEGEND', 'HALL_CHAMPION', 'GRAND_LAUREATE', 'ICONIC_LEGACY', 'RISING_LEGACY', 'FEATURED_LEGACY') NOT NULL,
    `voteTier` ENUM('LEGENDARY', 'BELOVED', 'RESPECTED', 'NOTICED', 'FIRST_APPLAUSE') NOT NULL,
    `computedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `RankingSnapshot_scopeType_scopeKey_rankPosition_idx`(`scopeType`, `scopeKey`, `rankPosition`),
    INDEX `RankingSnapshot_projectId_idx`(`projectId`),
    UNIQUE INDEX `RankingSnapshot_scopeType_scopeKey_projectId_key`(`scopeType`, `scopeKey`, `projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Nominations` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `awardType` ENUM('PEOPLES_CHOICE', 'MOST_COMPLEX_ARCH', 'BEST_UI_UX', 'MOST_FORKED_IMPACT', 'PRODUCTION_READY', 'THE_PIONEER') NOT NULL,
    `source` ENUM('USER_ASSESSMENT', 'USER_VOTE', 'LEGACY_CURATED') NOT NULL DEFAULT 'LEGACY_CURATED',
    `periodLabel` VARCHAR(191) NULL,
    `notes` VARCHAR(191) NULL,
    `assessmentScore` DOUBLE NULL,
    `assessorCount` INTEGER NULL,
    `validatedVotes` INTEGER NULL,
    `curatedByUserId` VARCHAR(191) NULL,
    `awardedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Nominations_awardType_awardedAt_idx`(`awardType`, `awardedAt`),
    INDEX `Nominations_projectId_idx`(`projectId`),
    INDEX `Nominations_source_idx`(`source`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectAchievement` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `organizer` VARCHAR(191) NOT NULL,
    `level` ENUM('INTERNATIONAL', 'NATIONAL', 'REGIONAL', 'UNIVERSITY', 'FACULTY', 'STUDY_PROGRAM') NOT NULL,
    `category` ENUM('COMPETITION', 'EXHIBITION_SHOWCASE', 'RESEARCH_PUBLICATION', 'GRANT_FUNDING', 'CERTIFICATION', 'INDUSTRY_RECOGNITION') NOT NULL,
    `placementLabel` VARCHAR(191) NOT NULL,
    `placementRank` INTEGER NULL,
    `awardedAt` DATETIME(3) NOT NULL,
    `description` VARCHAR(191) NULL,
    `evidenceUrl` VARCHAR(191) NOT NULL,
    `verificationStatus` ENUM('PENDING', 'VERIFIED', 'REVISION_REQUESTED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `lecturerVerificationNote` VARCHAR(191) NULL,
    `submittedByUserId` VARCHAR(191) NOT NULL,
    `lecturerReviewedByUserId` VARCHAR(191) NULL,
    `lecturerReviewedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ProjectAchievement_projectId_verificationStatus_awardedAt_idx`(`projectId`, `verificationStatus`, `awardedAt` DESC),
    INDEX `ProjectAchievement_verificationStatus_createdAt_idx`(`verificationStatus`, `createdAt`),
    INDEX `ProjectAchievement_submittedByUserId_idx`(`submittedByUserId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PublishedProjectRevision` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `activeProjectId` VARCHAR(191) NULL,
    `submittedByUserId` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING_REVIEW', 'REVISION_REQUESTED', 'APPLIED', 'REJECTED') NOT NULL DEFAULT 'PENDING_REVIEW',
    `snapshotJson` JSON NOT NULL,
    `diffJson` JSON NOT NULL,
    `changedFields` JSON NOT NULL,
    `baseUpdatedAt` DATETIME(3) NOT NULL,
    `lecturerNote` VARCHAR(191) NULL,
    `lecturerReviewedByUserId` VARCHAR(191) NULL,
    `lecturerReviewedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `PublishedProjectRevision_activeProjectId_key`(`activeProjectId`),
    INDEX `PublishedProjectRevision_projectId_createdAt_idx`(`projectId`, `createdAt` DESC),
    INDEX `PublishedProjectRevision_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `PublishedProjectRevision_submittedByUserId_idx`(`submittedByUserId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectAssessment` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `architectureScore` INTEGER NOT NULL,
    `uiUxScore` INTEGER NOT NULL,
    `impactScore` INTEGER NOT NULL,
    `productionReadyScore` INTEGER NOT NULL,
    `innovationScore` INTEGER NOT NULL,
    `comment` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ProjectAssessment_projectId_idx`(`projectId`),
    UNIQUE INDEX `ProjectAssessment_projectId_userId_key`(`projectId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GitBadge` (
    `id` VARCHAR(191) NOT NULL,
    `publicToken` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `ownerUserId` VARCHAR(191) NOT NULL,
    `badgeType` ENUM('MEMBERSHIP', 'RANK_TITLE', 'VOTE_TIER', 'LEADERBOARD_POS', 'PERIOD_META', 'AWARD') NOT NULL,
    `mode` ENUM('DYNAMIC', 'SNAPSHOT') NOT NULL DEFAULT 'DYNAMIC',
    `snapshotDataJson` JSON NULL,
    `theme` ENUM('DARK_GOLD', 'DARK_NEON', 'LIGHT') NOT NULL DEFAULT 'DARK_GOLD',
    `templateVersion` VARCHAR(191) NOT NULL DEFAULT 'v1',
    `status` ENUM('ACTIVE', 'REVOKED') NOT NULL DEFAULT 'ACTIVE',
    `revokedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `GitBadge_publicToken_key`(`publicToken`),
    INDEX `GitBadge_projectId_idx`(`projectId`),
    INDEX `GitBadge_ownerUserId_idx`(`ownerUserId`),
    INDEX `GitBadge_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BadgeAuditLog` (
    `id` VARCHAR(191) NOT NULL,
    `badgeId` VARCHAR(191) NOT NULL,
    `actorUserId` VARCHAR(191) NULL,
    `action` ENUM('CREATED', 'REGENERATED', 'REVOKED', 'SNAPSHOT_LOCKED') NOT NULL,
    `metadataJson` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `BadgeAuditLog_badgeId_createdAt_idx`(`badgeId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Session` ADD CONSTRAINT `Session_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Account` ADD CONSTRAINT `Account_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectSupervisor` ADD CONSTRAINT `ProjectSupervisor_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectSupervisor` ADD CONSTRAINT `ProjectSupervisor_supervisorId_fkey` FOREIGN KEY (`supervisorId`) REFERENCES `Supervisor`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Project` ADD CONSTRAINT `Project_academicTermId_fkey` FOREIGN KEY (`academicTermId`) REFERENCES `AcademicTerm`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectActivity` ADD CONSTRAINT `ProjectActivity_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectActivity` ADD CONSTRAINT `ProjectActivity_actorUserId_fkey` FOREIGN KEY (`actorUserId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectNotification` ADD CONSTRAINT `ProjectNotification_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectNotification` ADD CONSTRAINT `ProjectNotification_projectActivityId_fkey` FOREIGN KEY (`projectActivityId`) REFERENCES `ProjectActivity`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectMember` ADD CONSTRAINT `ProjectMember_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectMember` ADD CONSTRAINT `ProjectMember_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectInvitation` ADD CONSTRAINT `ProjectInvitation_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectMedia` ADD CONSTRAINT `ProjectMedia_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectLineage` ADD CONSTRAINT `ProjectLineage_sourceProjectId_fkey` FOREIGN KEY (`sourceProjectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectLineage` ADD CONSTRAINT `ProjectLineage_targetProjectId_fkey` FOREIGN KEY (`targetProjectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Taxonomy` ADD CONSTRAINT `Taxonomy_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `Taxonomy`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectTaxonomy` ADD CONSTRAINT `ProjectTaxonomy_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectTaxonomy` ADD CONSTRAINT `ProjectTaxonomy_taxonomyId_fkey` FOREIGN KEY (`taxonomyId`) REFERENCES `Taxonomy`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TechPeriodMetric` ADD CONSTRAINT `TechPeriodMetric_academicTermId_fkey` FOREIGN KEY (`academicTermId`) REFERENCES `AcademicTerm`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TechPeriodMetric` ADD CONSTRAINT `TechPeriodMetric_taxonomyId_fkey` FOREIGN KEY (`taxonomyId`) REFERENCES `Taxonomy`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VoteBatch` ADD CONSTRAINT `VoteBatch_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VoteBatch` ADD CONSTRAINT `VoteBatch_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RankingSnapshot` ADD CONSTRAINT `RankingSnapshot_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Nominations` ADD CONSTRAINT `Nominations_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Nominations` ADD CONSTRAINT `Nominations_curatedByUserId_fkey` FOREIGN KEY (`curatedByUserId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectAchievement` ADD CONSTRAINT `ProjectAchievement_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectAchievement` ADD CONSTRAINT `ProjectAchievement_submittedByUserId_fkey` FOREIGN KEY (`submittedByUserId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectAchievement` ADD CONSTRAINT `ProjectAchievement_lecturerReviewedByUserId_fkey` FOREIGN KEY (`lecturerReviewedByUserId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PublishedProjectRevision` ADD CONSTRAINT `PublishedProjectRevision_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PublishedProjectRevision` ADD CONSTRAINT `PublishedProjectRevision_submittedByUserId_fkey` FOREIGN KEY (`submittedByUserId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PublishedProjectRevision` ADD CONSTRAINT `PublishedProjectRevision_lecturerReviewedByUserId_fkey` FOREIGN KEY (`lecturerReviewedByUserId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectAssessment` ADD CONSTRAINT `ProjectAssessment_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectAssessment` ADD CONSTRAINT `ProjectAssessment_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GitBadge` ADD CONSTRAINT `GitBadge_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GitBadge` ADD CONSTRAINT `GitBadge_ownerUserId_fkey` FOREIGN KEY (`ownerUserId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BadgeAuditLog` ADD CONSTRAINT `BadgeAuditLog_badgeId_fkey` FOREIGN KEY (`badgeId`) REFERENCES `GitBadge`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BadgeAuditLog` ADD CONSTRAINT `BadgeAuditLog_actorUserId_fkey` FOREIGN KEY (`actorUserId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
