import type { ConversationState, StateHandler } from "@/lib/whatsapp/types";
import { handleInitial } from "@/lib/whatsapp/states/welcome";
import { handleMainMenu } from "@/lib/whatsapp/states/main-menu";
import { handleSelectDoctor } from "@/lib/whatsapp/states/select-doctor";
import { handleSelectDate } from "@/lib/whatsapp/states/select-date";
import { handleSelectSlot } from "@/lib/whatsapp/states/select-slot";
import { handleCollectPatientName } from "@/lib/whatsapp/states/collect-patient-name";
import { handleCollectPatientAge } from "@/lib/whatsapp/states/collect-patient-age";
import { handleCollectPatientGender } from "@/lib/whatsapp/states/collect-patient-gender";
import { handleConfirmBooking } from "@/lib/whatsapp/states/confirm-booking";
import { handleSelectAppointment } from "@/lib/whatsapp/states/select-appointment";
import { handleRescheduleDate } from "@/lib/whatsapp/states/reschedule-date";
import { handleRescheduleSlot } from "@/lib/whatsapp/states/reschedule-slot";
import { handleCancelConfirmation } from "@/lib/whatsapp/states/cancel-confirmation";

export const stateHandlers: Record<ConversationState, StateHandler> = {
  INITIAL: handleInitial,
  MAIN_MENU: handleMainMenu,
  SELECT_DOCTOR: handleSelectDoctor,
  SELECT_DATE: handleSelectDate,
  SELECT_SLOT: handleSelectSlot,
  COLLECT_PATIENT_NAME: handleCollectPatientName,
  COLLECT_PATIENT_AGE: handleCollectPatientAge,
  COLLECT_PATIENT_GENDER: handleCollectPatientGender,
  CONFIRM_BOOKING: handleConfirmBooking,
  // Terminal display state: any further message just re-shows the main menu.
  BOOKING_COMPLETED: handleInitial,
  SELECT_APPOINTMENT: handleSelectAppointment,
  RESCHEDULE_DATE: handleRescheduleDate,
  RESCHEDULE_SLOT: handleRescheduleSlot,
  CANCEL_CONFIRMATION: handleCancelConfirmation,
};
