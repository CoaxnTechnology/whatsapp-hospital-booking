import type { StateHandler } from "@/lib/whatsapp/types";
import { getAvailableSlots } from "@/lib/services/slot.service";
import { askPatientNameMessage, slotListMessage, invalidInputMessage } from "@/lib/whatsapp/messages";

export const handleSelectSlot: StateHandler = async ({ hospitalId, conversationData, incoming, templates }) => {
  const startTime = incoming.selectedId?.startsWith("slot:") ? incoming.selectedId.slice("slot:".length) : undefined;
  const { doctorId, date } = conversationData;

  if (!doctorId || !date) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [invalidInputMessage(templates.INVALID_INPUT)] };
  }

  if (!startTime) {
    const slots = await getAvailableSlots(hospitalId, doctorId, date);
    return {
      nextState: "SELECT_SLOT",
      conversationData,
      outbound: [invalidInputMessage(templates.INVALID_INPUT), slotListMessage(templates.SELECT_SLOT_PROMPT, slots)],
    };
  }

  const stillAvailable = (await getAvailableSlots(hospitalId, doctorId, date)).some(
    (s) => s.startTime === startTime,
  );
  if (!stillAvailable) {
    const slots = await getAvailableSlots(hospitalId, doctorId, date);
    return {
      nextState: "SELECT_SLOT",
      conversationData,
      outbound: [
        { type: "text", text: "Sorry, that slot was just taken. Please pick another." },
        slotListMessage(templates.SELECT_SLOT_PROMPT, slots),
      ],
    };
  }

  return {
    nextState: "COLLECT_PATIENT_NAME",
    conversationData: { ...conversationData, startTime },
    outbound: [askPatientNameMessage(templates.ASK_PATIENT_NAME)],
  };
};
