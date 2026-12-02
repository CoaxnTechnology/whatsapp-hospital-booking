import { redirect } from "next/navigation";
import { LayoutDashboard, Building2, MessageCircle } from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { AppShell, type NavItem } from "@/components/layout/app-shell";

const navItems: NavItem[] = [
  { href: "/super-admin", label: "Overview", icon: <LayoutDashboard className="size-4" /> },
  { href: "/super-admin/hospitals", label: "Hospitals", icon: <Building2 className="size-4" /> },
  { href: "/super-admin/whatsapp", label: "WhatsApp Monitoring", icon: <MessageCircle className="size-4" /> },
];

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "SUPER_ADMIN") redirect("/dashboard");

  return (
    <AppShell navItems={navItems} title="Super Admin" userName={session.user.name ?? ""} userRole={session.user.role}>
      {children}
    </AppShell>
  );
}
