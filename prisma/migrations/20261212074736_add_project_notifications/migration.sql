-- CreateTable
CREATE TABLE "ProjectNotification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectActivityId" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectNotification_userId_readAt_createdAt_idx" ON "ProjectNotification"("userId", "readAt", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectNotification_userId_projectActivityId_key" ON "ProjectNotification"("userId", "projectActivityId");

-- AddForeignKey
ALTER TABLE "ProjectNotification" ADD CONSTRAINT "ProjectNotification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectNotification" ADD CONSTRAINT "ProjectNotification_projectActivityId_fkey" FOREIGN KEY ("projectActivityId") REFERENCES "ProjectActivity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
