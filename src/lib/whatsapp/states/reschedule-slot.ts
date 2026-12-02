import type { StateHandler } from "@/lib/whatsapp/types";
import { getAvailableSlots } from "@/lib/services/slot.service";
import { rescheduleAppointment, SlotUnavailableError } from "@/lib/services/appointment.service";
import { slotListMessage, invalidInputMessage, rescheduledMessage, welcomeMessage } from "@/lib/whatsapp/messages";

export const handleRescheduleSlot: StateHandler = async ({ hospitalId, hospitalName, conversationData, incoming }) => {
  const startTime = incoming.selectedId?.startsWith("slot:") ? incoming.selectedId.slice("slot:".length) : undefined;
  const { doctorId, date, appointmentId } = conversationData;

  if (!doctorId || !date || !appointmentId) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [invalidInputMessage(), welcomeMessage(hospitalName)] };
  }

  if (!startTime) {
    const slots = await getAvailableSlots(hospitalId, doctorId, date);
    return { nextState: "RESCHEDULE_SLOT", conversationData, outbound: [invalidInputMessage(), slotListMessage(slots)] };
  }

  try {
    await rescheduleAppointment(hospitalId, appointmentId, date, startTime);
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      outbound: [rescheduledMessage({ date, startTime })],
    };
  } catch (error) {
    if (error instanceof SlotUnavailableError) {
      const slots = await getAvailableSlots(hospitalId, doctorId, date);
      return {
        nextState: "RESCHEDULE_SLOT",
        conversationData,
        outbound: [{ type: "text", text: error.message }, slotListMessage(slots)],
      };
    }
    throw error;
  }
};
