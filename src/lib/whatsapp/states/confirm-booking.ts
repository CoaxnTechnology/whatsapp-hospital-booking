import type { StateHandler } from "@/lib/whatsapp/types";
import { bookAppointment, SlotUnavailableError } from "@/lib/services/appointment.service";
import { bookingConfirmedMessage, confirmBookingMessage, welcomeMessage, invalidInputMessage } from "@/lib/whatsapp/messages";

export const handleConfirmBooking: StateHandler = async ({
  hospitalId,
  hospitalName,
  patientMobile,
  conversationData,
  incoming,
  templates,
  customMenuItems,
}) => {
  const { doctorId, doctorName, date, startTime, patientName, patientAge, patientGender } = conversationData;

  if (incoming.selectedId === "confirm:no") {
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      outbound: [welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
    };
  }

  if (incoming.selectedId !== "confirm:yes") {
    if (!doctorId || !doctorName || !date || !startTime || !patientName) {
      return {
        nextState: "MAIN_MENU",
        conversationData: {},
        outbound: [invalidInputMessage(), welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
      };
    }
    return {
      nextState: "CONFIRM_BOOKING",
      conversationData,
      outbound: [
        invalidInputMessage(),
        confirmBookingMessage({ hospitalName, doctorName, date, startTime, patientName, patientAge, patientGender }),
      ],
    };
  }

  if (!doctorId || !date || !startTime || !patientName) {
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      outbound: [
        { type: "text", text: "Something went wrong, let's start over." },
        welcomeMessage(templates.WELCOME, hospitalName, customMenuItems),
      ],
    };
  }

  try {
    const appointment = await bookAppointment({
      hospitalId,
      doctorId,
      date,
      startTime,
      patientName,
      patientMobile,
      patientAge,
      patientGender,
      source: "WHATSAPP",
    });

    return {
      nextState: "BOOKING_COMPLETED",
      conversationData: {},
      outbound: [
        bookingConfirmedMessage(templates.BOOKING_CONFIRMED, {
          hospitalName,
          doctorName: appointment.doctor.name,
          date,
          startTime,
          bookingReference: appointment.bookingReference,
        }),
      ],
    };
  } catch (error) {
    if (error instanceof SlotUnavailableError) {
      return {
        nextState: "MAIN_MENU",
        conversationData: {},
        outbound: [{ type: "text", text: error.message }, welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
      };
    }
    throw error;
  }
};
