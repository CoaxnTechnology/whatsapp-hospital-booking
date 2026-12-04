import type { StateHandler } from "@/lib/whatsapp/types";
import { getUpcomingAppointmentsForPatient } from "@/lib/services/appointment.service";
import { getAvailableDates } from "@/lib/services/slot.service";
import { appointmentListMessage, cancelConfirmMessage, dateListMessage, invalidInputMessage, noSlotsMessage } from "@/lib/whatsapp/messages";

export const handleSelectAppointment: StateHandler = async ({ hospitalId, patientMobile, conversationData, incoming, templates }) => {
  const appointmentId = incoming.selectedId?.startsWith("appointment:")
    ? incoming.selectedId.slice("appointment:".length)
    : undefined;

  const appointments = await getUpcomingAppointmentsForPatient(hospitalId, patientMobile);
  const listOutbound = () =>
    appointmentListMessage(
      templates.SELECT_APPOINTMENT_PROMPT,
      appointments.map((a) => ({
        id: a.id,
        doctorName: a.doctor.name,
        date: a.date.toISOString().slice(0, 10),
        startTime: a.startTime,
      })),
    );

  const appointment = appointmentId ? appointments.find((a) => a.id === appointmentId) : undefined;
  if (!appointment) {
    return { nextState: "SELECT_APPOINTMENT", conversationData, outbound: [invalidInputMessage(templates.INVALID_INPUT), listOutbound()] };
  }

  if (conversationData.flow === "cancel") {
    return {
      nextState: "CANCEL_CONFIRMATION",
      conversationData: { ...conversationData, appointmentId: appointment.id },
      outbound: [cancelConfirmMessage(templates.CANCEL_CONFIRM_PROMPT)],
    };
  }

  // reschedule flow
  const dates = await getAvailableDates(hospitalId, appointment.doctorId);
  if (dates.length === 0) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [noSlotsMessage(templates.NO_SLOTS)] };
  }
  return {
    nextState: "RESCHEDULE_DATE",
    conversationData: {
      ...conversationData,
      appointmentId: appointment.id,
      doctorId: appointment.doctorId,
      doctorName: appointment.doctor.name,
      originalDate: appointment.date.toISOString().slice(0, 10),
      originalStartTime: appointment.startTime,
      patientName: appointment.patient.name,
      bookingReference: appointment.bookingReference,
    },
    outbound: [dateListMessage(templates.SELECT_DATE_PROMPT, dates)],
  };
};
