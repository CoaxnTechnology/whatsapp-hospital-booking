import Link from "next/link";
import { Building2 } from "lucide-react";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { NavLinks } from "@/components/layout/nav-links";

// `icon` is a pre-rendered element (e.g. <LayoutDashboard className="size-4" />),
// not the component reference itself — a bare component/function can't cross
// the server->client boundary into NavLinks, only already-created JSX can.
export type NavItem = { href: string; label: string; icon: React.ReactNode };

export function AppShell({
  navItems,
  title,
  userName,
  userRole,
  children,
}: {
  navItems: NavItem[];
  title: string;
  userName: string;
  userRole: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-muted/20 p-4 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2 text-lg font-semibold">
          <Building2 className="size-5" />
          {title}
        </Link>
        <NavLinks items={navItems} />
      </aside>
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b px-6">
          <div className="text-sm text-muted-foreground">
            {userName} · <span className="uppercase">{userRole.replace("_", " ")}</span>
          </div>
          <SignOutButton />
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
