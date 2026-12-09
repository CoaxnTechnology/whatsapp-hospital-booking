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
    <div className="flex min-h-screen w-full min-w-0 bg-muted/30">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar p-4 text-sidebar-foreground md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2 text-lg font-semibold">
          <HospitalLogo logoUrl={logoUrl} size={32} className="bg-sidebar-primary text-sidebar-primary-foreground" />
          {title}
        </Link>
        <NavLinks items={navItems} />
      </aside>
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="flex min-h-14 items-center justify-between gap-3 border-b bg-card px-3 py-2 sm:px-5 md:h-14 md:px-6 md:py-0">
          <div className="flex min-w-0 items-center gap-2.5 text-sm">
            <Link href="/" className="flex min-w-0 items-center gap-2 md:hidden">
              <HospitalLogo logoUrl={logoUrl} size={30} className="shrink-0 bg-primary text-primary-foreground" />
              <span className="max-w-[34vw] truncate font-semibold">{title}</span>
            </Link>
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {initials || "?"}
            </span>
            <span className="hidden max-w-[25vw] truncate font-medium sm:inline sm:max-w-none">{userName}</span>
            <span className="hidden text-muted-foreground sm:inline">·</span>
            <span className="hidden text-xs font-medium tracking-wide text-muted-foreground uppercase sm:inline">
              {userRole.replace("_", " ")}
            </span>
          </div>
          <SignOutButton />
        </header>
        <div className="border-b bg-card md:hidden">
          <NavLinks items={navItems} mobile />
        </div>
        <main className="min-w-0 flex-1 p-3 pb-6 sm:p-5 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
