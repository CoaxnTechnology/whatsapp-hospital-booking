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
  hospitalLogoUrl,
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
        outbound: [invalidInputMessage(templates.INVALID_INPUT), welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
      };
    }
    return {
      nextState: "CONFIRM_BOOKING",
      conversationData,
      outbound: [
        invalidInputMessage(templates.INVALID_INPUT),
        confirmBookingMessage(templates.CONFIRM_BOOKING_PROMPT, {
          hospitalName,
          doctorName,
          date,
          startTime,
          patientName,
          patientAge,
          patientGender,
        }),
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
      nextState: "MAIN_MENU",
      conversationData: {},
      // Auto-continue the chat straight back into the main menu (same
      // pattern as reschedule/cancel), instead of leaving the patient to
      // type "menu" themselves to see Reschedule/Cancel/etc. again.
      outbound: [
        // Logo again here (not just at welcome) so the confirmation itself
        // — the message patients are most likely to screenshot/keep — carries
        // the hospital's branding too.
        ...(hospitalLogoUrl ? [{ type: "image" as const, link: hospitalLogoUrl }] : []),
        bookingConfirmedMessage(templates.BOOKING_CONFIRMED, {
          hospitalName,
          doctorName: appointment.doctor.name,
          date,
          startTime,
          bookingReference: appointment.bookingReference,
        }),
        welcomeMessage(templates.WELCOME, hospitalName, customMenuItems),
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
