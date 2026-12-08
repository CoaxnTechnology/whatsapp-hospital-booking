import type { StateHandler } from "@/lib/whatsapp/types";
import { welcomeMessage } from "@/lib/whatsapp/messages";

/** INITIAL: every conversation starts (or restarts) here. */
export const handleInitial: StateHandler = async ({ hospitalName, templates, customMenuItems, hospitalLogoUrl }) => {
  return {
    nextState: "MAIN_MENU",
    conversationData: {},
    outbound: [
      // Sent once per new/restarted conversation, ahead of the menu, so the
      // hospital's branding shows without repeating on every single reply.
      ...(hospitalLogoUrl ? [{ type: "image" as const, link: hospitalLogoUrl }] : []),
      welcomeMessage(templates.WELCOME, hospitalName, customMenuItems),
    ],
  };
};
