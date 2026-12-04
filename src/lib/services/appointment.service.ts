import { format } from "date-fns";
import { Prisma } from "@/generated/prisma/client";
import type { AppointmentSource, AppointmentStatus } from "@/generated/prisma/enums";
import { withTenant } from "@/lib/db/tenant";
import { findOrCreatePatient, findPatientByMobile } from "@/lib/services/patient.service";
import { carveSlots } from "@/lib/services/slot.service";
import { zonedTimeToUtc } from "@/lib/timezone";
import { scheduleAppointmentReminders, cancelAppointmentReminders } from "@/lib/queue/queues";
import { notifyAppointmentCompleted, notifyAppointmentRescheduled, notifyAppointmentCancelled } from "@/lib/whatsapp/notify";

function slotStartDateTime(date: Date, startTime: string, timezone: string): Date {
  return zonedTimeToUtc(date.toISOString().slice(0, 10), startTime, timezone);
}

export class SlotUnavailableError extends Error {
  constructor() {
    super("That slot was just booked by someone else — please pick another time.");
    this.name = "SlotUnavailableError";
  }
}

export class AppointmentNotDueError extends Error {
  constructor(startsAt: Date) {
    super(`This appointment hasn't started yet — status can be updated from ${format(startsAt, "h:mm a 'on' d MMM")}.`);
    this.name = "AppointmentNotDueError";
  }
}

const STATUSES_REQUIRING_APPOINTMENT_TO_HAVE_STARTED: AppointmentStatus[] = ["ARRIVED", "COMPLETED", "NO_SHOW"];

function generateBookingReference(hospitalName: string): string {
  const prefix =
    hospitalName
      .replace(/[^a-zA-Z]/g, "")
      .toUpperCase()
      .slice(0, 3) || "APT";
  const suffix = Date.now().toString(36).toUpperCase().slice(-6);
  return `${prefix}${suffix}`;
}

function isUniqueConstraintViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

type BookInput = {
  hospitalId: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  patientName: string;
  patientMobile: string;
  patientAge?: number;
  patientGender?: string;
  source: AppointmentSource;
  notes?: string;
};

/**
 * Atomically reserves a slot and creates the appointment. The DB's partial
 * unique index on (doctorId, date, startTime) WHERE status <> 'CANCELLED' is
 * the actual source of truth for "no double booking" — this re-checks first
 * for a friendly error, then lets the insert's constraint violation (if two
 * requests race) surface as SlotUnavailableError instead of a raw DB error.
 */
export async function bookAppointment(input: BookInput) {
  const { appointment, timezone } = await withTenant(input.hospitalId, async (tx) => {
    const doctor = await tx.doctor.findFirst({
      where: { id: input.doctorId, hospitalId: input.hospitalId, status: "ACTIVE" },
    });
    if (!doctor) throw new Error("Doctor not found or inactive");

    const date = new Date(`${input.date}T00:00:00.000Z`);

    const alreadyBooked = await tx.appointment.findFirst({
      where: { doctorId: doctor.id, date, startTime: input.startTime, status: { not: "CANCELLED" } },
    });
    if (alreadyBooked) throw new SlotUnavailableError();

    const schedules = await tx.doctorSchedule.findMany({
      where: { doctorId: doctor.id, weekday: date.getUTCDay() },
    });
    const validSlot = schedules
      .flatMap((s) => carveSlots(s.startTime, s.endTime, doctor.consultationDuration, s.breakStart, s.breakEnd))
      .find((s) => s.startTime === input.startTime);
    if (!validSlot) throw new Error("That is not a valid slot for this doctor");

    const patient = await findOrCreatePatient(tx, input.hospitalId, {
      name: input.patientName,
      mobileNumber: input.patientMobile,
      age: input.patientAge,
      gender: input.patientGender,
    });

    const hospital = await tx.hospital.findUniqueOrThrow({ where: { id: input.hospitalId } });

    try {
      const appointment = await tx.appointment.create({
        data: {
          hospitalId: input.hospitalId,
          patientId: patient.id,
          doctorId: doctor.id,
          date,
          startTime: validSlot.startTime,
          endTime: validSlot.endTime,
          bookingReference: generateBookingReference(hospital.name),
          source: input.source,
          status: "CONFIRMED",
          notes: input.notes,
        },
        include: { doctor: true, patient: true },
      });

      await tx.appointmentStatusHistory.create({
        data: {
          hospitalId: input.hospitalId,
          appointmentId: appointment.id,
          previousStatus: null,
          newStatus: "CONFIRMED",
          changedByLabel: input.source === "WHATSAPP" ? "patient" : "receptionist",
        },
      });

      return { appointment, timezone: hospital.timezone };
    } catch (error) {
      if (isUniqueConstraintViolation(error)) throw new SlotUnavailableError();
      throw error;
    }
  });

  // Redis I/O belongs outside the DB transaction above.
  await scheduleAppointmentReminders({
    hospitalId: input.hospitalId,
    appointmentId: appointment.id,
    appointmentStartsAt: slotStartDateTime(appointment.date, appointment.startTime, timezone),
  });

  return appointment;
}

