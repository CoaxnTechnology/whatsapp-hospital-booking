"use client";

import { useActionState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, Hash, Loader2, Phone, PlugZap, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { connectWhatsappAction, disconnectWhatsappAction, type ActionState } from "../actions";
import { connectWhatsappSchema, type ConnectWhatsappInput } from "@/lib/validation/whatsapp.schema";
import { objectToFormData } from "@/lib/utils";
import type { WhatsappAccount } from "@/generated/prisma/client";

export function ConnectWhatsappForm({ account }: { account: WhatsappAccount | null }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(connectWhatsappAction, undefined);
  const [disconnectPending, startDisconnect] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ConnectWhatsappInput>({
    resolver: zodResolver(connectWhatsappSchema),
    mode: "onTouched",
    defaultValues: {
      wabaId: account?.wabaId ?? "",
      phoneNumberId: account?.phoneNumberId ?? "",
      businessId: account?.businessId ?? "",
      phoneNumber: account?.phoneNumber ?? "",
      accessToken: "",
    },
  });

  function onValid(data: ConnectWhatsappInput) {
    formAction(objectToFormData(data));
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onValid)} className="space-y-4">
        <FormField
          label="WhatsApp Business Account ID"
          icon={<Hash className="size-4" />}
          error={errors.wabaId?.message}
          {...register("wabaId")}
        />
        <FormField
          label="Phone Number ID"
          icon={<Smartphone className="size-4" />}
          error={errors.phoneNumberId?.message}
          {...register("phoneNumberId")}
        />
        <FormField
          label="Business ID"
          icon={<Hash className="size-4" />}
          error={errors.businessId?.message}
          {...register("businessId")}
        />
        <FormField
          label="Phone number"
          icon={<Phone className="size-4" />}
          error={errors.phoneNumber?.message}
          {...register("phoneNumber")}
        />
        <PasswordField
          label="Access token"
          placeholder={account ? "Leave as-is or paste a new token" : ""}
          error={errors.accessToken?.message}
          {...register("accessToken")}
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
