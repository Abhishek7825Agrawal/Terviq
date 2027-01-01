import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { AdminEnquiryTable } from "@/components/admin/AdminEnquiryTable";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getAdminEnquiriesPage } from "@/lib/admin/enquiries";
import { ENQUIRY_STATUSES, ENQUIRY_STATUS_LABELS, type EnquiryStatus } from "@/lib/admin/enquiry-status";

export const metadata = { title: "Enquiries | Terviq Technologies Admin" };

type SearchParams = Promise<{ q?: string | string[]; status?: string | string[]; page?: string | string[] }>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(page: number, search: string, status: EnquiryStatus | null) {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (status) params.set("status", status);
  params.set("page", String(page));
  return `/admin/enquiries?${params.toString()}`;
}

export default async function AdminEnquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = (first(params.q) ?? "").trim().slice(0, 80);
  const requestedStatus = first(params.status);
  const status = ENQUIRY_STATUSES.find((value) => value === requestedStatus) ?? null;
  const rawPage = first(params.page) ?? "1";
  const requestedPage = /^\d{1,7}$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1;
  const result = await getAdminEnquiriesPage({ search, status }, requestedPage);

  return (
    <>
      <AdminPageHeader eyebrow="Client pipeline" title="Enquiries" description="Search incoming requests, review their details and track each conversation." />
      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-label="Filter enquiries">
        <form method="get" action="/admin/enquiries" className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto_auto] sm:items-end">
          <div>
            <label htmlFor="enquiry-search" className="mb-2 block text-sm font-medium text-brand-black">Search enquiries</label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-grey" />
              <input id="enquiry-search" name="q" type="search" defaultValue={search} maxLength={80} placeholder="Number, email or client name" className="min-h-11 w-full rounded-lg border border-brand-border bg-white py-2.5 pl-10 pr-3 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15" />
            </div>
          </div>
          <div>
            <label htmlFor="enquiry-status-filter" className="mb-2 block text-sm font-medium text-brand-black">Status</label>
            <select id="enquiry-status-filter" name="status" defaultValue={status ?? ""} className="min-h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15">
              <option value="">All statuses</option>
              {ENQUIRY_STATUSES.map((value) => <option key={value} value={value}>{ENQUIRY_STATUS_LABELS[value]}</option>)}
            </select>
          </div>
          <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover focus-visible:outline-brand-blue">
            <Search aria-hidden="true" className="size-4" /> Search
          </button>
          {(search || status) && <Link href="/admin/enquiries" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"><X aria-hidden="true" className="size-4" /> Clear</Link>}
        </form>
      </section>

      <section className="mt-5 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm" aria-labelledby="enquiry-results-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border px-4 py-4 sm:px-6">
          <div>
            <h2 id="enquiry-results-heading" className="text-base font-semibold text-brand-black">Enquiry results</h2>
            <p className="mt-1 text-sm text-brand-grey">{result.total.toLocaleString("en-IN")} {result.total === 1 ? "enquiry" : "enquiries"}</p>
          </div>
          <p className="text-sm tabular-nums text-brand-grey">Page {result.page} of {result.totalPages}</p>
        </div>
        <div className="p-3 sm:p-4">
          {result.enquiries.length === 0 && (search || status) ? (
            <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
              <p className="font-medium text-brand-black">No matching enquiries</p>
              <p className="mt-1 text-sm text-brand-grey">Try another search term or status filter.</p>
            </div>
          ) : <AdminEnquiryTable enquiries={result.enquiries} />}
        </div>
        {result.totalPages > 1 && (
          <nav aria-label="Enquiry pagination" className="flex items-center justify-between border-t border-brand-border px-4 py-3 sm:px-6">
            {result.page > 1 ? (
              <Link href={pageHref(result.page - 1, search, status)} className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-brand-black hover:bg-brand-off-white"><ChevronLeft aria-hidden="true" className="size-4" /> Previous</Link>
            ) : <span className="inline-flex min-h-10 items-center gap-1 px-3 text-sm text-brand-grey"><ChevronLeft aria-hidden="true" className="size-4" /> Previous</span>}
            {result.page < result.totalPages ? (
              <Link href={pageHref(result.page + 1, search, status)} className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-brand-black hover:bg-brand-off-white">Next <ChevronRight aria-hidden="true" className="size-4" /></Link>
            ) : <span className="inline-flex min-h-10 items-center gap-1 px-3 text-sm text-brand-grey">Next <ChevronRight aria-hidden="true" className="size-4" /></span>}
          </nav>
        )}
      </section>
    </>
  );
}
