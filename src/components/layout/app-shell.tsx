import Link from "next/link";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { NavLinks } from "@/components/layout/nav-links";
import { HospitalLogo } from "@/components/dashboard/hospital-logo";

// `icon` is a pre-rendered element (e.g. <LayoutDashboard className="size-4" />),
// not the component reference itself — a bare component/function can't cross
// the server->client boundary into NavLinks, only already-created JSX can.
export type NavItem = { href: string; label: string; icon: React.ReactNode };

export function AppShell({
  navItems,
  title,
  logoUrl,
  userName,
  userRole,
  children,
}: {
  navItems: NavItem[];
  title: string;
  logoUrl?: string | null;
  userName: string;
  userRole: string;
  children: React.ReactNode;
}) {
  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar p-4 text-sidebar-foreground md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2 text-lg font-semibold">
          <HospitalLogo logoUrl={logoUrl} size={32} className="bg-sidebar-primary text-sidebar-primary-foreground" />
          {title}
        </Link>
        <NavLinks items={navItems} />
      </aside>
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b bg-card px-6">
          <div className="flex items-center gap-2.5 text-sm">
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {initials || "?"}
            </span>
            <span className="font-medium">{userName}</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {userRole.replace("_", " ")}
            </span>
          </div>
          <SignOutButton />
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
