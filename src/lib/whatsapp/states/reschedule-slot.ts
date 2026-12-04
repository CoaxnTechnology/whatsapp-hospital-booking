import type { StateHandler } from "@/lib/whatsapp/types";
import { getAvailableSlots } from "@/lib/services/slot.service";
import { rescheduleAppointment, SlotUnavailableError } from "@/lib/services/appointment.service";
import { slotListMessage, invalidInputMessage, rescheduledMessage, welcomeMessage } from "@/lib/whatsapp/messages";

export const handleRescheduleSlot: StateHandler = async ({
  hospitalId,
  hospitalName,
  conversationData,
  incoming,
  templates,
  customMenuItems,
}) => {
  const startTime = incoming.selectedId?.startsWith("slot:") ? incoming.selectedId.slice("slot:".length) : undefined;
  const { doctorId, date, appointmentId, originalDate, originalStartTime, patientName, bookingReference } = conversationData;

  if (!doctorId || !date || !appointmentId) {
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      outbound: [invalidInputMessage(templates.INVALID_INPUT), welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
    };
  }

  if (!startTime) {
    const slots = await getAvailableSlots(hospitalId, doctorId, date);
    return {
      nextState: "RESCHEDULE_SLOT",
      conversationData,
      outbound: [invalidInputMessage(templates.INVALID_INPUT), slotListMessage(templates.SELECT_SLOT_PROMPT, slots)],
    };
  }

  try {
    // notifyPatient: false — this reply already carries the "from -> to"
    // message below; sending the ad-hoc notification too would double it.
    await rescheduleAppointment(hospitalId, appointmentId, date, startTime, { notifyPatient: false });
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      // Auto-continue the chat straight back into the main menu, rather than
      // leaving the patient to type "menu" themselves to do anything else.
      outbound: [
        rescheduledMessage(templates.RESCHEDULED, {
          fromDate: originalDate,
          fromStartTime: originalStartTime,
          date,
          startTime,
          patientName,
          bookingReference,
        }),
        welcomeMessage(templates.WELCOME, hospitalName, customMenuItems),
      ],
    };
  } catch (error) {
    if (error instanceof SlotUnavailableError) {
      const slots = await getAvailableSlots(hospitalId, doctorId, date);
      return {
        nextState: "RESCHEDULE_SLOT",
        conversationData,
        outbound: [{ type: "text", text: error.message }, slotListMessage(templates.SELECT_SLOT_PROMPT, slots)],
      };
    }
    throw error;
  }
};
