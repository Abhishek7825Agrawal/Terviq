import { AdminBusinessProfileForm } from "@/components/admin/AdminBusinessProfileForm";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getBusinessProfile } from "@/lib/admin/settings";

export const metadata = { title: "Business Profile | Terviq Technologies Admin" };

function dateTime(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

export default async function AdminBusinessProfilePage() {
  const profile = await getBusinessProfile();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Settings"
        title="Business Profile"
        description="Manage internal company profile details stored in PostgreSQL without altering public site config."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="business-profile-heading">
          <div className="mb-4">
            <h2 id="business-profile-heading" className="text-lg font-semibold text-brand-black">Company information</h2>
            <p className="mt-1 text-sm text-brand-grey">Single workspace profile record persisted in Neon.</p>
          </div>
          <AdminBusinessProfileForm
            initialProfile={
              profile
                ? {
                    businessName: profile.businessName,
                    tagline: profile.tagline,
                    contactEmail: profile.contactEmail,
                    contactPhone: profile.contactPhone,
                    website: profile.website,
                    address: profile.address,
                    description: profile.description,
                  }
                : null
            }
          />
        </section>

        <aside className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="business-profile-status-heading">
          <h2 id="business-profile-status-heading" className="text-base font-semibold text-brand-black">Profile status</h2>
          {profile ? (
            <dl className="mt-4 divide-y divide-brand-border text-sm">
              <div className="py-2.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Last updated</dt>
                <dd className="mt-1 text-brand-black">{dateTime(profile.updatedAt)}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Updated by</dt>
                <dd className="mt-1 break-all text-brand-black">
                  {profile.updatedByAdmin?.displayName
                    ? `${profile.updatedByAdmin.displayName} (${profile.updatedByAdmin.email})`
                    : (profile.updatedByAdmin?.email ?? "Admin")}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-brand-grey">Not configured yet. Saving the form will initialize the singleton record.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
