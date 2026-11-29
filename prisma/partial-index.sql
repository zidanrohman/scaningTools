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
