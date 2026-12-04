import type { StateHandler } from "@/lib/whatsapp/types";
import { cancelAppointment } from "@/lib/services/appointment.service";
import { cancelConfirmMessage, cancelledMessage, welcomeMessage } from "@/lib/whatsapp/messages";

export const handleCancelConfirmation: StateHandler = async ({
  hospitalId,
  hospitalName,
  conversationData,
  incoming,
  templates,
  customMenuItems,
}) => {
  const { appointmentId } = conversationData;
  if (!appointmentId) {
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      outbound: [welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
    };
  }

  if (incoming.selectedId === "cancel:no") {
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      outbound: [welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
    };
  }

  if (incoming.selectedId !== "cancel:yes") {
    return {
      nextState: "CANCEL_CONFIRMATION",
      conversationData,
      outbound: [cancelConfirmMessage(templates.CANCEL_CONFIRM_PROMPT)],
    };
  }

  // notifyPatient: false — this reply already carries the cancelled
  // message below; sending the ad-hoc notification too would double it.
  await cancelAppointment(hospitalId, appointmentId, { label: "patient" }, { notifyPatient: false });
  // Auto-continue the chat straight back into the main menu.
  return {
    nextState: "MAIN_MENU",
    conversationData: {},
    outbound: [cancelledMessage(templates.CANCELLED), welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
  };
};
