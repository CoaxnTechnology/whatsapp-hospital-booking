"use client";

import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { objectToFormData } from "@/lib/utils";
import {
  upsertCustomMenuItemSchema,
  type UpsertCustomMenuItemInput,
} from "@/lib/validation/custom-menu-item.schema";
import { createCustomMenuItemAction, type ActionState } from "./actions";

export function AddCustomMenuItemForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createCustomMenuItemAction, undefined);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpsertCustomMenuItemInput>({
    resolver: zodResolver(upsertCustomMenuItemSchema),
    mode: "onTouched",
    defaultValues: { title: "", replyMessage: "" },
  });

  useEffect(() => {
    if (state?.success) {
      toast.success("Menu item added");
      reset({ title: "", replyMessage: "" });
    }
  }, [state, reset]);

  function onValid(data: UpsertCustomMenuItemInput) {
    formAction(objectToFormData(data));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add a menu item</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onValid)} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="new-title">Button title</Label>
            <Input
              id="new-title"
              placeholder="e.g. Our Services"
              aria-invalid={!!errors.title}
              {...register("title")}
            />
            <FieldError message={errors.title?.message ?? state?.fieldErrors?.title?.[0]} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-reply">Reply message</Label>
            <Textarea
              id="new-reply"
              rows={3}
              placeholder="What the bot sends back when a patient taps this button"
              aria-invalid={!!errors.replyMessage}
              {...register("replyMessage")}
            />
            <FieldError message={errors.replyMessage?.message ?? state?.fieldErrors?.replyMessage?.[0]} />
          </div>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            {pending ? "Adding…" : "Add menu item"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
