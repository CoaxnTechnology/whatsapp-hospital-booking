import { z } from "zod";
import { phoneSchema } from "@/lib/validation/common.schema";

export const connectWhatsappSchema = z.object({
  wabaId: z.string().trim().min(1, "WhatsApp Business Account ID is required"),
  phoneNumberId: z.string().trim().min(1, "Phone Number ID is required"),
  businessId: z.string().trim().min(1, "Business ID is required"),
  phoneNumber: phoneSchema,
  accessToken: z.string().trim().min(1, "Access token is required"),
});

export type ConnectWhatsappInput = z.infer<typeof connectWhatsappSchema>;
