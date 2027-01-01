import { AdminAccountSettingsForm } from "@/components/admin/AdminAccountSettingsForm";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminPasswordChangeForm } from "@/components/admin/AdminPasswordChangeForm";
import { getAdminAccountProfile } from "@/lib/admin/settings";

export const metadata = { title: "Account Settings | Terviq Technologies Admin" };

function dateTime(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

export default async function AdminAccountSettingsPage() {
  const profile = await getAdminAccountProfile();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Settings"
        title="Account Settings"
        description="Manage your admin display name, account details and password security."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="account-profile-heading">
            <div className="mb-4">
              <h2 id="account-profile-heading" className="text-lg font-semibold text-brand-black">Profile details</h2>
              <p className="mt-1 text-sm text-brand-grey">Update how your name appears in the admin workspace.</p>
            </div>
            <AdminAccountSettingsForm email={profile.email} initialDisplayName={profile.displayName} />
          </section>

          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="change-password-heading">
            <div className="mb-4">
              <h2 id="change-password-heading" className="text-lg font-semibold text-brand-black">Change password</h2>
              <p className="mt-1 text-sm text-brand-grey">
                Uses Argon2id verification and automatically rotates your current session.
              </p>
            </div>
            <AdminPasswordChangeForm />
          </section>
        </div>

        <aside className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="account-meta-heading">
          <h2 id="account-meta-heading" className="text-base font-semibold text-brand-black">Account summary</h2>
          <dl className="mt-4 divide-y divide-brand-border text-sm">
            <div className="py-2.5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Status</dt>
              <dd className="mt-1 font-medium text-state-success">{profile.isActive ? "Active admin" : "Inactive"}</dd>
            </div>
            <div className="py-2.5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Created</dt>
              <dd className="mt-1 text-brand-black">{dateTime(profile.createdAt)}</dd>
            </div>
            <div className="py-2.5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Last updated</dt>
              <dd className="mt-1 text-brand-black">{dateTime(profile.updatedAt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
