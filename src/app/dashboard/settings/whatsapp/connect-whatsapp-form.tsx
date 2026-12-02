"use client";

import { useActionState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { connectWhatsappAction, disconnectWhatsappAction, type ActionState } from "../actions";
import type { WhatsappAccount } from "@/generated/prisma/client";

export function ConnectWhatsappForm({ account }: { account: WhatsappAccount | null }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(connectWhatsappAction, undefined);
  const [disconnectPending, startDisconnect] = useTransition();

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="wabaId">WhatsApp Business Account ID</Label>
          <Input id="wabaId" name="wabaId" defaultValue={account?.wabaId ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phoneNumberId">Phone Number ID</Label>
          <Input id="phoneNumberId" name="phoneNumberId" defaultValue={account?.phoneNumberId ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="businessId">Business ID</Label>
          <Input id="businessId" name="businessId" defaultValue={account?.businessId ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phoneNumber">Phone number</Label>
          <Input id="phoneNumber" name="phoneNumber" defaultValue={account?.phoneNumber ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="accessToken">Access token</Label>
          <Input id="accessToken" name="accessToken" type="password" placeholder={account ? "Leave as-is or paste a new token" : ""} required />
        </div>
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        {state?.success && <p className="text-sm text-emerald-600">Connected.</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={pending}>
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