export async function rescheduleAppointment(
  hospitalId: string,
  appointmentId: string,
  newDate: string,
  newStartTime: string,
  options: { notifyPatient?: boolean } = {},
) {
  // Defaults to true for dashboard-initiated reschedules (no chat reply of
  // their own to carry the news). The WhatsApp-flow reschedule passes
  // false, since it already sends this exact message as part of its own
  // conversation turn — notifying here too would double-send it.
  const notifyPatient = options.notifyPatient ?? true;
  const { appointment: updated, timezone, hospitalName, fromDate, fromStartTime } = await withTenant(hospitalId, async (tx) => {
    const appointment = await tx.appointment.findFirst({ where: { id: appointmentId, hospitalId } });
    if (!appointment) throw new Error("Appointment not found");
    if (appointment.status === "CANCELLED" || appointment.status === "COMPLETED") {
      throw new Error("This appointment can no longer be rescheduled");
    }
    // Captured before the update below overwrites them — needed so the
    // dashboard-triggered WhatsApp notification can show "from -> to".
    const fromDate = appointment.date.toISOString().slice(0, 10);
    const fromStartTime = appointment.startTime;

    const [doctor, hospital] = await Promise.all([
      tx.doctor.findUniqueOrThrow({ where: { id: appointment.doctorId } }),
      tx.hospital.findUniqueOrThrow({ where: { id: hospitalId } }),
    ]);
    const date = new Date(`${newDate}T00:00:00.000Z`);

    const alreadyBooked = await tx.appointment.findFirst({
      where: {
        doctorId: doctor.id,
        date,
        startTime: newStartTime,
        status: { not: "CANCELLED" },
        id: { not: appointmentId },
      },
    });
    if (alreadyBooked) throw new SlotUnavailableError();

    const schedules = await tx.doctorSchedule.findMany({
      where: { doctorId: doctor.id, weekday: date.getUTCDay() },
    });
    const validSlot = schedules
      .flatMap((s) => carveSlots(s.startTime, s.endTime, doctor.consultationDuration, s.breakStart, s.breakEnd))
      .find((s) => s.startTime === newStartTime);
    if (!validSlot) throw new Error("That is not a valid slot for this doctor");

    try {
      // Reserving the new slot and releasing the old one is one write to the
      // same row inside this transaction — there's no window where both or
      // neither slot is held.
      const appointment = await tx.appointment.update({
        where: { id: appointmentId },
        data: { date, startTime: validSlot.startTime, endTime: validSlot.endTime },
        include: { doctor: true, patient: true },
      });
      return { appointment, timezone: hospital.timezone, hospitalName: hospital.name, fromDate, fromStartTime };
    } catch (error) {
      if (isUniqueConstraintViolation(error)) throw new SlotUnavailableError();
      throw error;
    }
  });

  await cancelAppointmentReminders(appointmentId);
  await scheduleAppointmentReminders({
    hospitalId,
    appointmentId: updated.id,
    appointmentStartsAt: slotStartDateTime(updated.date, updated.startTime, timezone),
  });

  if (notifyPatient) {
    // Best-effort — a WhatsApp delivery failure shouldn't fail the
    // reschedule itself, which already succeeded in the DB above.
    notifyAppointmentRescheduled({
      hospitalId,
      hospitalName,
      patientMobile: updated.patient.mobileNumber,
      doctorName: updated.doctor.name,
      fromDate,
      fromStartTime,
      date: updated.date.toISOString().slice(0, 10),
      startTime: updated.startTime,
      patientName: updated.patient.name,
      bookingReference: updated.bookingReference,
    }).catch((error) => console.error("Failed to send appointment-rescheduled WhatsApp notification:", error));
  }

  return updated;
}

