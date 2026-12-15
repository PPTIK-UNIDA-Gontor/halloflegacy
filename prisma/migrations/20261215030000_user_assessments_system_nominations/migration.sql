-- CreateEnum
CREATE TYPE "NominationSource" AS ENUM ('USER_ASSESSMENT', 'USER_VOTE', 'LEGACY_CURATED');

-- AlterTable: nominasi lama menjadi LEGACY_CURATED (tidak lagi ditampilkan publik),
-- nominasi baru hanya dibuat sistem dari penilaian/vote pengguna.
ALTER TABLE "Nominations"
ADD COLUMN "source" "NominationSource" NOT NULL DEFAULT 'LEGACY_CURATED',
ADD COLUMN "assessmentScore" DOUBLE PRECISION,
ADD COLUMN "assessorCount" INTEGER,
ADD COLUMN "validatedVotes" INTEGER;

CREATE INDEX "Nominations_source_idx" ON "Nominations"("source");

-- CreateTable
CREATE TABLE "ProjectAssessment" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "architectureScore" INTEGER NOT NULL,
    "uiUxScore" INTEGER NOT NULL,
    "impactScore" INTEGER NOT NULL,
    "productionReadyScore" INTEGER NOT NULL,
    "innovationScore" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectAssessment_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProjectAssessment_architectureScore_range" CHECK ("architectureScore" BETWEEN 1 AND 5),
    CONSTRAINT "ProjectAssessment_uiUxScore_range" CHECK ("uiUxScore" BETWEEN 1 AND 5),
    CONSTRAINT "ProjectAssessment_impactScore_range" CHECK ("impactScore" BETWEEN 1 AND 5),
    CONSTRAINT "ProjectAssessment_productionReadyScore_range" CHECK ("productionReadyScore" BETWEEN 1 AND 5),
    CONSTRAINT "ProjectAssessment_innovationScore_range" CHECK ("innovationScore" BETWEEN 1 AND 5)
);

-- CreateIndex
CREATE UNIQUE INDEX "ProjectAssessment_projectId_userId_key" ON "ProjectAssessment"("projectId", "userId");

CREATE INDEX "ProjectAssessment_projectId_idx" ON "ProjectAssessment"("projectId");

-- AddForeignKey
ALTER TABLE "ProjectAssessment" ADD CONSTRAINT "ProjectAssessment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectAssessment" ADD CONSTRAINT "ProjectAssessment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
