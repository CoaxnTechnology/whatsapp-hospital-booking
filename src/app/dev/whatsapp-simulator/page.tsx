import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Stethoscope,
  CalendarDays,
  Users,
  UserCog,
  Settings,
  MessageCircle,
  Building2,
} from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { listHospitals } from "@/lib/services/hospital.service";
import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { WhatsAppSimulator } from "./whatsapp-simulator";

export default async function WhatsAppSimulatorPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const isSuperAdmin = session.user.role === "SUPER_ADMIN";

  const hospitals = isSuperAdmin
    ? (await listHospitals()).map((h) => ({ id: h.id, name: h.name }))
    : [{ id: session.user.hospitalId!, name: session.user.hospitalName ?? "Your hospital" }];

  let navItems: NavItem[];
  let title: string;
  let logoUrl: string | null | undefined;

  if (isSuperAdmin) {
    navItems = [
      { href: "/super-admin", label: "Overview", icon: <LayoutDashboard className="size-4" /> },
      { href: "/super-admin/hospitals", label: "Hospitals", icon: <Building2 className="size-4" /> },
      { href: "/super-admin/whatsapp", label: "WhatsApp Monitoring", icon: <MessageCircle className="size-4" /> },
      { href: "/dev/whatsapp-simulator", label: "WhatsApp Simulator", icon: <MessageCircle className="size-4" /> },
    ];
    title = "Super Admin";
    logoUrl = null;
  } else {
    const hospital = session.user.hospitalId
      ? await prisma.hospital.findUnique({
          where: { id: session.user.hospitalId },
          select: { logoUrl: true },
        })
      : null;
    const isAdmin = session.user.role === "HOSPITAL_ADMIN";
    navItems = [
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
    title = session.user.hospitalName ?? "Hospital";
    logoUrl = hospital?.logoUrl;
  }

  return (
    <AppShell
      navItems={navItems}
      title={title}
      logoUrl={logoUrl}
      userName={session.user.name ?? ""}
      userRole={session.user.role}
    >
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-1 text-xl font-semibold">WhatsApp Simulator</h1>
        <p className="mb-4 text-sm text-muted-foreground">
          Test the full booking conversation without a Meta WhatsApp account — this runs through the exact
          same conversation engine and appointment logic the real webhook uses.
        </p>
        <WhatsAppSimulator hospitals={hospitals} canChooseHospital={isSuperAdmin} />
      </div>
    </AppShell>
  );
}