export async function updateAppointmentStatus(
  hospitalId: string,
  appointmentId: string,
  newStatus: AppointmentStatus,
  actor: { userId?: string; label?: string },
  options: { notifyPatient?: boolean } = {},
) {
  // Defaults to true for dashboard-initiated cancellations (no chat reply of
  // their own to carry the news). The WhatsApp-flow cancel passes false,
  // since it already sends the cancelled message itself.
  const notifyPatient = options.notifyPatient ?? true;
  const updated = await withTenant(hospitalId, async (tx) => {
    const appointment = await tx.appointment.findFirst({ where: { id: appointmentId, hospitalId } });
    if (!appointment) throw new Error("Appointment not found");

    if (STATUSES_REQUIRING_APPOINTMENT_TO_HAVE_STARTED.includes(newStatus)) {
      const hospital = await tx.hospital.findUniqueOrThrow({ where: { id: hospitalId } });
      const startsAt = slotStartDateTime(appointment.date, appointment.startTime, hospital.timezone);
      if (new Date() < startsAt) throw new AppointmentNotDueError(startsAt);
    }

    const updated = await tx.appointment.update({
      where: { id: appointmentId },
      data: { status: newStatus },
      include: { doctor: true, patient: true },
    });

    await tx.appointmentStatusHistory.create({
      data: {
        hospitalId,
        appointmentId,
        previousStatus: appointment.status,
        newStatus,
        changedById: actor.userId,
        changedByLabel: actor.label ?? (actor.userId ? undefined : "patient"),
      },
    });

    const hospital =
      newStatus === "COMPLETED" || newStatus === "CANCELLED"
        ? await tx.hospital.findUniqueOrThrow({ where: { id: hospitalId } })
        : null;

    return { updated, hospitalName: hospital?.name };
  });

  if (newStatus === "CANCELLED" || newStatus === "COMPLETED" || newStatus === "NO_SHOW") {
    await cancelAppointmentReminders(appointmentId);
  }

  // WhatsApp delivery is best-effort — a failure here shouldn't fail the
  // status-update action itself (it already succeeded in the DB above).
  if (newStatus === "COMPLETED" && updated.hospitalName) {
    notifyAppointmentCompleted({
      hospitalId,
      hospitalName: updated.hospitalName,
      patientMobile: updated.updated.patient.mobileNumber,
      doctorName: updated.updated.doctor.name,
      date: updated.updated.date.toISOString().slice(0, 10),
      startTime: updated.updated.startTime,
    }).catch((error) => console.error("Failed to send appointment-completed WhatsApp notification:", error));
  }

  if (newStatus === "CANCELLED" && notifyPatient && updated.hospitalName) {
    notifyAppointmentCancelled({
      hospitalId,
      patientMobile: updated.updated.patient.mobileNumber,
    }).catch((error) => console.error("Failed to send appointment-cancelled WhatsApp notification:", error));
  }

  return updated.updated;
}

export async function cancelAppointment(
  hospitalId: string,
  appointmentId: string,
  actor: { userId?: string; label?: string },
  options: { notifyPatient?: boolean } = {},
) {
  return updateAppointmentStatus(hospitalId, appointmentId, "CANCELLED", actor, options);
}

