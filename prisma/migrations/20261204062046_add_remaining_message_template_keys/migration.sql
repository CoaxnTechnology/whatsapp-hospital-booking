-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "MessageTemplateKey" ADD VALUE 'SELECT_DOCTOR_PROMPT';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'SELECT_DATE_PROMPT';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'SELECT_SLOT_PROMPT';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'ASK_PATIENT_NAME';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'ASK_PATIENT_AGE';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'ASK_PATIENT_GENDER';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'CONFIRM_BOOKING_PROMPT';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'SELECT_APPOINTMENT_PROMPT';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'CANCEL_CONFIRM_PROMPT';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'INVALID_INPUT';
ALTER TYPE "MessageTemplateKey" ADD VALUE 'NO_SLOTS';
