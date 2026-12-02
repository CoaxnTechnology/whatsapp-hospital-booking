import type { StateHandler } from "@/lib/whatsapp/types";
import { getAvailableDates, getAvailableSlots } from "@/lib/services/slot.service";
import { dateListMessage, slotListMessage, invalidInputMessage, noSlotsMessage } from "@/lib/whatsapp/messages";

export const handleSelectDate: StateHandler = async ({ hospitalId, conversationData, incoming }) => {
  const date = incoming.selectedId?.startsWith("date:") ? incoming.selectedId.slice("date:".length) : undefined;
  const doctorId = conversationData.doctorId;

  if (!doctorId) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [invalidInputMessage()] };
  }

  if (!date) {
    const dates = await getAvailableDates(hospitalId, doctorId);
    return {
      nextState: "SELECT_DATE",
      conversationData,
      outbound: [invalidInputMessage(), dateListMessage(dates)],
    };
  }

  const slots = await getAvailableSlots(hospitalId, doctorId, date);
  if (slots.length === 0) {
    const dates = await getAvailableDates(hospitalId, doctorId);
    return {
      nextState: "SELECT_DATE",
      conversationData,
      outbound: dates.length > 0 ? [noSlotsMessage(), dateListMessage(dates)] : [noSlotsMessage()],
    };
  }

  return {
    nextState: "SELECT_SLOT",
    conversationData: { ...conversationData, date },
    outbound: [slotListMessage(slots)],
  };
};
