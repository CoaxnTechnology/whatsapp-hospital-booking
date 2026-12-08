import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Stethoscope,
  CalendarDays,
  Users,
  UserCog,
  Settings,
  MessageCircle,
} from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { isHospitalOperational } from "@/lib/services/hospital-access";
import { AppShell, type NavItem } from "@/components/layout/app-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "SUPER_ADMIN") redirect("/super-admin");

  const hospital = session.user.hospitalId
    ? await prisma.hospital.findUnique({
        where: { id: session.user.hospitalId },
        select: { status: true, subscriptionStatus: true, trialEndsAt: true, subscriptionEndsAt: true, logoUrl: true },
      })
    : null;
  if (!hospital || !isHospitalOperational(hospital)) {
    return <main className="mx-auto max-w-xl p-8 text-center">Hospital account is suspended or its subscription has expired. Please contact the Super Admin.</main>;
  }

  const isAdmin = session.user.role === "HOSPITAL_ADMIN";

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="size-4" /> },
    { href: "/dashboard/appointments", label: "Appointments", icon: <CalendarDays className="size-4" /> },
    { href: "/dashboard/patients", label: "Patients", icon: <Users className="size-4" /> },
    ...(isAdmin
      ? [
          { href: "/dashboard/doctors", label: "Doctors", icon: <Stethoscope className="size-4" /> },
          { href: "/dashboard/users", label: "Staff Users", icon: <UserCog className="size-4" /> },
          { href: "/dashboard/settings", label: "Hospital Settings", icon: <Settings className="size-4" /> },
        ]
      : []),
    { href: "/dev/whatsapp-simulator", label: "WhatsApp Simulator", icon: <MessageCircle className="size-4" /> },
  ];

  return (
    <AppShell
      navItems={navItems}
      title={session.user.hospitalName ?? "Hospital"}
      logoUrl={hospital.logoUrl}
      userName={session.user.name ?? ""}
      userRole={session.user.role}
    >
      {children}
    </AppShell>
  );
}
