import type { StateHandler } from "@/lib/whatsapp/types";
import { askPatientAgeMessage, askPatientNameMessage } from "@/lib/whatsapp/messages";

export const handleCollectPatientName: StateHandler = async ({ conversationData, incoming, templates }) => {
  const name = incoming.text?.trim();
  const { doctorId, doctorName, date, startTime } = conversationData;

  if (!doctorId || !doctorName || !date || !startTime) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [{ type: "text", text: "Something went wrong, let's start over." }] };
  }

  if (!name || name.length < 2) {
    return { nextState: "COLLECT_PATIENT_NAME", conversationData, outbound: [askPatientNameMessage(templates.ASK_PATIENT_NAME)] };
  }

  return {
    nextState: "COLLECT_PATIENT_AGE",
    conversationData: { ...conversationData, patientName: name },
    outbound: [askPatientAgeMessage(templates.ASK_PATIENT_AGE)],
  };
};
