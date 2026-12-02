import type { StateHandler } from "@/lib/whatsapp/types";
import { cancelAppointment } from "@/lib/services/appointment.service";
import { cancelConfirmMessage, cancelledMessage, welcomeMessage } from "@/lib/whatsapp/messages";

export const handleCancelConfirmation: StateHandler = async ({ hospitalId, hospitalName, conversationData, incoming }) => {
  const { appointmentId } = conversationData;
  if (!appointmentId) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [welcomeMessage(hospitalName)] };
  }

  if (incoming.selectedId === "cancel:no") {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [welcomeMessage(hospitalName)] };
  }

  if (incoming.selectedId !== "cancel:yes") {
    return { nextState: "CANCEL_CONFIRMATION", conversationData, outbound: [cancelConfirmMessage()] };
  }

  await cancelAppointment(hospitalId, appointmentId, { label: "patient" });
  return { nextState: "MAIN_MENU", conversationData: {}, outbound: [cancelledMessage()] };
};
