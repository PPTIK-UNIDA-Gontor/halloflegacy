-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "supervisorId" TEXT;

-- CreateTable
CREATE TABLE "Supervisor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nidn" TEXT,
    "email" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Supervisor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Supervisor_name_key" ON "Supervisor"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Supervisor_nidn_key" ON "Supervisor"("nidn");

-- CreateIndex
CREATE UNIQUE INDEX "Supervisor_email_key" ON "Supervisor"("email");

-- CreateIndex
CREATE INDEX "Supervisor_isActive_name_idx" ON "Supervisor"("isActive", "name");

-- CreateIndex
CREATE INDEX "Project_supervisorId_idx" ON "Project"("supervisorId");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Supervisor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill: jadikan nama dosen pembimbing yang sudah terinput manual sebagai data supervisor
INSERT INTO "Supervisor" ("id", "name", "nidn", "email", "isActive", "createdAt", "updatedAt")
SELECT
    gen_random_uuid()::text,
    trimmed.name,
    NULL,
    NULL,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM (
    SELECT DISTINCT ON (lower(btrim("supervisorName"))) btrim("supervisorName") AS name
    FROM "Project"
    WHERE "supervisorName" IS NOT NULL AND btrim("supervisorName") <> ''
    ORDER BY lower(btrim("supervisorName")), "supervisorName"
) AS trimmed;

UPDATE "Project" AS project
SET "supervisorId" = supervisor.id, "supervisorName" = supervisor.name
FROM "Supervisor" AS supervisor
WHERE project."supervisorName" IS NOT NULL
  AND project."supervisorId" IS NULL
  AND lower(btrim(project."supervisorName")) = lower(supervisor.name);
