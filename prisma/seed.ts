import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { withSuperAdminBypass, withTenant } from "@/lib/db/tenant";

async function main() {
  const superAdminPassword = await bcrypt.hash("SuperAdmin@123", 10);
  await withSuperAdminBypass((tx) =>
    tx.user.upsert({
      where: { email: "superadmin@platform.test" },
      update: {},
      create: {
        name: "Platform Super Admin",
        email: "superadmin@platform.test",
        passwordHash: superAdminPassword,
        role: "SUPER_ADMIN",
      },
    }),
  );

  const hospital = await withSuperAdminBypass((tx) =>
    tx.hospital.upsert({
      where: { id: "00000000-0000-0000-0000-000000000001" },
      update: {},
      create: {
        id: "00000000-0000-0000-0000-000000000001",
        name: "ABC Hospital",
        address: "123 MG Road, Bengaluru",
        contactPerson: "Priya Nair",
        email: "contact@abchospital.test",
        phone: "+919900011122",
        timezone: "Asia/Kolkata",
        status: "ACTIVE",
        subscriptionStatus: "TRIAL",
      },
    }),
  );

  const adminPassword = await bcrypt.hash("HospitalAdmin@123", 10);
  const receptionistPassword = await bcrypt.hash("Receptionist@123", 10);

  await withTenant(hospital.id, async (tx) => {
    await tx.user.upsert({
      where: { email: "admin@abchospital.test" },
      update: {},
      create: {
        hospitalId: hospital.id,
        name: "Priya Nair",
        email: "admin@abchospital.test",
        passwordHash: adminPassword,
        role: "HOSPITAL_ADMIN",
      },
    });

    await tx.user.upsert({
      where: { email: "reception@abchospital.test" },
      update: {},
      create: {
        hospitalId: hospital.id,
        name: "Front Desk",
        email: "reception@abchospital.test",
        passwordHash: receptionistPassword,
        role: "RECEPTIONIST",
      },
    });

    const drSharma = await tx.doctor.upsert({
      where: { id: "00000000-0000-0000-0000-000000000011" },
      update: {},
      create: {
        id: "00000000-0000-0000-0000-000000000011",
        hospitalId: hospital.id,
        name: "Dr. Rahul Sharma",
        specialization: "General Physician",
        consultationDuration: 15,
        fee: 500,
        status: "ACTIVE",
      },
    });

    const drMehta = await tx.doctor.upsert({
      where: { id: "00000000-0000-0000-0000-000000000012" },
      update: {},
      create: {
        id: "00000000-0000-0000-0000-000000000012",
        hospitalId: hospital.id,
        name: "Dr. Neha Mehta",
        specialization: "Pediatrics",
        consultationDuration: 20,
        fee: 600,
        status: "ACTIVE",
      },
    });

    for (const doctor of [drSharma, drMehta]) {
      await tx.doctorSchedule.deleteMany({ where: { doctorId: doctor.id } });
      // Monday–Saturday, 09:00–17:00 with a 13:00–14:00 lunch break.
      for (let weekday = 1; weekday <= 6; weekday++) {
        await tx.doctorSchedule.create({
          data: {
            hospitalId: hospital.id,
            doctorId: doctor.id,
            weekday,
            startTime: "09:00",
            endTime: "17:00",
            breakStart: "13:00",
            breakEnd: "14:00",
          },
        });
      }
    }
  });

  console.log("Seed complete.");
  console.log("  Super Admin:    superadmin@platform.test / SuperAdmin@123");
  console.log("  Hospital Admin: admin@abchospital.test / HospitalAdmin@123");
  console.log("  Receptionist:   reception@abchospital.test / Receptionist@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
