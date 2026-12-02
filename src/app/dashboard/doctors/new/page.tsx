"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createDoctorAction, type ActionState } from "@/app/dashboard/doctors/actions";

export default function NewDoctorPage() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createDoctorAction, undefined);

  useEffect(() => {
    if (state?.success) router.push("/dashboard/doctors");
  }, [state, router]);

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Add Doctor</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Doctor details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required />
              <FieldError messages={state?.fieldErrors?.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="specialization">Specialization</Label>
              <Input id="specialization" name="specialization" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qualification">Qualification (optional)</Label>
              <Input id="qualification" name="qualification" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="consultationDuration">Consultation duration (min)</Label>
                <Input id="consultationDuration" name="consultationDuration" type="number" defaultValue={15} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fee">Fee (optional)</Label>
                <Input id="fee" name="fee" type="number" step="0.01" />
              </div>
            </div>
            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Add doctor"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">
        You can set up this doctor&apos;s weekly schedule after creating them.
      </p>
    </div>
  );
}
