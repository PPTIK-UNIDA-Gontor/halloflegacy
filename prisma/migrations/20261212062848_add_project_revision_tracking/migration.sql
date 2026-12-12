-- AlterEnum
ALTER TYPE "PublicationStatus" ADD VALUE 'REVISION_REQUESTED';

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "reviewNote" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3);
