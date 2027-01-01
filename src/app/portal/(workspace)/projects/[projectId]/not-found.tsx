import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PortalProjectNotFound() {
  return (
    <section className="mx-auto mt-10 max-w-xl rounded-2xl border border-brand-border bg-white p-6 text-center shadow-sm sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue">Client portal</p>
      <h1 className="mt-3 text-xl font-bold text-brand-black">Project not found</h1>
      <p className="mt-2 text-sm leading-6 text-brand-grey">
        This project does not exist or is not assigned to your client account.
      </p>
      <Link
        href="/portal/projects"
        className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white hover:bg-brand-blue-hover"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to projects
      </Link>
    </section>
  );
}
