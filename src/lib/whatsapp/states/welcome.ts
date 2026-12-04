import type { StateHandler } from "@/lib/whatsapp/types";
import { welcomeMessage } from "@/lib/whatsapp/messages";

/** INITIAL: every conversation starts (or restarts) here. */
export const handleInitial: StateHandler = async ({ hospitalName, templates }) => {
  return {
    nextState: "MAIN_MENU",
    conversationData: {},
    outbound: [welcomeMessage(templates.WELCOME, hospitalName)],
  };
};
