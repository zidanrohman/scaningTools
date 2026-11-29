-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'STAFF');

-- CreateEnum
CREATE TYPE "ToolCondition" AS ENUM ('GOOD', 'DAMAGED', 'MAINTENANCE', 'AWAITING_REPLACEMENT', 'RETIRED');

-- CreateEnum
CREATE TYPE "ToolStatus" AS ENUM ('AVAILABLE', 'BORROWED');

-- CreateEnum
CREATE TYPE "ConditionChangeSource" AS ENUM ('ADMIN_EDIT', 'STATION_REPORT', 'REPLACEMENT', 'SYSTEM');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Employee" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tool" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "brand" TEXT,
    "model" TEXT,
    "location" TEXT NOT NULL,
    "condition" "ToolCondition" NOT NULL DEFAULT 'GOOD',
    "status" "ToolStatus" NOT NULL DEFAULT 'AVAILABLE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "replacedById" TEXT,

    CONSTRAINT "Tool_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ToolLoan" (
    "id" TEXT NOT NULL,
    "toolId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "processedById" TEXT NOT NULL,
    "borrowedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "returnedAt" TIMESTAMP(3),
    "returnedByEmployeeId" TEXT,
    "returnedProcessedById" TEXT,
    "returnedByOther" BOOLEAN NOT NULL DEFAULT false,
    "conditionOnReturn" "ToolCondition",

    CONSTRAINT "ToolLoan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ToolConditionLog" (
    "id" TEXT NOT NULL,
    "toolId" TEXT NOT NULL,
    "fromCondition" "ToolCondition",
    "toCondition" "ToolCondition" NOT NULL,
    "note" TEXT,
    "source" "ConditionChangeSource" NOT NULL,
    "changedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ToolConditionLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LoginAttempt" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoginAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Employee_code_key" ON "Employee"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Tool_code_key" ON "Tool"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Tool_replacedById_key" ON "Tool"("replacedById");

-- CreateIndex
CREATE INDEX "Tool_condition_idx" ON "Tool"("condition");

-- CreateIndex
CREATE INDEX "Tool_status_idx" ON "Tool"("status");

-- CreateIndex
CREATE INDEX "ToolLoan_toolId_idx" ON "ToolLoan"("toolId");

-- CreateIndex
CREATE INDEX "ToolLoan_employeeId_idx" ON "ToolLoan"("employeeId");

-- CreateIndex
CREATE INDEX "ToolLoan_returnedByEmployeeId_idx" ON "ToolLoan"("returnedByEmployeeId");

-- CreateIndex
CREATE INDEX "ToolLoan_borrowedAt_idx" ON "ToolLoan"("borrowedAt");

-- CreateIndex
CREATE INDEX "ToolLoan_returnedAt_idx" ON "ToolLoan"("returnedAt");

-- CreateIndex
CREATE INDEX "ToolConditionLog_toolId_createdAt_idx" ON "ToolConditionLog"("toolId", "createdAt");

-- CreateIndex
CREATE INDEX "LoginAttempt_key_createdAt_idx" ON "LoginAttempt"("key", "createdAt");

-- AddForeignKey
ALTER TABLE "Tool" ADD CONSTRAINT "Tool_replacedById_fkey" FOREIGN KEY ("replacedById") REFERENCES "Tool"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ToolLoan" ADD CONSTRAINT "ToolLoan_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "Tool"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ToolLoan" ADD CONSTRAINT "ToolLoan_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ToolLoan" ADD CONSTRAINT "ToolLoan_processedById_fkey" FOREIGN KEY ("processedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ToolLoan" ADD CONSTRAINT "ToolLoan_returnedByEmployeeId_fkey" FOREIGN KEY ("returnedByEmployeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ToolLoan" ADD CONSTRAINT "ToolLoan_returnedProcessedById_fkey" FOREIGN KEY ("returnedProcessedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ToolConditionLog" ADD CONSTRAINT "ToolConditionLog_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "Tool"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ToolConditionLog" ADD CONSTRAINT "ToolConditionLog_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Tempelkan di akhir file migration.sql hasil `prisma migrate dev --create-only`

-- 1 tool hanya boleh punya 1 loan aktif (anti double-pinjam)
CREATE UNIQUE INDEX "ToolLoan_one_active_per_tool"
  ON "ToolLoan" ("toolId")
  WHERE "returnedAt" IS NULL;

-- Pengembali wajib tercatat saat loan ditutup
ALTER TABLE "ToolLoan"
  ADD CONSTRAINT "ToolLoan_returner_required"
  CHECK (
    "returnedAt" IS NULL
    OR ("returnedByEmployeeId" IS NOT NULL AND "returnedProcessedById" IS NOT NULL)
  );
