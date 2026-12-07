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
  const trialEndsAt = new Date();
  trialEndsAt.setUTCDate(trialEndsAt.getUTCDate() + input.trialDays);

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
        subscriptionStatus: "TRIAL",
        trialEndsAt,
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

const SUBSCRIPTION_PERIOD_DAYS = 30;

/** Trial → first paid period, starting now (not from the trial's end date,
 *  so Super Admin can start billing immediately even mid-trial). */
export async function startHospitalSubscription(id: string) {
  const subscriptionEndsAt = new Date();
  subscriptionEndsAt.setUTCDate(subscriptionEndsAt.getUTCDate() + SUBSCRIPTION_PERIOD_DAYS);
  return prisma.hospital.update({
    where: { id },
    data: { subscriptionStatus: "ACTIVE", subscriptionEndsAt },
  });
}

/** Super Admin confirms a cash payment was received — extends one more
 *  month from whichever is later: the current period's end, or today (so a
 *  lapsed/expired hospital renewing doesn't get backdated days). */
export async function renewHospitalSubscription(id: string) {
  const hospital = await prisma.hospital.findUniqueOrThrow({ where: { id } });
  const now = new Date();
  const base = hospital.subscriptionEndsAt && hospital.subscriptionEndsAt > now ? hospital.subscriptionEndsAt : now;
  const subscriptionEndsAt = new Date(base);
  subscriptionEndsAt.setUTCDate(subscriptionEndsAt.getUTCDate() + SUBSCRIPTION_PERIOD_DAYS);
  return prisma.hospital.update({
    where: { id },
    data: { subscriptionStatus: "ACTIVE", subscriptionEndsAt },
  });
}

/** Super Admin confirms payment was NOT received for the period that just lapsed. */
export async function markHospitalSubscriptionExpired(id: string) {
  return prisma.hospital.update({ where: { id }, data: { subscriptionStatus: "EXPIRED" } });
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

export async function listHospitalsPaginated(options: { page?: number; pageSize?: number } = {}) {
  const page = Math.max(1, options.page ?? 1);
  const pageSize = options.pageSize ?? 20;

  const [items, total] = await Promise.all([
    prisma.hospital.findMany({
      orderBy: { createdAt: "desc" },
      include: { whatsappAccount: true, _count: { select: { doctors: true, appointments: true } } },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.hospital.count(),
  ]);
  return { items, total, page, pageSize };
}

/** Platform-wide daily appointment counts for the last `days` days, for a trend chart. */
/** Platform-wide appointment volume for the last `days` days (today inclusive, looking back). */
export async function getPlatformAppointmentTrend(days = 14) {
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z");
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  const rows = await withSuperAdminBypass((tx) =>
    tx.appointment.findMany({
      where: { date: { gte: start, lte: today }, status: { not: "CANCELLED" } },
      select: { date: true },
    }),
  );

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
}

/** Top hospitals by total appointment volume, for a platform leaderboard chart. */
export async function getTopHospitalsByAppointments(limit = 5) {
  const grouped = await withSuperAdminBypass((tx) =>
    tx.appointment.groupBy({
      by: ["hospitalId"],
      _count: { _all: true },
      orderBy: { _count: { hospitalId: "desc" } },
      take: limit,
    }),
  );
  if (grouped.length === 0) return [];

  const hospitals = await prisma.hospital.findMany({
    where: { id: { in: grouped.map((g) => g.hospitalId) } },
    select: { id: true, name: true },
  });
  const nameById = new Map(hospitals.map((h) => [h.id, h.name]));

  return grouped.map((g) => ({
    hospitalId: g.hospitalId,
    name: nameById.get(g.hospitalId) ?? "Unknown",
    count: g._count._all,
  }));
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
