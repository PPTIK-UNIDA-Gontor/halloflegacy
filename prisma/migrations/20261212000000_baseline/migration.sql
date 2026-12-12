-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'LECTURER', 'ADMIN', 'MODERATOR');

-- CreateEnum
CREATE TYPE "SemesterType" AS ENUM ('ODD', 'EVEN', 'INTERMEDIATE');

-- CreateEnum
CREATE TYPE "StudyLevel" AS ENUM ('ROOKIE', 'VANGUARD', 'MASTERPIECE', 'ALUMNI');

-- CreateEnum
CREATE TYPE "ProjectType" AS ENUM ('SKRIPSI_TA', 'KP', 'COURSEWORK', 'COMPETITION', 'RESEARCH', 'SIDE_PROJECT', 'OPEN_SOURCE');

-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED', 'UNAVAILABLE');

-- CreateEnum
CREATE TYPE "RepoAccess" AS ENUM ('OPEN_SOURCE', 'SOURCE_AVAILABLE', 'PRIVATE', 'INTERNAL_RESTRICTED', 'UNAVAILABLE');

-- CreateEnum
CREATE TYPE "ProjectMemberRole" AS ENUM ('CREATOR', 'CONTRIBUTOR', 'SUPERVISOR');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('SCREENSHOT', 'EMBED_3D', 'ARCHITECTURE', 'ERD');

-- CreateEnum
CREATE TYPE "LineageRelationType" AS ENUM ('BUILT_UPON', 'INSPIRED_BY', 'FORKED_EXTENSION');

-- CreateEnum
CREATE TYPE "TaxonomyCategory" AS ENUM ('PLATFORM', 'USE_CASE', 'TECH_LANGUAGE', 'TECH_FRAMEWORK', 'TECH_DATABASE', 'TECH_INFRA_TOOLS');

-- CreateEnum
CREATE TYPE "VoteIntensityTier" AS ENUM ('LIKE', 'SUPER_RESPECT', 'LEGEND_STATUS');

-- CreateEnum
CREATE TYPE "RankingScopeType" AS ENUM ('GLOBAL', 'PERIOD', 'COHORT', 'CATEGORY', 'SUPERVISOR', 'STUDY_LEVEL');

-- CreateEnum
CREATE TYPE "PositionTitle" AS ENUM ('ETERNAL_LEGEND', 'HALL_CHAMPION', 'GRAND_LAUREATE', 'ICONIC_LEGACY', 'RISING_LEGACY', 'FEATURED_LEGACY');

-- CreateEnum
CREATE TYPE "VoteTier" AS ENUM ('LEGENDARY', 'BELOVED', 'RESPECTED', 'NOTICED', 'FIRST_APPLAUSE');

-- CreateEnum
CREATE TYPE "AwardType" AS ENUM ('PEOPLES_CHOICE', 'MOST_COMPLEX_ARCH', 'BEST_UI_UX', 'MOST_FORKED_IMPACT', 'PRODUCTION_READY', 'THE_PIONEER');

-- CreateEnum
CREATE TYPE "BadgeType" AS ENUM ('MEMBERSHIP', 'RANK_TITLE', 'VOTE_TIER', 'LEADERBOARD_POS', 'PERIOD_META', 'AWARD');

-- CreateEnum
CREATE TYPE "BadgeMode" AS ENUM ('DYNAMIC', 'SNAPSHOT');

-- CreateEnum
CREATE TYPE "BadgeTheme" AS ENUM ('DARK_GOLD', 'DARK_NEON', 'LIGHT');

-- CreateEnum
CREATE TYPE "BadgeStatus" AS ENUM ('ACTIVE', 'REVOKED');

