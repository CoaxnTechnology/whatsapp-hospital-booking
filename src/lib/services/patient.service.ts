import type { Prisma } from "@/generated/prisma/client";
import { withTenant } from "@/lib/db/tenant";
import type { PatientInput } from "@/lib/validation/patient.schema";

type TenantClient = Prisma.TransactionClient;

export async function findOrCreatePatient(
  tx: TenantClient,
  hospitalId: string,
  data: { name: string; mobileNumber: string; age?: number; gender?: string },
) {
  return tx.patient.upsert({
    where: { hospitalId_mobileNumber: { hospitalId, mobileNumber: data.mobileNumber } },
    update: { name: data.name, age: data.age, gender: data.gender },
    create: {
      hospitalId,
      name: data.name,
      mobileNumber: data.mobileNumber,
      age: data.age,
      gender: data.gender,
    },
  });
}

export async function listPatients(hospitalId: string, search?: string) {
  return withTenant(hospitalId, (tx) =>
    tx.patient.findMany({
      where: search
        ? {
            hospitalId,
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { mobileNumber: { contains: search } },
            ],
          }
        : { hospitalId },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { appointments: true } } },
    }),
  );
}

export async function listPatientsPaginated(
  hospitalId: string,
  options: { page?: number; pageSize?: number; search?: string } = {},
) {
  const page = Math.max(1, options.page ?? 1);
  const pageSize = options.pageSize ?? 20;
  const where: Prisma.PatientWhereInput = options.search
    ? {
        hospitalId,
        OR: [
          { name: { contains: options.search, mode: "insensitive" } },
          { mobileNumber: { contains: options.search } },
        ],
      }
    : { hospitalId };

  return withTenant(hospitalId, async (tx) => {
    const [items, total] = await Promise.all([
      tx.patient.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { appointments: true } } },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      tx.patient.count({ where }),
    ]);
    return { items, total, page, pageSize };
  });
}

export async function getPatientWithAppointments(hospitalId: string, patientId: string) {
  return withTenant(hospitalId, (tx) =>
    tx.patient.findFirst({
      where: { id: patientId, hospitalId },
      include: {
        appointments: {
          orderBy: { date: "desc" },
          include: { doctor: true },
        },
      },
    }),
  );
}

export async function findPatientByMobile(tx: TenantClient, hospitalId: string, mobileNumber: string) {
  return tx.patient.findUnique({ where: { hospitalId_mobileNumber: { hospitalId, mobileNumber } } });
}

export async function updatePatient(hospitalId: string, patientId: string, input: PatientInput) {
  return withTenant(hospitalId, async (tx) => {
    const conflict = await tx.patient.findFirst({
      where: { hospitalId, mobileNumber: input.mobileNumber, NOT: { id: patientId } },
    });
    if (conflict) throw new Error("Another patient already uses this mobile number");

    return tx.patient.update({
      where: { id: patientId },
      data: {
        name: input.name,
        mobileNumber: input.mobileNumber,
        age: input.age ?? null,
        gender: input.gender || null,
      },
    });
  });
}
