import { withTenant } from "@/lib/db/tenant";
import type { MessageTemplateKey } from "@/generated/prisma/enums";

/** Default English wording for every templatable bot message, keyed the
 *  same way as the DB enum — used whenever a hospital hasn't customized a
 *  key yet, and as the seed value shown in the editor before first save. */
export const DEFAULT_MESSAGE_TEMPLATES: Record<MessageTemplateKey, string> = {
  WELCOME: "Welcome to {{hospitalName}}! How can we help you today?",
  BOOKING_CONFIRMED:
    "Your appointment at {{hospitalName}} is confirmed.\nDoctor: {{doctorName}}\nDate: {{date}}\nTime: {{time}}\nBooking ID: {{bookingReference}}",
  RESCHEDULED:
    "Your appointment has been rescheduled.\nFrom: {{fromDate}} at {{fromTime}}\nTo: {{date}} at {{time}}\nPatient: {{patientName}}\nBooking ID: {{bookingReference}}",
  CANCELLED: 'Your appointment has been cancelled. Type "menu" if you\'d like to book a new one.',
  CONTACT_RECEPTION:
    'You can reach {{hospitalName}}\'s reception desk directly for anything our bot can\'t help with. Type "menu" any time to come back here.',
  NO_UPCOMING_APPOINTMENTS: 'You don\'t have any upcoming appointments at this hospital. Type "menu" to book one.',
  APPOINTMENT_COMPLETED:
    "Your appointment at {{hospitalName}} with {{doctorName}} on {{date}} at {{time}} has been marked completed. Thank you for visiting us!",
  SELECT_DOCTOR_PROMPT: "Please choose a doctor:",
  SELECT_DATE_PROMPT: "Please choose a date:",
  SELECT_SLOT_PROMPT: "Please choose a time:",
  ASK_PATIENT_NAME: "Who is this appointment for? Please type the patient's full name.",
  ASK_PATIENT_AGE: 'What is the patient\'s age? (Type a number, or "skip" to leave this blank.)',
  ASK_PATIENT_GENDER: "What is the patient's gender?",
  CONFIRM_BOOKING_PROMPT:
    "Please confirm:\n\nHospital: {{hospitalName}}\nDoctor: {{doctorName}}\nDate: {{date}}\nTime: {{time}}\nPatient: {{patientName}}",
  SELECT_APPOINTMENT_PROMPT: "Which appointment?",
  CANCEL_CONFIRM_PROMPT: "Are you sure you want to cancel this appointment?",
  INVALID_INPUT: 'Sorry, I didn\'t understand that. Please choose one of the options above, or type "menu" to start over.',
  NO_SLOTS: 'There are no available dates for this doctor right now. Type "menu" to try another doctor.',
};

export const MESSAGE_TEMPLATE_VARIABLES: Record<MessageTemplateKey, string[]> = {
  WELCOME: ["hospitalName"],
  BOOKING_CONFIRMED: ["hospitalName", "doctorName", "date", "time", "bookingReference"],
  RESCHEDULED: ["fromDate", "fromTime", "date", "time", "patientName", "bookingReference"],
  CANCELLED: [],
  CONTACT_RECEPTION: ["hospitalName"],
  NO_UPCOMING_APPOINTMENTS: [],
  APPOINTMENT_COMPLETED: ["hospitalName", "doctorName", "date", "time"],
  SELECT_DOCTOR_PROMPT: [],
  SELECT_DATE_PROMPT: [],
  SELECT_SLOT_PROMPT: [],
  ASK_PATIENT_NAME: [],
  ASK_PATIENT_AGE: [],
  ASK_PATIENT_GENDER: [],
  CONFIRM_BOOKING_PROMPT: ["hospitalName", "doctorName", "date", "time", "patientName"],
  SELECT_APPOINTMENT_PROMPT: [],
  CANCEL_CONFIRM_PROMPT: [],
  INVALID_INPUT: [],
  NO_SLOTS: [],
};

export const MESSAGE_TEMPLATE_LABELS: Record<MessageTemplateKey, string> = {
  WELCOME: "Welcome message",
  BOOKING_CONFIRMED: "Booking confirmed",
  RESCHEDULED: "Rescheduled",
  CANCELLED: "Cancelled",
  CONTACT_RECEPTION: "Contact reception",
  NO_UPCOMING_APPOINTMENTS: "No upcoming appointments",
  APPOINTMENT_COMPLETED: "Appointment completed",
  SELECT_DOCTOR_PROMPT: "Select doctor prompt",
  SELECT_DATE_PROMPT: "Select date prompt",
  SELECT_SLOT_PROMPT: "Select time prompt",
  ASK_PATIENT_NAME: "Ask patient name",
  ASK_PATIENT_AGE: "Ask patient age",
  ASK_PATIENT_GENDER: "Ask patient gender",
  CONFIRM_BOOKING_PROMPT: "Confirm booking prompt",
  SELECT_APPOINTMENT_PROMPT: "Select appointment prompt",
  CANCEL_CONFIRM_PROMPT: "Cancel confirmation prompt",
  INVALID_INPUT: "Invalid input",
  NO_SLOTS: "No slots available",
};

const ALL_KEYS = Object.keys(DEFAULT_MESSAGE_TEMPLATES) as MessageTemplateKey[];

/** Replaces every {{varName}} in `body` with `variables[varName]`; any
 *  placeholder with no matching variable is left as literal text. */
export function renderTemplate(body: string, variables: Record<string, string>): string {
  return body.replace(/\{\{(\w+)\}\}/g, (match, name: string) => variables[name] ?? match);
}

/** All 6 keys for a hospital, each resolved to its override or default —
 *  one query, used once per incoming WhatsApp message. */
export async function getMessageTemplates(hospitalId: string): Promise<Record<MessageTemplateKey, string>> {
  const overrides = await withTenant(hospitalId, (tx) =>
    tx.messageTemplate.findMany({ where: { hospitalId }, select: { key: true, body: true } }),
  );
  const result = { ...DEFAULT_MESSAGE_TEMPLATES };
  for (const o of overrides) result[o.key] = o.body;
  return result;
}

/** Same 6 keys, but also says which ones are hospital-customized — for the
 *  settings editor UI. */
export async function listMessageTemplates(hospitalId: string) {
  const overrides = await withTenant(hospitalId, (tx) =>
    tx.messageTemplate.findMany({ where: { hospitalId } }),
  );
  const byKey = new Map(overrides.map((o) => [o.key, o]));

  return ALL_KEYS.map((key) => {
    const override = byKey.get(key);
    return {
      key,
      label: MESSAGE_TEMPLATE_LABELS[key],
      variables: MESSAGE_TEMPLATE_VARIABLES[key],
      body: override?.body ?? DEFAULT_MESSAGE_TEMPLATES[key],
      isCustomized: !!override,
    };
  });
}

export async function upsertMessageTemplate(hospitalId: string, key: MessageTemplateKey, body: string) {
  return withTenant(hospitalId, (tx) =>
    tx.messageTemplate.upsert({
      where: { hospitalId_key: { hospitalId, key } },
      update: { body },
      create: { hospitalId, key, body },
    }),
  );
}

export async function resetMessageTemplate(hospitalId: string, key: MessageTemplateKey) {
  return withTenant(hospitalId, (tx) =>
    tx.messageTemplate.deleteMany({ where: { hospitalId, key } }),
  );
}
