"use client";

import { useActionState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToneBadge } from "@/components/dashboard/tone-badge";
import { objectToFormData } from "@/lib/utils";
import { upsertMessageTemplateSchema, type UpsertMessageTemplateInput } from "@/lib/validation/message-template.schema";
import { saveMessageTemplateAction, resetMessageTemplateAction, type ActionState } from "./actions";
import type { MessageTemplateKey } from "@/generated/prisma/enums";

export function TemplateEditorCard({
  templateKey,
  label,
  body,
  variables,
  isCustomized,
}: {
  templateKey: MessageTemplateKey;
  label: string;
  body: string;
  variables: string[];
  isCustomized: boolean;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveMessageTemplateAction, undefined);
  const [resetPending, startReset] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpsertMessageTemplateInput>({
    resolver: zodResolver(upsertMessageTemplateSchema),
    mode: "onTouched",
    defaultValues: { key: templateKey, body },
  });

  function onValid(data: UpsertMessageTemplateInput) {
    formAction(objectToFormData(data));
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">{label}</CardTitle>
          {isCustomized && <ToneBadge tone="blue">Customized</ToneBadge>}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onValid)} className="space-y-2">
          <input type="hidden" value={templateKey} {...register("key")} />
          <Label htmlFor={`template-${templateKey}`} className="sr-only">
            {label}
          </Label>
          <Textarea
            id={`template-${templateKey}`}
            rows={4}
            aria-invalid={!!errors.body}
            {...register("body")}
          />
          <FieldError message={errors.body?.message ?? state?.fieldErrors?.body?.[0]} />
          {variables.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Available: {variables.map((v) => `{{${v}}}`).join(", ")}
            </p>
          )}
          {state?.error && !errors.body && <p className="text-sm text-destructive">{state.error}</p>}
          <div className="flex items-center gap-2 pt-1">
            <Button type="submit" size="sm" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              {pending ? "Saving…" : "Save"}
            </Button>
            {isCustomized && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={resetPending}
                onClick={() =>
                  startReset(async () => {
                    await resetMessageTemplateAction(templateKey);
                    toast.success("Reset to default");
                  })
                }
              >
                {resetPending ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
                Reset to default
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
