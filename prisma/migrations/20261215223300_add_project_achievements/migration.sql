-- AlterEnum
ALTER TYPE "ProjectActivityType" ADD VALUE 'ACHIEVEMENT_SUBMITTED';
ALTER TYPE "ProjectActivityType" ADD VALUE 'ACHIEVEMENT_UPDATED';
ALTER TYPE "ProjectActivityType" ADD VALUE 'ACHIEVEMENT_VERIFIED';
ALTER TYPE "ProjectActivityType" ADD VALUE 'ACHIEVEMENT_REVISION_REQUESTED';
ALTER TYPE "ProjectActivityType" ADD VALUE 'ACHIEVEMENT_REJECTED';
ALTER TYPE "ProjectActivityType" ADD VALUE 'ACHIEVEMENT_REMOVED';

-- CreateEnum
CREATE TYPE "ProjectAchievementLevel" AS ENUM ('INTERNATIONAL', 'NATIONAL', 'REGIONAL', 'UNIVERSITY', 'FACULTY', 'STUDY_PROGRAM');

-- CreateEnum
CREATE TYPE "ProjectAchievementCategory" AS ENUM ('COMPETITION', 'EXHIBITION_SHOWCASE', 'RESEARCH_PUBLICATION', 'GRANT_FUNDING', 'CERTIFICATION', 'INDUSTRY_RECOGNITION');

-- CreateEnum
CREATE TYPE "ProjectAchievementVerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REVISION_REQUESTED', 'REJECTED');

-- CreateTable
CREATE TABLE "ProjectAchievement" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "organizer" TEXT NOT NULL,
    "level" "ProjectAchievementLevel" NOT NULL,
    "category" "ProjectAchievementCategory" NOT NULL,
    "placementLabel" TEXT NOT NULL,
    "placementRank" INTEGER,
    "awardedAt" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "evidenceUrl" TEXT NOT NULL,
    "verificationStatus" "ProjectAchievementVerificationStatus" NOT NULL DEFAULT 'PENDING',
    "lecturerVerificationNote" TEXT,
    "submittedByUserId" TEXT NOT NULL,
    "lecturerReviewedByUserId" TEXT,
    "lecturerReviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectAchievement_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProjectAchievement_placementRank_range" CHECK ("placementRank" IS NULL OR "placementRank" >= 1)
);

-- CreateIndex
CREATE INDEX "ProjectAchievement_projectId_verificationStatus_awardedAt_idx" ON "ProjectAchievement"("projectId", "verificationStatus", "awardedAt" DESC);

CREATE INDEX "ProjectAchievement_verificationStatus_createdAt_idx" ON "ProjectAchievement"("verificationStatus", "createdAt");

CREATE INDEX "ProjectAchievement_submittedByUserId_idx" ON "ProjectAchievement"("submittedByUserId");

-- AddForeignKey
ALTER TABLE "ProjectAchievement" ADD CONSTRAINT "ProjectAchievement_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectAchievement" ADD CONSTRAINT "ProjectAchievement_submittedByUserId_fkey" FOREIGN KEY ("submittedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectAchievement" ADD CONSTRAINT "ProjectAchievement_lecturerReviewedByUserId_fkey" FOREIGN KEY ("lecturerReviewedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
