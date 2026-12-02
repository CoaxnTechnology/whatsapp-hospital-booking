import { withTenant } from "@/lib/db/tenant";
import type { DoctorInput, ScheduleEntryInput, UnavailableDateInput } from "@/lib/validation/doctor.schema";

export async function listDoctors(hospitalId: string) {
  return withTenant(hospitalId, (tx) =>
    tx.doctor.findMany({
      where: { hospitalId },
      orderBy: { name: "asc" },
      include: { schedules: true, _count: { select: { appointments: true } } },
    }),
  );
}

export async function listDoctorsPaginated(
  hospitalId: string,
  options: { page?: number; pageSize?: number } = {},
) {
  const page = Math.max(1, options.page ?? 1);
  const pageSize = options.pageSize ?? 20;

  return withTenant(hospitalId, async (tx) => {
    const [items, total] = await Promise.all([
      tx.doctor.findMany({
        where: { hospitalId },
        orderBy: { name: "asc" },
        include: { schedules: true, _count: { select: { appointments: true } } },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      tx.doctor.count({ where: { hospitalId } }),
    ]);
    return { items, total, page, pageSize };
  });
}

export async function listActiveDoctors(hospitalId: string) {
  return withTenant(hospitalId, (tx) =>
    tx.doctor.findMany({ where: { hospitalId, status: "ACTIVE" }, orderBy: { name: "asc" } }),
  );
}

export async function getDoctorById(hospitalId: string, doctorId: string) {
  return withTenant(hospitalId, (tx) =>
    tx.doctor.findFirst({
      where: { id: doctorId, hospitalId },
      include: {
        schedules: true,
        unavailableDates: { orderBy: { unavailableDate: "asc" } },
        _count: { select: { appointments: true } },
      },
    }),
  );
}

export async function createDoctor(hospitalId: string, input: DoctorInput) {
  return withTenant(hospitalId, (tx) =>
    tx.doctor.create({
      data: {
        hospitalId,
        name: input.name,
        specialization: input.specialization,
        qualification: input.qualification || null,
        profileImageUrl: input.profileImageUrl || null,
        consultationDuration: input.consultationDuration,
        fee: input.fee ?? null,
      },
    }),
  );
}

export async function updateDoctor(hospitalId: string, doctorId: string, input: DoctorInput) {
  return withTenant(hospitalId, (tx) =>
    tx.doctor.update({
      where: { id: doctorId },
      data: {
        name: input.name,
        specialization: input.specialization,
        qualification: input.qualification || null,
        profileImageUrl: input.profileImageUrl || null,
        consultationDuration: input.consultationDuration,
        fee: input.fee ?? null,
      },
    }),
  );
}

export async function setDoctorStatus(hospitalId: string, doctorId: string, status: "ACTIVE" | "INACTIVE") {
  return withTenant(hospitalId, (tx) => tx.doctor.update({ where: { id: doctorId }, data: { status } }));
}

export async function replaceDoctorSchedule(
  hospitalId: string,
  doctorId: string,
  entries: ScheduleEntryInput[],
) {
  // Already inside withTenant's transaction, so these two run atomically
  // together without an extra nested $transaction (TransactionClient doesn't
  // expose one).
  return withTenant(hospitalId, async (tx) => {
    await tx.doctorSchedule.deleteMany({ where: { doctorId, hospitalId } });
    return tx.doctorSchedule.createMany({
      data: entries.map((e) => ({
        hospitalId,
        doctorId,
        weekday: e.weekday,
        startTime: e.startTime,
        endTime: e.endTime,
        breakStart: e.breakStart || null,
        breakEnd: e.breakEnd || null,
      })),
    });
  });
}

export async function addUnavailableDate(hospitalId: string, doctorId: string, input: UnavailableDateInput) {
  return withTenant(hospitalId, (tx) =>
    tx.doctorUnavailableDate.create({
      data: {
        hospitalId,
        doctorId,
        unavailableDate: new Date(input.unavailableDate),
        reason: input.reason || null,
      },
    }),
  );
}

export async function removeUnavailableDate(hospitalId: string, id: string) {
  return withTenant(hospitalId, (tx) => tx.doctorUnavailableDate.delete({ where: { id } }));
}
