"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/components/layout/app-shell";

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.href || (item.href !== "/dashboard" && item.href !== "/super-admin" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative flex items-center gap-2.5 rounded-md py-2 pr-2 pl-3 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-primary/10 text-sidebar-primary"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
            )}
          >
            {active && (
              <span className="absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-full bg-sidebar-primary" />
            )}
            <span className={cn(active ? "text-sidebar-primary" : "text-sidebar-foreground/50")}>{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
