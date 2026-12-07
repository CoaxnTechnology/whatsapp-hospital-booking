import { Worker } from "bullmq";
import { redisConnection } from "@/lib/queue/connection";
import type { ReminderJobData } from "@/lib/queue/queues";
import { withTenant } from "@/lib/db/tenant";
import { getWhatsappAdapter } from "@/lib/whatsapp/get-adapter";
import { format, parseISO } from "date-fns";
import { isHospitalOperational } from "@/lib/services/hospital-access";

export const reminderWorker = new Worker<ReminderJobData>(
  "appointment-reminders",
  async (job) => {
    const { hospitalId, appointmentId, label } = job.data;

    const appointment = await withTenant(hospitalId, (tx) =>
      tx.appointment.findFirst({
        where: { id: appointmentId, hospitalId, status: { in: ["CONFIRMED", "ARRIVED"] } },
        include: { doctor: true, patient: true, hospital: true },
      }),
    );
    if (!appointment) return; // cancelled/rescheduled/completed since being queued
    if (!isHospitalOperational(appointment.hospital)) return; // billing/account was blocked after the reminder was queued

    const whenLabel = label === "24h" ? "tomorrow" : "in 2 hours";
    const adapter = getWhatsappAdapter();
    await adapter.send(hospitalId, appointment.patient.mobileNumber, {
      type: "text",
      text:
        `Reminder: you have an appointment ${whenLabel} at ${appointment.hospital.name}.\n` +
        `Doctor: ${appointment.doctor.name}\n` +
        `Date: ${format(parseISO(appointment.date.toISOString().slice(0, 10)), "dd MMMM yyyy")}\n` +
        `Time: ${appointment.startTime}`,
    });
  },
  { connection: redisConnection },
);

reminderWorker.on("failed", (job, err) => {
  console.error(`Reminder job ${job?.id} failed:`, err);
});
