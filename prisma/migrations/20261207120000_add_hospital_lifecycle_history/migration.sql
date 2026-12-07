-- CreateEnum
CREATE TYPE "HospitalLifecycleEventType" AS ENUM (
  'SUBSCRIPTION_PAYMENT_RECORDED',
  'SUBSCRIPTION_EXPIRED',
  'ACCOUNT_STATUS_CHANGED'
);

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'UPI', 'BANK_TRANSFER', 'CARD', 'OTHER');

-- CreateTable
CREATE TABLE "hospital_lifecycle_events" (
    "id" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "type" "HospitalLifecycleEventType" NOT NULL,
    "previousAccountStatus" "HospitalStatus",
    "accountStatus" "HospitalStatus",
    "previousSubscriptionStatus" "SubscriptionStatus",
    "subscriptionStatus" "SubscriptionStatus",
    "reason" TEXT,
    "amount" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "paymentMethod" "PaymentMethod",
    "paymentReference" TEXT,
    "periodStartedAt" TIMESTAMP(3),
    "periodEndsAt" TIMESTAMP(3),
    "actorUserId" TEXT,
    "actorName" TEXT NOT NULL,
    "actorEmail" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hospital_lifecycle_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "hospital_lifecycle_events_hospitalId_createdAt_idx"
ON "hospital_lifecycle_events"("hospitalId", "createdAt");

-- AddForeignKey
ALTER TABLE "hospital_lifecycle_events"
ADD CONSTRAINT "hospital_lifecycle_events_hospitalId_fkey"
FOREIGN KEY ("hospitalId") REFERENCES "hospitals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hospital_lifecycle_events"
ADD CONSTRAINT "hospital_lifecycle_events_actorUserId_fkey"
FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Lifecycle history is managed only through Super Admin server actions.
-- It still uses tenant RLS so an accidental hospital-scoped query cannot read
-- another hospital's records.
ALTER TABLE "hospital_lifecycle_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "hospital_lifecycle_events" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "hospital_lifecycle_events" USING (
  "hospitalId" = NULLIF(current_setting('app.hospital_id', true), '')
  OR current_setting('app.bypass_rls', true) = 'on'
) WITH CHECK (
  "hospitalId" = NULLIF(current_setting('app.hospital_id', true), '')
  OR current_setting('app.bypass_rls', true) = 'on'
);

GRANT SELECT, INSERT, UPDATE, DELETE ON "hospital_lifecycle_events" TO app_runtime;
