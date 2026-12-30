-- AlterTable
ALTER TABLE `Nominations` MODIFY `notes` TEXT NULL;

-- AlterTable
ALTER TABLE `Project` MODIFY `description` TEXT NOT NULL,
    MODIFY `reviewNote` TEXT NULL,
    MODIFY `repoUrl` TEXT NULL,
    MODIFY `accessReason` TEXT NULL,
    MODIFY `liveDemoUrl` TEXT NULL,
    MODIFY `videoDemoUrl` TEXT NULL,
    MODIFY `architectureDiagramUrl` TEXT NULL,
    MODIFY `erdDiagramUrl` TEXT NULL;

-- AlterTable
ALTER TABLE `ProjectAchievement` MODIFY `description` TEXT NULL,
    MODIFY `evidenceUrl` TEXT NOT NULL,
    MODIFY `lecturerVerificationNote` TEXT NULL;

-- AlterTable
ALTER TABLE `ProjectActivity` MODIFY `note` TEXT NULL;

-- AlterTable
ALTER TABLE `ProjectAssessment` MODIFY `comment` TEXT NULL;

-- AlterTable
ALTER TABLE `ProjectLineage` MODIFY `notes` TEXT NULL;

-- AlterTable
ALTER TABLE `ProjectMedia` MODIFY `url` TEXT NOT NULL,
    MODIFY `caption` TEXT NULL;

-- AlterTable
ALTER TABLE `PublishedProjectRevision` MODIFY `lecturerNote` TEXT NULL;

-- AlterTable
ALTER TABLE `User` MODIFY `linkedinUrl` TEXT NULL,
    MODIFY `avatarUrl` TEXT NULL,
    MODIFY `bio` TEXT NULL;

-- AlterTable
ALTER TABLE `VoteBatch` MODIFY `flagReason` TEXT NULL;
