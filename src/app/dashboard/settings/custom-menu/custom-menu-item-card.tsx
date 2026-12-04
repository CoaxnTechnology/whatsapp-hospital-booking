"use client";

import { useActionState, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { objectToFormData } from "@/lib/utils";
import {
  upsertCustomMenuItemSchema,
  type UpsertCustomMenuItemInput,
} from "@/lib/validation/custom-menu-item.schema";
import { updateCustomMenuItemAction, deleteCustomMenuItemAction, type ActionState } from "./actions";

export function CustomMenuItemCard({
  id,
  title,
  replyMessage,
}: {
  id: string;
  title: string;
  replyMessage: string;
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, startDelete] = useTransition();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    updateCustomMenuItemAction.bind(null, id),
    undefined,
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpsertCustomMenuItemInput>({
    resolver: zodResolver(upsertCustomMenuItemSchema),
    mode: "onTouched",
    defaultValues: { title, replyMessage },
  });

  function onValid(data: UpsertCustomMenuItemInput) {
    formAction(objectToFormData(data));
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">{title}</CardTitle>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setDeleteOpen(true)}
                    aria-label="Delete"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                }
              />
              <TooltipContent>Delete</TooltipContent>
            </Tooltip>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onValid)} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor={`title-${id}`}>Button title</Label>
              <Input id={`title-${id}`} aria-invalid={!!errors.title} {...register("title")} />
              <FieldError message={errors.title?.message ?? state?.fieldErrors?.title?.[0]} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`reply-${id}`}>Reply message</Label>
              <Textarea id={`reply-${id}`} rows={3} aria-invalid={!!errors.replyMessage} {...register("replyMessage")} />
              <FieldError message={errors.replyMessage?.message ?? state?.fieldErrors?.replyMessage?.[0]} />
            </div>
            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <Button type="submit" size="sm" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              {pending ? "Saving…" : "Save"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{title}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              Patients will no longer see this option in the WhatsApp menu. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              disabled={deletePending}
              onClick={() =>
                startDelete(async () => {
                  await deleteCustomMenuItemAction(id);
                  toast.success("Menu item deleted");
                  setDeleteOpen(false);
                })
              }
            >
              {deletePending && <Loader2 className="size-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
