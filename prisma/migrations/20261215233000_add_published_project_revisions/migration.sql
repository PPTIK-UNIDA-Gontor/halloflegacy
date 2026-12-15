-- AlterEnum
ALTER TYPE "ProjectActivityType" ADD VALUE 'PUBLISHED_REVISION_SUBMITTED';
ALTER TYPE "ProjectActivityType" ADD VALUE 'PUBLISHED_REVISION_APPLIED';
ALTER TYPE "ProjectActivityType" ADD VALUE 'PUBLISHED_REVISION_CHANGES_REQUESTED';
ALTER TYPE "ProjectActivityType" ADD VALUE 'PUBLISHED_REVISION_REJECTED';

-- CreateEnum
CREATE TYPE "PublishedProjectRevisionStatus" AS ENUM ('PENDING_REVIEW', 'REVISION_REQUESTED', 'APPLIED', 'REJECTED');

-- CreateTable
CREATE TABLE "PublishedProjectRevision" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "activeProjectId" TEXT,
    "submittedByUserId" TEXT NOT NULL,
    "status" "PublishedProjectRevisionStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "snapshotJson" JSONB NOT NULL,
    "diffJson" JSONB NOT NULL,
    "changedFields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "baseUpdatedAt" TIMESTAMP(3) NOT NULL,
    "lecturerNote" TEXT,
    "lecturerReviewedByUserId" TEXT,
    "lecturerReviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PublishedProjectRevision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PublishedProjectRevision_activeProjectId_key" ON "PublishedProjectRevision"("activeProjectId");

CREATE INDEX "PublishedProjectRevision_projectId_createdAt_idx" ON "PublishedProjectRevision"("projectId", "createdAt" DESC);

CREATE INDEX "PublishedProjectRevision_status_createdAt_idx" ON "PublishedProjectRevision"("status", "createdAt");

CREATE INDEX "PublishedProjectRevision_submittedByUserId_idx" ON "PublishedProjectRevision"("submittedByUserId");

-- AddForeignKey
ALTER TABLE "PublishedProjectRevision" ADD CONSTRAINT "PublishedProjectRevision_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PublishedProjectRevision" ADD CONSTRAINT "PublishedProjectRevision_submittedByUserId_fkey" FOREIGN KEY ("submittedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PublishedProjectRevision" ADD CONSTRAINT "PublishedProjectRevision_lecturerReviewedByUserId_fkey" FOREIGN KEY ("lecturerReviewedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
