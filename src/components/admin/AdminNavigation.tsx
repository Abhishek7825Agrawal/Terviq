"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, FolderKanban, Gauge, History, Inbox, Settings2, UserCog } from "lucide-react";

const workspaceItems = [
  { href: "/admin", label: "Dashboard", icon: Gauge, exact: true },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, exact: false },
  { href: "/admin/clients", label: "Clients", icon: Building2, exact: false },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban, exact: false },
] as const;

const settingsItems = [
  { href: "/admin/settings/account", label: "Account Settings", icon: UserCog, exact: false },
  { href: "/admin/settings/business", label: "Business Profile", icon: Settings2, exact: false },
  { href: "/admin/settings/activity", label: "Activity History", icon: History, exact: false },
] as const;

export function AdminNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  const renderLink = (
    item: { href: string; label: string; icon: typeof Gauge; exact: boolean },
  ) => {
    const { href, label, icon: Icon, exact } = item;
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
  };

  if (mobile) {
    return (
      <nav aria-label="Admin navigation" className="flex gap-2 overflow-x-auto pb-1">
        {workspaceItems.map(renderLink)}
        {settingsItems.map(renderLink)}
      </nav>
    );
  }

  return (
    <nav aria-label="Admin navigation" className="space-y-6">
      <div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grey">
          Workspace
        </p>
        <div className="space-y-1">{workspaceItems.map(renderLink)}</div>
      </div>
      <div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grey">
          Settings
        </p>
        <div className="space-y-1">{settingsItems.map(renderLink)}</div>
      </div>
    </nav>
  );
}
