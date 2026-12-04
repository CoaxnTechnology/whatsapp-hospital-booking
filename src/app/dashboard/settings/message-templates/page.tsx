import Link from "next/link";
import { ArrowLeft, MessageSquareText } from "lucide-react";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listMessageTemplates } from "@/lib/services/message-template.service";
import { TemplateEditorCard } from "./template-editor-card";

export default async function MessageTemplatesPage() {
  const admin = await requireHospitalAdmin();
  const templates = await listMessageTemplates(admin.hospitalId);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/settings"
          className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Hospital Settings
        </Link>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <MessageSquareText className="size-5 text-primary" />
          WhatsApp Message Wording
        </h1>
        <p className="text-sm text-muted-foreground">
          Customize how the bot replies to patients on WhatsApp. Leave a message as-is to keep the default wording.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {templates.map((t) => (
          <TemplateEditorCard
            key={t.key}
            templateKey={t.key}
            label={t.label}
            body={t.body}
            variables={t.variables}
            isCustomized={t.isCustomized}
          />
        ))}
      </div>
    </div>
  );
}
