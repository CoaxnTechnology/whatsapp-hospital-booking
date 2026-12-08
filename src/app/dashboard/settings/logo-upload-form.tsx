"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HospitalLogo } from "@/components/dashboard/hospital-logo";
import { uploadHospitalLogoAction, removeHospitalLogoAction, type ActionState } from "./actions";

export function LogoUploadForm({ logoUrl }: { logoUrl: string | null }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(uploadHospitalLogoAction, undefined);
  const [removePending, startRemoveTransition] = useTransition();
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function onFileChange(file: File | undefined) {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  useEffect(() => {
    if (state?.success) {
      if (preview) URL.revokeObjectURL(preview);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing the local preview once the server confirms the upload
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <HospitalLogo logoUrl={preview ?? logoUrl} size={64} />
        <div>
          <p className="text-sm font-medium">Hospital logo</p>
          <p className="text-xs text-muted-foreground">JPG, PNG, or WEBP · up to 2MB. Shown in your dashboard sidebar.</p>
        </div>
      </div>

      <form action={formAction} className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          name="logo"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => onFileChange(e.target.files?.[0])}
          className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/15"
        />
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {pending ? "Uploading…" : "Upload"}
        </Button>
        {logoUrl && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={removePending}
            onClick={() =>
              startRemoveTransition(async () => {
                await removeHospitalLogoAction();
                toast.success("Logo removed");
              })
            }
          >
            <Trash2 className="size-4" />
            Remove
          </Button>
        )}
      </form>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.success && (
        <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4" />
          Logo updated.
        </p>
      )}
    </div>
  );
}
