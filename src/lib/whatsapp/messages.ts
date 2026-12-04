import { format, parseISO } from "date-fns";
import type { OutboundMessage } from "@/lib/whatsapp/types";
import type { Slot } from "@/lib/services/slot.service";
import { renderTemplate } from "@/lib/services/message-template.service";

/** WhatsApp interactive list messages allow at most 10 rows total. */
const MAX_LIST_ROWS = 10;

export function welcomeMessage(
  template: string,
  hospitalName: string,
  customItems: { id: string; title: string }[] = [],
): OutboundMessage {
  // A list, not buttons, because WhatsApp buttons cap out at 3 and the PDF
  // spec calls for 4 main-menu options (Book, Reschedule, Cancel, Contact Reception).
  return {
    type: "list",
    body: renderTemplate(template, { hospitalName }),
    buttonLabel: "Menu",
    sections: [
      {
        rows: [
          { id: "menu:book", title: "Book Appointment" },
          { id: "menu:reschedule", title: "Reschedule" },
          { id: "menu:cancel", title: "Cancel" },
          { id: "menu:contact", title: "Contact Reception" },
          ...customItems.map((item) => ({ id: `custom:${item.id}`, title: item.title })),
        ].slice(0, MAX_LIST_ROWS),
      },
    ],
  };
}

export function contactReceptionMessage(template: string, hospitalName: string): OutboundMessage {
  return { type: "text", text: renderTemplate(template, { hospitalName }) };
}

export function doctorListMessage(
  doctors: { id: string; name: string; specialization: string }[],
): OutboundMessage {
  return {
    type: "list",
    body: "Please choose a doctor:",
    buttonLabel: "Select doctor",
    sections: [
      {
        rows: doctors
          .slice(0, MAX_LIST_ROWS)
          .map((d) => ({ id: `doctor:${d.id}`, title: d.name, description: d.specialization })),
      },
    ],
  };
}

export function dateListMessage(dates: string[]): OutboundMessage {
  return {
    type: "list",
    body: "Please choose a date:",
    buttonLabel: "Select date",
    sections: [
      {
        rows: dates
          .slice(0, MAX_LIST_ROWS)
          .map((d) => ({ id: `date:${d}`, title: format(parseISO(d), "EEE, dd MMM yyyy") })),
      },
    ],
  };
}

export function slotListMessage(slots: Slot[]): OutboundMessage {
  return {
    type: "list",
    body: "Please choose a time:",
    buttonLabel: "Select time",
    sections: [
      { rows: slots.slice(0, MAX_LIST_ROWS).map((s) => ({ id: `slot:${s.startTime}`, title: s.startTime })) },
    ],
  };
}

export function askPatientNameMessage(): OutboundMessage {
  return { type: "text", text: "Who is this appointment for? Please type the patient's full name." };
}

export function askPatientAgeMessage(): OutboundMessage {
  return { type: "text", text: "What is the patient's age? (Type a number, or \"skip\" to leave this blank.)" };
}

export function askPatientGenderMessage(): OutboundMessage {
  return {
    type: "list",
    body: "What is the patient's gender?",
    buttonLabel: "Select",
    sections: [
      {
        rows: [
          { id: "gender:male", title: "Male" },
          { id: "gender:female", title: "Female" },
          { id: "gender:other", title: "Other" },
          { id: "gender:skip", title: "Prefer not to say" },
        ],
      },
    ],
  };
}

export function confirmBookingMessage(params: {
  hospitalName: string;
  doctorName: string;
  date: string;
  startTime: string;
  patientName: string;
  patientAge?: number;
  patientGender?: string;
}): OutboundMessage {
  return {
    type: "buttons",
    body:
      `Please confirm:\n\n` +
      `Hospital: ${params.hospitalName}\n` +
      `Doctor: ${params.doctorName}\n` +
      `Date: ${format(parseISO(params.date), "dd MMMM yyyy")}\n` +
      `Time: ${params.startTime}\n` +
      `Patient: ${params.patientName}` +
      (params.patientAge ? `\nAge: ${params.patientAge}` : "") +
      (params.patientGender ? `\nGender: ${params.patientGender}` : ""),
    buttons: [
      { id: "confirm:yes", title: "Confirm" },
      { id: "confirm:no", title: "Cancel" },
    ],
  };
}

export function bookingConfirmedMessage(
  template: string,
  params: {
    hospitalName: string;
    doctorName: string;
    date: string;
    startTime: string;
    bookingReference: string;
  },
): OutboundMessage {
  return {
    type: "text",
    text: renderTemplate(template, {
      hospitalName: params.hospitalName,
      doctorName: params.doctorName,
      date: format(parseISO(params.date), "dd MMMM yyyy"),
      time: params.startTime,
      bookingReference: params.bookingReference,
    }),
  };
}

/** Sent when staff mark an appointment Completed from the dashboard — not
 *  part of the turn-based conversation flow, so this is built and sent
 *  directly by src/lib/whatsapp/notify.ts, not a state handler. */
export function appointmentCompletedMessage(
  template: string,
  params: { hospitalName: string; doctorName: string; date: string; startTime: string },
): OutboundMessage {
  return {
    type: "text",
    text: renderTemplate(template, {
      hospitalName: params.hospitalName,
      doctorName: params.doctorName,
      date: format(parseISO(params.date), "dd MMMM yyyy"),
      time: params.startTime,
    }),
  };
}

export function noUpcomingAppointmentsMessage(template: string): OutboundMessage {
  return { type: "text", text: template };
}

export function appointmentListMessage(
  appointments: { id: string; doctorName: string; date: string; startTime: string }[],
): OutboundMessage {
  return {
    type: "list",
    body: "Which appointment?",
    buttonLabel: "Select appointment",
    sections: [
      {
        rows: appointments.slice(0, MAX_LIST_ROWS).map((a) => ({
          id: `appointment:${a.id}`,
          title: `${format(parseISO(a.date), "dd MMM")} ${a.startTime}`,
          description: a.doctorName,
        })),
      },
    ],
  };
}

export function cancelConfirmMessage(): OutboundMessage {
  return {
    type: "buttons",
    body: "Are you sure you want to cancel this appointment?",
    buttons: [
      { id: "cancel:yes", title: "Yes, cancel" },
      { id: "cancel:no", title: "No, keep it" },
    ],
  };
}

export function cancelledMessage(template: string): OutboundMessage {
  return { type: "text", text: template };
}

export function rescheduledMessage(
  template: string,
  params: {
    fromDate?: string;
    fromStartTime?: string;
    date: string;
    startTime: string;
  },
): OutboundMessage {
  const toDate = format(parseISO(params.date), "dd MMMM yyyy");
  if (params.fromDate && params.fromStartTime) {
    const fromDate = format(parseISO(params.fromDate), "dd MMMM yyyy");
    return {
      type: "text",
      text: renderTemplate(template, {
        fromDate,
        fromTime: params.fromStartTime,
        date: toDate,
        time: params.startTime,
      }),
    };
  }
  // Original date/time wasn't captured (rare) — not a templatable case, a
  // plain hardcoded fallback is clearer than a half-filled template.
  return { type: "text", text: `Your appointment has been rescheduled to ${toDate} at ${params.startTime}.` };
}

export function invalidInputMessage(): OutboundMessage {
  return { type: "text", text: "Sorry, I didn't understand that. Please choose one of the options above, or type \"menu\" to start over." };
}

export function noSlotsMessage(): OutboundMessage {
  return { type: "text", text: "There are no available dates for this doctor right now. Type \"menu\" to try another doctor." };
}
