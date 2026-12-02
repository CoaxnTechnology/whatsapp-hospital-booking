import type { StateHandler } from "@/lib/whatsapp/types";
import { askPatientGenderMessage, confirmBookingMessage } from "@/lib/whatsapp/messages";

const GENDER_LABELS: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
};

export const handleCollectPatientGender: StateHandler = async ({ hospitalName, conversationData, incoming }) => {
  const { doctorId, doctorName, date, startTime, patientName, patientAge } = conversationData;

  if (!doctorId || !doctorName || !date || !startTime || !patientName) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [{ type: "text", text: "Something went wrong, let's start over." }] };
  }

  const selected = incoming.selectedId?.startsWith("gender:") ? incoming.selectedId.slice("gender:".length) : undefined;

  if (!selected) {
    return { nextState: "COLLECT_PATIENT_GENDER", conversationData, outbound: [askPatientGenderMessage()] };
  }

  const patientGender = selected === "skip" ? undefined : GENDER_LABELS[selected];

  return {
    nextState: "CONFIRM_BOOKING",
    conversationData: { ...conversationData, patientGender },
    outbound: [confirmBookingMessage({ hospitalName, doctorName, date, startTime, patientName, patientAge, patientGender })],
  };
};
