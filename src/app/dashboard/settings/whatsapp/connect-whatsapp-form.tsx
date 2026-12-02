"use client";

import { useActionState, useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, Hash, Loader2, Phone, PlugZap, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { connectWhatsappAction, disconnectWhatsappAction, type ActionState } from "../actions";
import type { WhatsappAccount } from "@/generated/prisma/client";

export function ConnectWhatsappForm({ account }: { account: WhatsappAccount | null }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(connectWhatsappAction, undefined);
  const [disconnectPending, startDisconnect] = useTransition();

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-4">
        <FormField
          label="WhatsApp Business Account ID"
          icon={<Hash className="size-4" />}
          name="wabaId"
          defaultValue={account?.wabaId ?? ""}
          required
        />
        <FormField
          label="Phone Number ID"
          icon={<Smartphone className="size-4" />}
          name="phoneNumberId"
          defaultValue={account?.phoneNumberId ?? ""}
          required
        />
        <FormField
          label="Business ID"
          icon={<Hash className="size-4" />}
          name="businessId"
          defaultValue={account?.businessId ?? ""}
          required
        />
        <FormField
          label="Phone number"
          icon={<Phone className="size-4" />}
          name="phoneNumber"
          defaultValue={account?.phoneNumber ?? ""}
          required
        />
        <PasswordField
          label="Access token"
          name="accessToken"
          placeholder={account ? "Leave as-is or paste a new token" : ""}
          required
        />
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        {state?.success && (
          <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-4" />
            Connected.
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : <PlugZap className="size-4" />}
            {pending ? "Saving…" : account ? "Update connection" : "Connect"}
          </Button>
          {account && (
            <Button
              type="button"
              variant="outline"
              disabled={disconnectPending}
              onClick={() =>
                startDisconnect(async () => {
                  await disconnectWhatsappAction();
                  toast.success("Disconnected");
                })
              }
            >
              Disconnect
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
