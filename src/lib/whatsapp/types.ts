import type { MessageTemplateKey } from "@/generated/prisma/enums";

export type ConversationState =
  | "INITIAL"
  | "MAIN_MENU"
  | "SELECT_DOCTOR"
  | "SELECT_DATE"
  | "SELECT_SLOT"
  | "COLLECT_PATIENT_NAME"
  | "COLLECT_PATIENT_AGE"
  | "COLLECT_PATIENT_GENDER"
  | "CONFIRM_BOOKING"
  | "BOOKING_COMPLETED"
  | "SELECT_APPOINTMENT"
  | "RESCHEDULE_DATE"
  | "RESCHEDULE_SLOT"
  | "CANCEL_CONFIRMATION";

export type ConversationFlow = "book" | "reschedule" | "cancel";

export type ConversationData = {
  flow?: ConversationFlow;
  doctorId?: string;
  doctorName?: string;
  date?: string;
  startTime?: string;
  patientName?: string;
  patientAge?: number;
  patientGender?: string;
  appointmentId?: string;
  /** The appointment's date/time before a reschedule, captured when the
   *  reschedule flow starts, so the final confirmation can show "from -> to". */
  originalDate?: string;
  originalStartTime?: string;
  /** Captured alongside originalDate/originalStartTime when the reschedule
   *  flow starts, so the final "rescheduled" message can show the same
   *  patient/booking-ID detail the booking-confirmed message shows. */
  bookingReference?: string;
};

/** Normalized inbound message, independent of which adapter received it. */
export type IncomingMessage = {
  /** Provider message id — used for webhook idempotency, so it must be stable per delivery. */
  id: string;
  /** Patient's WhatsApp number (E.164-ish, digits only is fine). */
  from: string;
  /** Free text the patient typed, if any. */
  text?: string;
  /** The id of the list row / button the patient tapped, if any. */
  selectedId?: string;
};

export type OutboundMessage =
  | { type: "text"; text: string }
  | { type: "buttons"; body: string; buttons: { id: string; title: string }[] }
  | {
      type: "list";
      body: string;
      buttonLabel: string;
      sections: { title?: string; rows: { id: string; title: string; description?: string }[] }[];
    }
  | { type: "image"; link: string; caption?: string };

export type StateContext = {
  hospitalId: string;
  hospitalName: string;
  patientMobile: string;
  conversationData: ConversationData;
  incoming: IncomingMessage;
  /** This hospital's resolved wording for every templatable bot message
   *  (override if customized, else the hardcoded default) — see
   *  src/lib/services/message-template.service.ts. */
  templates: Record<MessageTemplateKey, string>;
  /** Hospital-defined extra main-menu buttons; main-menu.ts looks one up by
   *  id and replies with its replyMessage when selected. */
  customMenuItems: { id: string; title: string; replyMessage: string }[];
  /** Absolute, publicly-fetchable URL to the hospital's logo (Meta's image
   *  message API fetches the `link` itself, so it can't be a relative path),
   *  or null when the hospital hasn't uploaded one. */
  hospitalLogoUrl: string | null;
};

export type StateResult = {
  nextState: ConversationState;
  conversationData: ConversationData;
  outbound: OutboundMessage[];
};

export type StateHandler = (ctx: StateContext) => Promise<StateResult>;
