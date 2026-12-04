-- CreateTable
CREATE TABLE "custom_menu_items" (
    "id" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "replyMessage" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "custom_menu_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "custom_menu_items_hospitalId_idx" ON "custom_menu_items"("hospitalId");

-- AddForeignKey
ALTER TABLE "custom_menu_items" ADD CONSTRAINT "custom_menu_items_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "hospitals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Row-Level Security: same tenant_isolation policy shape as every other
-- tenant-scoped table (see the init migration and message_templates).
-- ---------------------------------------------------------------------------
ALTER TABLE "custom_menu_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "custom_menu_items" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "custom_menu_items" USING (
  "hospitalId" = NULLIF(current_setting('app.hospital_id', true), '')
  OR current_setting('app.bypass_rls', true) = 'on'
) WITH CHECK (
  "hospitalId" = NULLIF(current_setting('app.hospital_id', true), '')
  OR current_setting('app.bypass_rls', true) = 'on'
);

GRANT SELECT, INSERT, UPDATE, DELETE ON "custom_menu_items" TO app_runtime;
