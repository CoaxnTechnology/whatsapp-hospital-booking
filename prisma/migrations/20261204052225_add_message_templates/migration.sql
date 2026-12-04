-- CreateEnum
CREATE TYPE "MessageTemplateKey" AS ENUM ('WELCOME', 'BOOKING_CONFIRMED', 'RESCHEDULED', 'CANCELLED', 'CONTACT_RECEPTION', 'NO_UPCOMING_APPOINTMENTS');

-- CreateTable
CREATE TABLE "message_templates" (
    "id" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "key" "MessageTemplateKey" NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "message_templates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "message_templates_hospitalId_idx" ON "message_templates"("hospitalId");

-- CreateIndex
CREATE UNIQUE INDEX "message_templates_hospitalId_key_key" ON "message_templates"("hospitalId", "key");

-- AddForeignKey
ALTER TABLE "message_templates" ADD CONSTRAINT "message_templates_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "hospitals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Row-Level Security: same tenant_isolation policy shape as every other
-- tenant-scoped table (see the init migration) — this table carries
-- hospitalId like the rest, so it gets the identical policy by hand here
-- rather than re-running the init migration's loop.
-- ---------------------------------------------------------------------------
ALTER TABLE "message_templates" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "message_templates" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "message_templates" USING (
  "hospitalId" = NULLIF(current_setting('app.hospital_id', true), '')
  OR current_setting('app.bypass_rls', true) = 'on'
) WITH CHECK (
  "hospitalId" = NULLIF(current_setting('app.hospital_id', true), '')
  OR current_setting('app.bypass_rls', true) = 'on'
);

-- The init migration granted app_runtime privileges on all tables that
-- existed at the time plus a default-privileges rule for future tables
-- created by the same role; granting explicitly here too is cheap and
-- avoids relying solely on that default-privileges inheritance.
GRANT SELECT, INSERT, UPDATE, DELETE ON "message_templates" TO app_runtime;
