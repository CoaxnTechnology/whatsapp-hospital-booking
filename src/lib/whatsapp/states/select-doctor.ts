import type { StateHandler } from "@/lib/whatsapp/types";
import { listActiveDoctors } from "@/lib/services/doctor.service";
import { getAvailableDates } from "@/lib/services/slot.service";
import { dateListMessage, invalidInputMessage, noSlotsMessage, doctorListMessage } from "@/lib/whatsapp/messages";

export const handleSelectDoctor: StateHandler = async ({ hospitalId, conversationData, incoming, templates }) => {
  const doctorId = incoming.selectedId?.startsWith("doctor:") ? incoming.selectedId.slice("doctor:".length) : undefined;

  if (!doctorId) {
    const doctors = await listActiveDoctors(hospitalId);
    return {
      nextState: "SELECT_DOCTOR",
      conversationData,
      outbound: [invalidInputMessage(templates.INVALID_INPUT), doctorListMessage(templates.SELECT_DOCTOR_PROMPT, doctors)],
    };
  }

  const doctors = await listActiveDoctors(hospitalId);
  const doctor = doctors.find((d) => d.id === doctorId);
  if (!doctor) {
    return {
      nextState: "SELECT_DOCTOR",
      conversationData,
      outbound: [invalidInputMessage(templates.INVALID_INPUT), doctorListMessage(templates.SELECT_DOCTOR_PROMPT, doctors)],
    };
  }

  const dates = await getAvailableDates(hospitalId, doctorId);
  if (dates.length === 0) {
    return { nextState: "MAIN_MENU", conversationData: {}, outbound: [noSlotsMessage(templates.NO_SLOTS)] };
  }

  return {
    nextState: "SELECT_DATE",
    conversationData: { ...conversationData, doctorId: doctor.id, doctorName: doctor.name },
    outbound: [dateListMessage(templates.SELECT_DATE_PROMPT, dates)],
  };
};
