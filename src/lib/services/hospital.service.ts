import bcrypt from "bcryptjs";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db/prisma";
import { withSuperAdminBypass } from "@/lib/db/tenant";
import type { HospitalInput, HospitalWithAdminInput } from "@/lib/validation/hospital.schema";
import { getEffectiveSubscriptionStatus } from "@/lib/services/hospital-access";

// Served via /api/uploads/hospital-logos/[filename] (not Next's static /public
// handler) — Next.js only serves files that existed under public/ at build
// time, so anything written here after the server starts would 404.
const LOGO_DIR = path.join(process.cwd(), "uploads", "hospital-logos");
const LOGO_EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_LOGO_BYTES = 2 * 1024 * 1024;

/** Replaces the hospital's logo file on disk and points `logoUrl` at it. */
export async function saveHospitalLogo(hospitalId: string, file: File) {
  const ext = LOGO_EXT_BY_MIME[file.type];
  if (!ext) throw new Error("Logo must be a JPG, PNG, or WEBP image");
  if (file.size > MAX_LOGO_BYTES) throw new Error("Logo must be under 2MB");

  await mkdir(LOGO_DIR, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(LOGO_DIR, `${hospitalId}.${ext}`), buffer);

  // Clean up a stale file from a previous upload that used a different extension.
  for (const otherExt of new Set(Object.values(LOGO_EXT_BY_MIME))) {
    if (otherExt !== ext) await unlink(path.join(LOGO_DIR, `${hospitalId}.${otherExt}`)).catch(() => {});
  }

  const logoUrl = `/api/uploads/hospital-logos/${hospitalId}.${ext}?v=${Date.now()}`;
  await prisma.hospital.update({ where: { id: hospitalId }, data: { logoUrl } });
  return logoUrl;
}

export async function removeHospitalLogo(hospitalId: string) {
  for (const ext of new Set(Object.values(LOGO_EXT_BY_MIME))) {
    await unlink(path.join(LOGO_DIR, `${hospitalId}.${ext}`)).catch(() => {});
  }
  await prisma.hospital.update({ where: { id: hospitalId }, data: { logoUrl: null } });
}

/** Hospitals flagged for Super Admin attention: billing already expired, or due within this window. */
const ATTENTION_WINDOW_MS = 3 * 86_400_000;

function attentionPriority(
  hospital: { status: string; subscriptionStatus: string; trialEndsAt: Date | null; subscriptionEndsAt: Date | null },
  now: number,
): 0 | 1 | 2 {
  if (hospital.status !== "ACTIVE") return 2;
  if (getEffectiveSubscriptionStatus(hospital, new Date(now)) === "EXPIRED") return 0;
  const periodEndAt = hospital.subscriptionStatus === "TRIAL" ? hospital.trialEndsAt : hospital.subscriptionEndsAt;
  if (periodEndAt && periodEndAt.getTime() - now <= ATTENTION_WINDOW_MS) return 1;
  return 2;
}

// `hospitals` is a Super Admin-managed global table with no RLS policy.
// Lifecycle event rows are tenant-scoped and use the audited bypass helper.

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

// Logo is managed separately via saveHospitalLogo/removeHospitalLogo, so this
// never touches logoUrl — no profile form (web or mobile) submits that field,
// and doing so here would silently wipe an already-uploaded logo on every save.
export async function updateHospital(id: string, input: HospitalInput) {
  return prisma.hospital.update({
    where: { id },
    data: {
      name: input.name,
      address: input.address || null,
      contactPerson: input.contactPerson || null,
      email: input.email || null,
      phone: input.phone || null,
      timezone: input.timezone,
    },
  });
}

// id is nullable so the automated subscription-expiry worker (no human actor) can record events too.
type SuperAdminActor = { id: string | null; name?: string | null; email?: string | null };

function actorSnapshot(actor: SuperAdminActor) {
  return {
    actorUserId: actor.id,
    actorName: actor.name || "Super Admin",
    actorEmail: actor.email || "Unknown",
  };
}

