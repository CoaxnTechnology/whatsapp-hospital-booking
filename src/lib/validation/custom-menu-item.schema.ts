import { z } from "zod";

// 24 chars keeps the button comfortably within WhatsApp's interactive list
// row-title limit (Meta documents 24 characters for list row titles).
export const upsertCustomMenuItemSchema = z.object({
  title: z.string().trim().min(1, "Title can't be empty").max(24, "Keep it under 24 characters"),
  replyMessage: z.string().trim().min(1, "Reply message can't be empty").max(1000, "Keep it under 1000 characters"),
});

export type UpsertCustomMenuItemInput = z.infer<typeof upsertCustomMenuItemSchema>;
