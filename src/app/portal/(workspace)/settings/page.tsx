import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { PortalPasswordForm } from "@/components/portal/PortalPasswordForm";
import { getPortalProfile } from "@/lib/portal/data";

export const metadata = { title: "Settings | Terviq Technologies Client Portal" };

function dateTime(value: Date | null) {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

export default async function PortalSettingsPage() {
  const { clientUser } = await getPortalProfile();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Security"
        title="Portal Settings"
        description="Update your client portal password and manage active session security."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="portal-password-heading">
          <div className="mb-4">
            <h2 id="portal-password-heading" className="text-lg font-semibold text-brand-black">Change password</h2>
            <p className="mt-1 text-sm text-brand-grey">
              Changing your password verifies your current password and rotates your active session.
            </p>
          </div>
          <PortalPasswordForm />
        </section>

        <aside className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="portal-security-summary">
          <h2 id="portal-security-summary" className="text-base font-semibold text-brand-black">Session details</h2>
          <dl className="mt-4 divide-y divide-brand-border text-sm">
            <div className="py-2.5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Login email</dt>
              <dd className="mt-1 break-all text-brand-black">{clientUser.email}</dd>
            </div>
            <div className="py-2.5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Last sign-in</dt>
              <dd className="mt-1 text-brand-black">{dateTime(clientUser.lastLoginAt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
