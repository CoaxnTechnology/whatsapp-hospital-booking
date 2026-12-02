import type { StateHandler } from "@/lib/whatsapp/types";
import { askPatientAgeMessage, askPatientGenderMessage, invalidInputMessage } from "@/lib/whatsapp/messages";

export const handleCollectPatientAge: StateHandler = async ({ conversationData, incoming }) => {
  const { doctorId, doctorName, date, startTime, patientName } = conversationData;

  if (!doctorId || !doctorName || !date || !startTime || !patientName) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [{ type: "text", text: "Something went wrong, let's start over." }] };
  }

  const raw = incoming.text?.trim();

  if (raw?.toLowerCase() === "skip") {
    return { nextState: "COLLECT_PATIENT_GENDER", conversationData, outbound: [askPatientGenderMessage()] };
  }

  const age = raw ? Number(raw) : NaN;
  if (!raw || !Number.isInteger(age) || age < 0 || age > 130) {
    return {
      nextState: "COLLECT_PATIENT_AGE",
      conversationData,
      outbound: [invalidInputMessage(), askPatientAgeMessage()],
    };
  }

  return {
    nextState: "COLLECT_PATIENT_GENDER",
    conversationData: { ...conversationData, patientAge: age },
    outbound: [askPatientGenderMessage()],
  };
};
