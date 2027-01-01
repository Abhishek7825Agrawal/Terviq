import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { PortalProfileForm } from "@/components/portal/PortalProfileForm";
import { getPortalProfile } from "@/lib/portal/data";

export const metadata = { title: "Profile | Terviq Technologies Client Portal" };

export default async function PortalProfilePage() {
  const { client, clientUser } = await getPortalProfile();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow={client.clientNumber}
        title="Client Profile"
        description="Review your account details and keep your primary contact information up to date."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="portal-profile-heading">
          <div className="mb-4">
            <h2 id="portal-profile-heading" className="text-lg font-semibold text-brand-black">Contact details</h2>
            <p className="mt-1 text-sm text-brand-grey">Company name and login email are managed by Terviq Technologies.</p>
          </div>
          <PortalProfileForm
            initialDisplayName={clientUser.displayName}
            initialPrimaryContactName={client.primaryContactName}
            initialPhone={client.phone}
            initialWebsite={client.website}
          />
        </section>

        <aside className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="portal-org-summary">
          <h2 id="portal-org-summary" className="text-base font-semibold text-brand-black">Account summary</h2>
          <dl className="mt-4 divide-y divide-brand-border text-sm">
            <div className="py-2.5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Company</dt>
              <dd className="mt-1 font-medium text-brand-black">{client.name}</dd>
            </div>
            <div className="py-2.5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Client number</dt>
              <dd className="mt-1 tabular-nums text-brand-black">{client.clientNumber}</dd>
            </div>
            <div className="py-2.5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Portal login email</dt>
              <dd className="mt-1 break-all text-brand-black">{clientUser.email}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
