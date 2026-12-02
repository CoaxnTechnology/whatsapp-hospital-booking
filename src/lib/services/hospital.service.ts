import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { withSuperAdminBypass } from "@/lib/db/tenant";
import type { HospitalInput, HospitalWithAdminInput } from "@/lib/validation/hospital.schema";

// `hospitals` carries no hospitalId and has no RLS policy of its own — it's
// the one genuinely global table, managed only by the Super Admin — so
// these reads/writes use the plain client, no tenant/bypass wrapper needed.

export async function listHospitals() {
  return prisma.hospital.findMany({
    orderBy: { createdAt: "desc" },
    include: { whatsappAccount: true, _count: { select: { doctors: true, appointments: true } } },
  });
}

export async function getHospitalById(id: string) {
  return prisma.hospital.findUnique({
    where: { id },
    include: { whatsappAccount: true },
  });
}

export async function createHospitalWithAdmin(input: HospitalWithAdminInput) {
  const passwordHash = await bcrypt.hash(input.adminPassword, 10);

  // User rows ARE tenant-scoped (RLS), and the hospital doesn't exist yet,
  // so this one-time bootstrap (hospital + its first admin user) is an
  // audited bypass call site, not the normal path for creating hospital users.
  return withSuperAdminBypass((tx) =>
    tx.hospital.create({
      data: {
        name: input.name,
        address: input.address || null,
        contactPerson: input.contactPerson || null,
        email: input.email || null,
        phone: input.phone || null,
        logoUrl: input.logoUrl || null,
        timezone: input.timezone,
        users: {
          create: {
            name: input.adminName,
            email: input.adminEmail.toLowerCase(),
            passwordHash,
            role: "HOSPITAL_ADMIN",
          },
        },
      },
      include: { users: true },
    }),
  );
}

export async function updateHospital(id: string, input: HospitalInput) {
  return prisma.hospital.update({
    where: { id },
    data: {
      name: input.name,
      address: input.address || null,
      contactPerson: input.contactPerson || null,
      email: input.email || null,
      phone: input.phone || null,
      logoUrl: input.logoUrl || null,
      timezone: input.timezone,
    },
  });
}

export async function setHospitalStatus(id: string, status: "ACTIVE" | "SUSPENDED" | "DEACTIVATED") {
  return prisma.hospital.update({ where: { id }, data: { status } });
}

export async function getPlatformMetrics() {
  const startOfMonth = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));

  const [
    totalHospitals,
    activeHospitals,
    suspendedHospitals,
    totalAppointments,
    totalDoctors,
    totalPatients,
    hospitalsThisMonth,
  ] = await Promise.all([
    prisma.hospital.count(),
    prisma.hospital.count({ where: { status: "ACTIVE" } }),
    prisma.hospital.count({ where: { status: "SUSPENDED" } }),
    withSuperAdminBypass((tx) => tx.appointment.count()),
    withSuperAdminBypass((tx) => tx.doctor.count()),
    withSuperAdminBypass((tx) => tx.patient.count()),
    prisma.hospital.count({ where: { createdAt: { gte: startOfMonth } } }),
  ]);
  return {
    totalHospitals,
    activeHospitals,
    suspendedHospitals,
    totalAppointments,
    totalDoctors,
    totalPatients,
    hospitalsThisMonth,
  };
}

export async function listWhatsappConnections() {
  const hospitals = await prisma.hospital.findMany({
    select: {
      id: true,
      name: true,
      status: true,
      subscriptionStatus: true,
      whatsappAccount: {
        select: {
          phoneNumber: true,
          phoneNumberId: true,
          status: true,
          lastConnectedAt: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const messageCounts = await withSuperAdminBypass((tx) =>
    tx.whatsappMessage.groupBy({ by: ["hospitalId"], _count: { _all: true } }),
  );
  const countByHospital = new Map(messageCounts.map((m) => [m.hospitalId, m._count._all]));

  return hospitals.map((h) => ({ ...h, messageCount: countByHospital.get(h.id) ?? 0 }));
}
