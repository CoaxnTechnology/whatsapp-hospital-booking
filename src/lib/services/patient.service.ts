import type { Prisma } from "@/generated/prisma/client";
import { withTenant } from "@/lib/db/tenant";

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
