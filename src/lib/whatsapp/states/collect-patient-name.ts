import type { StateHandler } from "@/lib/whatsapp/types";
import { confirmBookingMessage, askPatientNameMessage } from "@/lib/whatsapp/messages";

export const handleCollectPatientName: StateHandler = async ({ hospitalName, conversationData, incoming }) => {
  const name = incoming.text?.trim();
  const { doctorId, doctorName, date, startTime } = conversationData;

  if (!doctorId || !doctorName || !date || !startTime) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [{ type: "text", text: "Something went wrong, let's start over." }] };
  }

  if (!name || name.length < 2) {
    return { nextState: "COLLECT_PATIENT_NAME", conversationData, outbound: [askPatientNameMessage()] };
  }

  return {
    nextState: "CONFIRM_BOOKING",
    conversationData: { ...conversationData, patientName: name },
    outbound: [confirmBookingMessage({ hospitalName, doctorName, date, startTime, patientName: name })],
  };
};
