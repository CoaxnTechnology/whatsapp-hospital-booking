import { withTenant } from "@/lib/db/tenant";
import { nowInTimezone } from "@/lib/timezone";

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

/** YYYY-MM-DD, matching how dates are stored/compared here (UTC-anchored midnight). */
function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export type Slot = { startTime: string; endTime: string };

/**
 * Pure function: carves a doctor's working window (minus any break) into
 * fixed-length consultation slots. No DB access, so it's trivially unit
 * testable and reusable by both the slot-listing query and the atomic
 * booking transaction's revalidation step.
 */
export function carveSlots(
  startTime: string,
  endTime: string,
  consultationDuration: number,
  breakStart?: string | null,
  breakEnd?: string | null,
): Slot[] {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  const bStart = breakStart ? toMinutes(breakStart) : null;
  const bEnd = breakEnd ? toMinutes(breakEnd) : null;

  const slots: Slot[] = [];
  for (let t = start; t + consultationDuration <= end; t += consultationDuration) {
    const slotEnd = t + consultationDuration;
    const overlapsBreak = bStart !== null && bEnd !== null && t < bEnd && slotEnd > bStart;
    if (!overlapsBreak) {
      slots.push({ startTime: toHHMM(t), endTime: toHHMM(slotEnd) });
    }
  }
  return slots;
}

/**
 * Available slots for one doctor on one date: that weekday's schedule,
 * minus unavailable-date overrides, minus already-booked (non-cancelled)
 * appointments, minus times already in the past if the date is today.
 */
export async function getAvailableSlots(
  hospitalId: string,
  doctorId: string,
  date: string, // YYYY-MM-DD
): Promise<Slot[]> {
  return withTenant(hospitalId, async (tx) => {
    const [doctor, hospital] = await Promise.all([
      tx.doctor.findFirst({ where: { id: doctorId, hospitalId } }),
      tx.hospital.findUnique({ where: { id: hospitalId }, select: { timezone: true } }),
    ]);
    if (!doctor || doctor.status !== "ACTIVE") return [];

    const target = new Date(`${date}T00:00:00.000Z`);
    const weekday = target.getUTCDay();

    const isUnavailable = await tx.doctorUnavailableDate.findFirst({
      where: { doctorId, unavailableDate: target },
    });
    if (isUnavailable) return [];

    const schedules = await tx.doctorSchedule.findMany({ where: { doctorId, weekday } });
    if (schedules.length === 0) return [];

    const allSlots = schedules.flatMap((s) =>
      carveSlots(s.startTime, s.endTime, doctor.consultationDuration, s.breakStart, s.breakEnd),
    );

    const booked = await tx.appointment.findMany({
      where: { doctorId, date: target, status: { not: "CANCELLED" } },
      select: { startTime: true },
    });
    const bookedTimes = new Set(booked.map((b) => b.startTime));

    const { dateKey: todayKey, minutes: nowMinutes } = nowInTimezone(hospital?.timezone ?? "UTC");
    const isToday = date === todayKey;

    return allSlots.filter((s) => {
      if (bookedTimes.has(s.startTime)) return false;
      if (isToday && toMinutes(s.startTime) <= nowMinutes) return false;
      return true;
    });
  });
}

/** Next `daysAhead` dates (YYYY-MM-DD) on which this doctor has at least one open slot. */
export async function getAvailableDates(
  hospitalId: string,
  doctorId: string,
  daysAhead = 30,
): Promise<string[]> {
  const hospital = await withTenant(hospitalId, (tx) =>
    tx.hospital.findUnique({ where: { id: hospitalId }, select: { timezone: true } }),
  );
  const { dateKey: todayKey } = nowInTimezone(hospital?.timezone ?? "UTC");
  const start = new Date(`${todayKey}T00:00:00.000Z`);

  const dates: string[] = [];
  for (let i = 0; i < daysAhead; i++) {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    const key = dateKey(d);
    const slots = await getAvailableSlots(hospitalId, doctorId, key);
    if (slots.length > 0) dates.push(key);
  }
  return dates;
}
