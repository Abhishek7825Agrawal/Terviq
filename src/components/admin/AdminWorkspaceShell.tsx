import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { AdminNavigation } from "@/components/admin/AdminNavigation";
import type { AdminIdentity } from "@/lib/admin/session";

export function AdminWorkspaceShell({ admin, children }: { admin: AdminIdentity; children: React.ReactNode }) {
  const adminLabel = admin.displayName ? `${admin.displayName} (${admin.email})` : admin.email;
  return (
    <div className="min-h-screen bg-brand-off-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-brand-border bg-white px-5 py-6 lg:flex">
        <Link href="/admin" className="flex items-center gap-3 rounded-lg focus-visible:outline-brand-blue">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-blue text-white"><ShieldCheck aria-hidden="true" className="size-5" /></span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-brand-black">Terviq Technologies</span>
            <span className="mt-0.5 block text-xs text-brand-grey">Admin workspace</span>
          </span>
        </Link>
        <div className="mt-8 flex-1 overflow-y-auto">
          <AdminNavigation />
        </div>
        <div className="mt-auto border-t border-brand-border pt-4">
          <p className="mb-3 truncate px-1 text-xs text-brand-grey" title={adminLabel}>{adminLabel}</p>
          <AdminLogoutButton />
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-brand-border bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link href="/admin" className="flex items-center gap-2.5 font-bold text-brand-black lg:hidden">
              <span className="grid size-8 place-items-center rounded-lg bg-brand-blue text-white"><ShieldCheck aria-hidden="true" className="size-4" /></span>
              <span className="text-sm">Terviq Admin</span>
            </Link>
            <p className="hidden text-sm font-medium text-brand-grey lg:block">Admin workspace</p>
            <p className="hidden max-w-[40vw] truncate text-sm text-brand-grey lg:block">Signed in as <span className="font-medium text-brand-black">{adminLabel}</span></p>
            <div className="lg:hidden"><AdminLogoutButton /></div>
          </div>
          <div className="mt-3 lg:hidden"><AdminNavigation mobile /></div>
        </header>
        <main id="admin-main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
