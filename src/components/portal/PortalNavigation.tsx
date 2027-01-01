"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, FolderKanban, Gauge, Settings } from "lucide-react";

const items = [
  { href: "/portal/dashboard", label: "Dashboard", icon: Gauge, exact: true },
  { href: "/portal/projects", label: "Projects", icon: FolderKanban, exact: false },
  { href: "/portal/profile", label: "Profile", icon: Building2, exact: false },
  { href: "/portal/settings", label: "Settings", icon: Settings, exact: false },
] as const;

export function PortalNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Client portal navigation" className={mobile ? "flex gap-2 overflow-x-auto pb-1" : "space-y-1"}>
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={
              mobile
                ? `inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold ${
                    active
                      ? "bg-brand-blue/10 text-brand-blue"
                      : "text-brand-grey hover:bg-brand-off-white hover:text-brand-black"
                  }`
                : `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-brand-blue/10 text-brand-blue"
                      : "text-brand-grey hover:bg-brand-off-white hover:text-brand-black"
                  }`
            }
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
