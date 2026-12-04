import type { StateHandler } from "@/lib/whatsapp/types";
import { getAvailableDates, getAvailableSlots } from "@/lib/services/slot.service";
import { dateListMessage, slotListMessage, invalidInputMessage, noSlotsMessage } from "@/lib/whatsapp/messages";

export const handleRescheduleDate: StateHandler = async ({ hospitalId, conversationData, incoming, templates }) => {
  const date = incoming.selectedId?.startsWith("date:") ? incoming.selectedId.slice("date:".length) : undefined;
  const { doctorId } = conversationData;

  if (!doctorId) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [invalidInputMessage(templates.INVALID_INPUT)] };
  }

  if (!date) {
    const dates = await getAvailableDates(hospitalId, doctorId);
    return {
      nextState: "RESCHEDULE_DATE",
      conversationData,
      outbound: [invalidInputMessage(templates.INVALID_INPUT), dateListMessage(templates.SELECT_DATE_PROMPT, dates)],
    };
  }

  const slots = await getAvailableSlots(hospitalId, doctorId, date);
  if (slots.length === 0) {
    const dates = await getAvailableDates(hospitalId, doctorId);
    return {
      nextState: "RESCHEDULE_DATE",
      conversationData,
      outbound:
        dates.length > 0
          ? [noSlotsMessage(templates.NO_SLOTS), dateListMessage(templates.SELECT_DATE_PROMPT, dates)]
          : [noSlotsMessage(templates.NO_SLOTS)],
    };
  }

  return {
    nextState: "RESCHEDULE_SLOT",
    conversationData: { ...conversationData, date },
    outbound: [slotListMessage(templates.SELECT_SLOT_PROMPT, slots)],
  };
};
