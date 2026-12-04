import type { StateHandler } from "@/lib/whatsapp/types";
import { listActiveDoctors } from "@/lib/services/doctor.service";
import { getUpcomingAppointmentsForPatient } from "@/lib/services/appointment.service";
import {
  contactReceptionMessage,
  doctorListMessage,
  appointmentListMessage,
  noUpcomingAppointmentsMessage,
  invalidInputMessage,
  welcomeMessage,
} from "@/lib/whatsapp/messages";

export const handleMainMenu: StateHandler = async ({
  hospitalId,
  hospitalName,
  patientMobile,
  incoming,
  templates,
  customMenuItems,
}) => {
  const choice = incoming.selectedId;

  if (choice?.startsWith("custom:")) {
    const id = choice.slice("custom:".length);
    const item = customMenuItems.find((i) => i.id === id);
    if (!item) {
      return {
        nextState: "MAIN_MENU",
        conversationData: {},
        outbound: [invalidInputMessage(templates.INVALID_INPUT), welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
      };
    }
    // Auto-continue straight back into the menu, same pattern as
    // reschedule/cancel completing.
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      outbound: [{ type: "text", text: item.replyMessage }, welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
    };
  }

  if (choice === "menu:book") {
    const doctors = await listActiveDoctors(hospitalId);
    if (doctors.length === 0) {
      return { nextState: "MAIN_MENU", conversationData: {}, outbound: [{ type: "text", text: "No doctors are available for booking right now. Please try again later." }] };
    }
    return {
      nextState: "SELECT_DOCTOR",
      conversationData: { flow: "book" },
      outbound: [doctorListMessage(templates.SELECT_DOCTOR_PROMPT, doctors)],
    };
  }

  if (choice === "menu:contact") {
    return {
      nextState: "MAIN_MENU",
      conversationData: {},
      outbound: [
        contactReceptionMessage(templates.CONTACT_RECEPTION, hospitalName),
        welcomeMessage(templates.WELCOME, hospitalName, customMenuItems),
      ],
    };
  }

  if (choice === "menu:reschedule" || choice === "menu:cancel") {
    const flow = choice === "menu:reschedule" ? "reschedule" : "cancel";
    const appointments = await getUpcomingAppointmentsForPatient(hospitalId, patientMobile);
    if (appointments.length === 0) {
      return { nextState: "MAIN_MENU", conversationData: {}, outbound: [noUpcomingAppointmentsMessage(templates.NO_UPCOMING_APPOINTMENTS)] };
    }
    return {
      nextState: "SELECT_APPOINTMENT",
      conversationData: { flow },
      outbound: [
        appointmentListMessage(
          templates.SELECT_APPOINTMENT_PROMPT,
          appointments.map((a) => ({
            id: a.id,
            doctorName: a.doctor.name,
            date: a.date.toISOString().slice(0, 10),
            startTime: a.startTime,
          })),
        ),
      ],
    };
  }

  // Anything else: show the menu again.
  return {
    nextState: "MAIN_MENU",
    conversationData: {},
    outbound:
      incoming.selectedId || incoming.text
        ? [invalidInputMessage(templates.INVALID_INPUT), welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)]
        : [welcomeMessage(templates.WELCOME, hospitalName, customMenuItems)],
  };
};