-- CreateEnum
CREATE TYPE "BadgeAuditAction" AS ENUM ('CREATED', 'REGENERATED', 'REVOKED', 'SNAPSHOT_LOCKED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
    "nimOrNidn" TEXT,
    "angkatan" INTEGER,
    "graduationYear" INTEGER,
    "githubUsername" TEXT,
    "linkedinUrl" TEXT,
    "avatarUrl" TEXT,
    "bio" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicTerm" (
    "id" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "semesterType" "SemesterType" NOT NULL,
    "semesterNumber" INTEGER NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "AcademicTerm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CohortSummary" (
    "angkatan" INTEGER NOT NULL,
    "entryYear" INTEGER NOT NULL,
    "estimatedGradYear" INTEGER,
    "totalStudents" INTEGER NOT NULL DEFAULT 0,
    "verifiedProjectsCnt" INTEGER NOT NULL DEFAULT 0,
    "verifiedStudentRatio" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "highlightsJson" JSONB,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CohortSummary_pkey" PRIMARY KEY ("angkatan")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "tagline" TEXT,
    "description" TEXT NOT NULL,
    "academicTermId" TEXT NOT NULL,
    "angkatan" INTEGER NOT NULL,
    "studyLevel" "StudyLevel" NOT NULL,
    "projectType" "ProjectType" NOT NULL,
    "domain" TEXT,
    "courseName" TEXT,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "publicationStatus" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "repoAccess" "RepoAccess" NOT NULL DEFAULT 'PRIVATE',
    "repoUrl" TEXT,
    "repoPlatform" TEXT,
    "repoOrg" TEXT,
    "repoBranch" TEXT,
    "licenseName" TEXT,
    "repoLastCheckedAt" TIMESTAMP(3),
    "isRepoArchived" BOOLEAN NOT NULL DEFAULT false,
    "accessReason" TEXT,
    "liveDemoUrl" TEXT,
    "videoDemoUrl" TEXT,
    "architectureDiagramUrl" TEXT,
    "erdDiagramUrl" TEXT,
    "totalVotesCached" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectMember" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "memberRole" "ProjectMemberRole" NOT NULL DEFAULT 'CREATOR',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectMedia" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "mediaType" "MediaType" NOT NULL,
    "url" TEXT NOT NULL,
    "caption" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectLineage" (
    "id" TEXT NOT NULL,
    "sourceProjectId" TEXT NOT NULL,
    "targetProjectId" TEXT NOT NULL,
    "relationType" "LineageRelationType" NOT NULL DEFAULT 'BUILT_UPON',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectLineage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Taxonomy" (
    "id" TEXT NOT NULL,
    "category" "TaxonomyCategory" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "iconKey" TEXT,
    "parentId" TEXT,

    CONSTRAINT "Taxonomy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectTaxonomy" (
    "projectId" TEXT NOT NULL,
    "taxonomyId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ProjectTaxonomy_pkey" PRIMARY KEY ("projectId","taxonomyId")
);

-- CreateTable
CREATE TABLE "TechPeriodMetric" (
    "id" TEXT NOT NULL,
    "academicTermId" TEXT,
    "year" INTEGER NOT NULL,
    "month" INTEGER,
    "taxonomyId" TEXT NOT NULL,
    "domain" TEXT,
    "angkatan" INTEGER,
    "projectCount" INTEGER NOT NULL DEFAULT 0,
    "studentCount" INTEGER NOT NULL DEFAULT 0,
    "adoptionRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "growthRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "activeProjectCnt" INTEGER NOT NULL DEFAULT 0,
    "computedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TechPeriodMetric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VoteBatch" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT,
    "actorFingerprintHash" TEXT NOT NULL,
    "clicksClaimed" INTEGER NOT NULL,
    "clicksValid" INTEGER NOT NULL,
    "intensityTier" "VoteIntensityTier" NOT NULL DEFAULT 'LIKE',
    "isFlaggedBot" BOOLEAN NOT NULL DEFAULT false,
    "flagReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoteBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VoteTierConfig" (
    "id" TEXT NOT NULL,
    "tier" "VoteTier" NOT NULL,
    "minVotes" INTEGER NOT NULL,
    "maxVotes" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VoteTierConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RankingSnapshot" (
    "id" TEXT NOT NULL,
    "scopeType" "RankingScopeType" NOT NULL,
    "scopeKey" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "rankPosition" INTEGER NOT NULL,
    "isJointRank" BOOLEAN NOT NULL DEFAULT false,
    "validatedVotes" INTEGER NOT NULL,
    "positionTitle" "PositionTitle" NOT NULL,
    "voteTier" "VoteTier" NOT NULL,
    "computedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RankingSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Nominations" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "awardType" "AwardType" NOT NULL,
    "periodLabel" TEXT,
    "curatedByUserId" TEXT,
    "notes" TEXT,
    "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Nominations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GitBadge" (
    "id" TEXT NOT NULL,
    "publicToken" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "badgeType" "BadgeType" NOT NULL,
    "mode" "BadgeMode" NOT NULL DEFAULT 'DYNAMIC',
    "snapshotDataJson" JSONB,
    "theme" "BadgeTheme" NOT NULL DEFAULT 'DARK_GOLD',
    "templateVersion" TEXT NOT NULL DEFAULT 'v1',
    "status" "BadgeStatus" NOT NULL DEFAULT 'ACTIVE',
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitBadge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BadgeAuditLog" (
    "id" TEXT NOT NULL,
    "badgeId" TEXT NOT NULL,
    "actorUserId" TEXT,
    "action" "BadgeAuditAction" NOT NULL,
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BadgeAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_nimOrNidn_key" ON "User"("nimOrNidn");

-- CreateIndex
CREATE INDEX "User_angkatan_idx" ON "User"("angkatan");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE INDEX "Verification_identifier_idx" ON "Verification"("identifier");

-- CreateIndex
CREATE INDEX "AcademicTerm_startDate_endDate_idx" ON "AcademicTerm"("startDate", "endDate");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTerm_academicYear_semesterType_semesterNumber_key" ON "AcademicTerm"("academicYear", "semesterType", "semesterNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");

-- CreateIndex
CREATE INDEX "Project_academicTermId_idx" ON "Project"("academicTermId");

-- CreateIndex
CREATE INDEX "Project_angkatan_idx" ON "Project"("angkatan");

-- CreateIndex
CREATE INDEX "Project_publicationStatus_idx" ON "Project"("publicationStatus");

-- CreateIndex
CREATE INDEX "Project_projectType_idx" ON "Project"("projectType");

-- CreateIndex
CREATE INDEX "Project_studyLevel_idx" ON "Project"("studyLevel");

-- CreateIndex
CREATE INDEX "Project_totalVotesCached_idx" ON "Project"("totalVotesCached" DESC);

-- CreateIndex
CREATE INDEX "ProjectMember_userId_memberRole_idx" ON "ProjectMember"("userId", "memberRole");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectMember_projectId_userId_memberRole_key" ON "ProjectMember"("projectId", "userId", "memberRole");

-- CreateIndex
CREATE INDEX "ProjectMedia_projectId_sortOrder_idx" ON "ProjectMedia"("projectId", "sortOrder");

-- CreateIndex
CREATE INDEX "ProjectLineage_sourceProjectId_idx" ON "ProjectLineage"("sourceProjectId");

-- CreateIndex
CREATE INDEX "ProjectLineage_targetProjectId_idx" ON "ProjectLineage"("targetProjectId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectLineage_sourceProjectId_targetProjectId_relationType_key" ON "ProjectLineage"("sourceProjectId", "targetProjectId", "relationType");

-- CreateIndex
CREATE UNIQUE INDEX "Taxonomy_slug_key" ON "Taxonomy"("slug");

-- CreateIndex
CREATE INDEX "Taxonomy_category_idx" ON "Taxonomy"("category");

-- CreateIndex
CREATE UNIQUE INDEX "Taxonomy_category_name_key" ON "Taxonomy"("category", "name");

-- CreateIndex
CREATE INDEX "ProjectTaxonomy_taxonomyId_idx" ON "ProjectTaxonomy"("taxonomyId");

-- CreateIndex
CREATE INDEX "TechPeriodMetric_year_month_idx" ON "TechPeriodMetric"("year", "month");

-- CreateIndex
CREATE INDEX "TechPeriodMetric_taxonomyId_year_idx" ON "TechPeriodMetric"("taxonomyId", "year");

-- CreateIndex
CREATE INDEX "TechPeriodMetric_academicTermId_idx" ON "TechPeriodMetric"("academicTermId");

-- CreateIndex
CREATE INDEX "VoteBatch_projectId_createdAt_idx" ON "VoteBatch"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "VoteBatch_actorFingerprintHash_createdAt_idx" ON "VoteBatch"("actorFingerprintHash", "createdAt");

-- CreateIndex
CREATE INDEX "VoteBatch_isFlaggedBot_idx" ON "VoteBatch"("isFlaggedBot");

-- CreateIndex
CREATE UNIQUE INDEX "VoteTierConfig_tier_key" ON "VoteTierConfig"("tier");

-- CreateIndex
CREATE INDEX "RankingSnapshot_scopeType_scopeKey_rankPosition_idx" ON "RankingSnapshot"("scopeType", "scopeKey", "rankPosition");

-- CreateIndex
CREATE INDEX "RankingSnapshot_projectId_idx" ON "RankingSnapshot"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "RankingSnapshot_scopeType_scopeKey_projectId_key" ON "RankingSnapshot"("scopeType", "scopeKey", "projectId");

-- CreateIndex
CREATE INDEX "Nominations_awardType_awardedAt_idx" ON "Nominations"("awardType", "awardedAt");

-- CreateIndex
CREATE INDEX "Nominations_projectId_idx" ON "Nominations"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "GitBadge_publicToken_key" ON "GitBadge"("publicToken");

-- CreateIndex
CREATE INDEX "GitBadge_projectId_idx" ON "GitBadge"("projectId");

-- CreateIndex
CREATE INDEX "GitBadge_ownerUserId_idx" ON "GitBadge"("ownerUserId");

-- CreateIndex
CREATE INDEX "GitBadge_status_idx" ON "GitBadge"("status");

-- CreateIndex
CREATE INDEX "BadgeAuditLog_badgeId_createdAt_idx" ON "BadgeAuditLog"("badgeId", "createdAt");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_academicTermId_fkey" FOREIGN KEY ("academicTermId") REFERENCES "AcademicTerm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectMember" ADD CONSTRAINT "ProjectMember_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectMember" ADD CONSTRAINT "ProjectMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectMedia" ADD CONSTRAINT "ProjectMedia_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectLineage" ADD CONSTRAINT "ProjectLineage_sourceProjectId_fkey" FOREIGN KEY ("sourceProjectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectLineage" ADD CONSTRAINT "ProjectLineage_targetProjectId_fkey" FOREIGN KEY ("targetProjectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Taxonomy" ADD CONSTRAINT "Taxonomy_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Taxonomy"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectTaxonomy" ADD CONSTRAINT "ProjectTaxonomy_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectTaxonomy" ADD CONSTRAINT "ProjectTaxonomy_taxonomyId_fkey" FOREIGN KEY ("taxonomyId") REFERENCES "Taxonomy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TechPeriodMetric" ADD CONSTRAINT "TechPeriodMetric_academicTermId_fkey" FOREIGN KEY ("academicTermId") REFERENCES "AcademicTerm"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TechPeriodMetric" ADD CONSTRAINT "TechPeriodMetric_taxonomyId_fkey" FOREIGN KEY ("taxonomyId") REFERENCES "Taxonomy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoteBatch" ADD CONSTRAINT "VoteBatch_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoteBatch" ADD CONSTRAINT "VoteBatch_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RankingSnapshot" ADD CONSTRAINT "RankingSnapshot_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nominations" ADD CONSTRAINT "Nominations_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nominations" ADD CONSTRAINT "Nominations_curatedByUserId_fkey" FOREIGN KEY ("curatedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GitBadge" ADD CONSTRAINT "GitBadge_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GitBadge" ADD CONSTRAINT "GitBadge_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BadgeAuditLog" ADD CONSTRAINT "BadgeAuditLog_badgeId_fkey" FOREIGN KEY ("badgeId") REFERENCES "GitBadge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BadgeAuditLog" ADD CONSTRAINT "BadgeAuditLog_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