export async function setHospitalStatus(
  id: string,
  status: "ACTIVE" | "SUSPENDED" | "DEACTIVATED",
  reason: string,
  actor: SuperAdminActor,
) {
  return withSuperAdminBypass(async (tx) => {
    const hospital = await tx.hospital.findUniqueOrThrow({ where: { id } });
    if (hospital.status === status) return hospital;

    const updated = await tx.hospital.update({ where: { id }, data: { status } });
    await tx.hospitalLifecycleEvent.create({
      data: {
        hospitalId: id,
        type: "ACCOUNT_STATUS_CHANGED",
        previousAccountStatus: hospital.status,
        accountStatus: status,
        subscriptionStatus: hospital.subscriptionStatus,
        reason,
        ...actorSnapshot(actor),
      },
    });
    return updated;
  });
}

function addOneMonth(date: Date) {
  const next = new Date(date);
  const day = next.getUTCDate();
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(day, lastDay));
  return next;
}

/** Records a real cash payment and starts or extends a one-month subscription. */
export async function recordHospitalPayment(
  id: string,
  payment: { notes: string },
  actor: SuperAdminActor,
) {
  const now = new Date();
  return withSuperAdminBypass(async (tx) => {
    const hospital = await tx.hospital.findUniqueOrThrow({ where: { id } });
    const periodStartedAt = hospital.subscriptionEndsAt && hospital.subscriptionEndsAt > now
      ? hospital.subscriptionEndsAt
      : now;
    const periodEndsAt = addOneMonth(periodStartedAt);

    const updated = await tx.hospital.update({
      where: { id },
      data: { subscriptionStatus: "ACTIVE", subscriptionEndsAt: periodEndsAt },
    });
    await tx.hospitalLifecycleEvent.create({
      data: {
        hospitalId: id,
        type: "SUBSCRIPTION_PAYMENT_RECORDED",
        previousSubscriptionStatus: hospital.subscriptionStatus,
        subscriptionStatus: "ACTIVE",
        paymentMethod: "CASH",
        reason: payment.notes,
        periodStartedAt,
        periodEndsAt,
        ...actorSnapshot(actor),
      },
    });
    return updated;
  });
}

/** Super Admin confirms payment was not received for the current period. */
export async function markHospitalSubscriptionExpired(id: string, reason: string, actor: SuperAdminActor) {
  return withSuperAdminBypass(async (tx) => {
    const hospital = await tx.hospital.findUniqueOrThrow({ where: { id } });
    if (hospital.subscriptionStatus === "EXPIRED") return hospital;

    const updated = await tx.hospital.update({ where: { id }, data: { subscriptionStatus: "EXPIRED" } });
    await tx.hospitalLifecycleEvent.create({
      data: {
        hospitalId: id,
        type: "SUBSCRIPTION_EXPIRED",
        previousSubscriptionStatus: hospital.subscriptionStatus,
        subscriptionStatus: "EXPIRED",
        reason,
        periodEndsAt: hospital.subscriptionEndsAt,
        ...actorSnapshot(actor),
      },
    });
    return updated;
  });
}

export async function listHospitalLifecycleEvents(id: string) {
  return withSuperAdminBypass((tx) =>
    tx.hospitalLifecycleEvent.findMany({ where: { hospitalId: id }, orderBy: { createdAt: "desc" }, take: 50 }),
  );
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

/** Expired/soon-to-expire hospitals are ranked first so Super Admin sees them without hunting through pages. */
export async function listHospitalsPaginated(options: { page?: number; pageSize?: number } = {}) {
  const page = Math.max(1, options.page ?? 1);
  const pageSize = options.pageSize ?? 20;
  const now = Date.now();

  const all = await prisma.hospital.findMany({
    orderBy: { createdAt: "desc" },
    include: { whatsappAccount: true, _count: { select: { doctors: true, appointments: true } } },
  });

  const ranked = all
    .map((hospital) => ({ hospital, priority: attentionPriority(hospital, now) }))
    .sort((a, b) => a.priority - b.priority);

  const total = ranked.length;
  const attentionCount = ranked.filter((r) => r.priority < 2).length;
  const items = ranked
    .slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize)
    .map((r) => ({ ...r.hospital, needsAttentionPriority: r.priority }));

  return { items, total, page, pageSize, attentionCount };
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
      trialEndsAt: true,
      subscriptionEndsAt: true,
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
