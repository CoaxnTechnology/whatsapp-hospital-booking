"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createHospitalAction, type ActionState } from "@/app/super-admin/actions";

export default function NewHospitalPage() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createHospitalAction, undefined);

  useEffect(() => {
    if (state?.success) router.push("/super-admin/hospitals");
  }, [state, router]);

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Add Hospital</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hospital details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <Field label="Hospital name" name="name" required />
            <Field label="Address" name="address" />
            <Field label="Contact person" name="contactPerson" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Email" name="email" type="email" />
              <Field label="Phone" name="phone" />
            </div>
            <Field label="Timezone" name="timezone" defaultValue="Asia/Kolkata" required />

            <div className="border-t pt-4">
              <p className="mb-3 text-sm font-medium">First Hospital Admin account</p>
              <div className="space-y-4">
                <Field label="Admin name" name="adminName" required />
                <Field label="Admin email" name="adminEmail" type="email" required />
                <Field label="Admin password" name="adminPassword" type="password" required />
              </div>
            </div>

            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Create hospital"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} defaultValue={defaultValue} />
    </div>
  );
}
