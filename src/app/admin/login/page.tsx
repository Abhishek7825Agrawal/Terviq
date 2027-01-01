import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { getCurrentAdmin } from "@/lib/admin/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In | Terviq Technologies",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const admin = await getCurrentAdmin();

  return (
    <main className="min-h-screen bg-brand-off-white px-4 py-12 sm:py-20">
      <div className="mx-auto w-full max-w-md">
        <header className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-blue">Terviq Technologies</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-brand-black">Admin sign in</h1>
          <p className="mt-2 text-sm leading-6 text-brand-grey">Secure access for authorized administrators.</p>
        </header>
        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm sm:p-8" aria-labelledby="admin-login-heading">
          {admin ? (
            <div className="space-y-4">
              <h2 id="admin-login-heading" className="text-lg font-semibold text-brand-black">Session active</h2>
              <p className="text-sm text-brand-grey">You are signed in as <span className="font-medium text-brand-black">{admin.email}</span>.</p>
              <p className="text-sm leading-6 text-brand-grey">The admin workspace will be added in the next phase.</p>
              <AdminLogoutButton />
            </div>
          ) : (
            <div>
              <h2 id="admin-login-heading" className="sr-only">Admin credentials</h2>
              <AdminLoginForm />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