type AppointmentFilters = {
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  doctorId?: string;
  status?: AppointmentStatus;
  search?: string; // patient name or mobile
};

function buildAppointmentWhere(hospitalId: string, filters: AppointmentFilters): Prisma.AppointmentWhereInput {
  const where: Prisma.AppointmentWhereInput = { hospitalId };
  if (filters.date) where.date = new Date(`${filters.date}T00:00:00.000Z`);
  if (filters.dateFrom || filters.dateTo) {
    where.date = {
      ...(filters.dateFrom ? { gte: new Date(`${filters.dateFrom}T00:00:00.000Z`) } : {}),
      ...(filters.dateTo ? { lte: new Date(`${filters.dateTo}T00:00:00.000Z`) } : {}),
    };
  }
  if (filters.doctorId) where.doctorId = filters.doctorId;
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    where.patient = {
      OR: [
        { name: { contains: filters.search, mode: "insensitive" } },
        { mobileNumber: { contains: filters.search } },
      ],
    };
  }
  return where;
}

export async function listAppointments(hospitalId: string, filters: AppointmentFilters = {}) {
  return withTenant(hospitalId, (tx) => {
    const where = buildAppointmentWhere(hospitalId, filters);
    return tx.appointment.findMany({
      where,
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      include: { doctor: true, patient: true },
    });
  });
}

const DEFAULT_PAGE_SIZE = 20;

export async function listAppointmentsPaginated(
  hospitalId: string,
  filters: AppointmentFilters = {},
  pagination: { page?: number; pageSize?: number } = {},
) {
  const page = Math.max(1, pagination.page ?? 1);
  const pageSize = pagination.pageSize ?? DEFAULT_PAGE_SIZE;

  return withTenant(hospitalId, async (tx) => {
    const where = buildAppointmentWhere(hospitalId, filters);
    const [items, total] = await Promise.all([
      tx.appointment.findMany({
        where,
        orderBy: [{ date: "asc" }, { startTime: "asc" }],
        include: { doctor: true, patient: true },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      tx.appointment.count({ where }),
    ]);
    return { items, total, page, pageSize };
  });
}

/** Daily appointment counts for the last `days` days (inclusive of today), for a trend chart. */
/** Appointment volume for the last `days` days (today inclusive, looking back). */
export async function getAppointmentTrend(hospitalId: string, days = 14) {
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z");
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  return withTenant(hospitalId, async (tx) => {
    const rows = await tx.appointment.findMany({
      where: { hospitalId, date: { gte: start, lte: today }, status: { not: "CANCELLED" } },
      select: { date: true },
    });

    const counts = new Map<string, number>();
    for (const row of rows) {
      const key = row.date.toISOString().slice(0, 10);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    const series: { date: string; count: number }[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setUTCDate(d.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      series.push({ date: key, count: counts.get(key) ?? 0 });
    }
    return series;
  });
}

export async function getDashboardSummary(hospitalId: string, date: string) {
  return withTenant(hospitalId, async (tx) => {
    const target = new Date(`${date}T00:00:00.000Z`);
    const appointments = await tx.appointment.findMany({ where: { hospitalId, date: target } });
    const byStatus = (status: AppointmentStatus) => appointments.filter((a) => a.status === status).length;
    return {
      total: appointments.length,
      confirmed: byStatus("CONFIRMED"),
      arrived: byStatus("ARRIVED"),
      completed: byStatus("COMPLETED"),
      cancelled: byStatus("CANCELLED"),
      noShow: byStatus("NO_SHOW"),
    };
  });
}

export async function getUpcomingAppointmentsForPatient(hospitalId: string, mobileNumber: string) {
  return withTenant(hospitalId, async (tx) => {
    const patient = await findPatientByMobile(tx, hospitalId, mobileNumber);
    if (!patient) return [];
    const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z");
    return tx.appointment.findMany({
      where: { hospitalId, patientId: patient.id, date: { gte: today }, status: { in: ["CONFIRMED", "ARRIVED"] } },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      include: { doctor: true, patient: true },
    });
  });
}
