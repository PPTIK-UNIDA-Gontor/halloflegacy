-- Migrate single supervisor FK to many-to-many supervisor relation
-- Each project can now have more than one dosen pembimbing.

-- CreateJoinTable: ProjectSupervisor
CREATE TABLE "ProjectSupervisor" (
    "projectId" TEXT NOT NULL,
    "supervisorId" TEXT NOT NULL,

    CONSTRAINT "ProjectSupervisor_pkey" PRIMARY KEY ("projectId","supervisorId")
);

-- AddForeignKey
ALTER TABLE "ProjectSupervisor" ADD CONSTRAINT "ProjectSupervisor_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectSupervisor" ADD CONSTRAINT "ProjectSupervisor_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Supervisor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX "ProjectSupervisor_supervisorId_idx" ON "ProjectSupervisor"("supervisorId");

-- Backfill existing single supervisor assignments into the join table
INSERT INTO "ProjectSupervisor" ("projectId", "supervisorId")
SELECT "id", "supervisorId" FROM "Project" WHERE "supervisorId" IS NOT NULL;

-- DropIndex
DROP INDEX "Project_supervisorId_idx";

-- AlterTable
ALTER TABLE "Project" DROP COLUMN "supervisorId",
DROP COLUMN "supervisorName";
