import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PortalLoginForm } from "@/components/portal/PortalLoginForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Client Portal Sign In | Terviq Technologies",
  robots: { index: false, follow: false },
};

export default function PortalLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-off-white px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-brand-border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-blue text-white">
            <ShieldCheck aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue">Terviq Technologies</p>
            <h1 className="text-xl font-bold text-brand-black">Client Portal</h1>
          </div>
        </div>
        <p className="mt-3 text-sm leading-6 text-brand-grey">
          Sign in with the credentials provided by your Terviq Technologies delivery team.
        </p>
        <div className="mt-6">
          <PortalLoginForm />
        </div>
        <div className="mt-6 border-t border-brand-border pt-4 text-center">
          <Link href="/" className="text-xs font-semibold text-brand-grey hover:text-brand-blue">
            Return to Terviq Technologies
          </Link>
        </div>
      </div>
    </div>
  );
}
