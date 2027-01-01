import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { AdminClientTable } from "@/components/admin/AdminClientTable";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getAdminClientsPage } from "@/lib/admin/clients";

export const metadata = { title: "Clients | Terviq Technologies Admin" };

type SearchParams = Promise<{ q?: string | string[]; page?: string | string[] }>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(page: number, search: string) {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  params.set("page", String(page));
  return `/admin/clients?${params.toString()}`;
}

export default async function AdminClientsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = (first(params.q) ?? "").trim().slice(0, 80);
  const rawPage = first(params.page) ?? "1";
  const requestedPage = /^\d{1,7}$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1;
  const result = await getAdminClientsPage({ search }, requestedPage);

  return (
    <>
      <AdminPageHeader
        eyebrow="Client directory"
        title="Clients"
        description="Manage converted client accounts, contact records and linked delivery projects."
      />
      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-label="Search clients">
        <form method="get" action="/admin/clients" className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
          <div>
            <label htmlFor="client-search" className="mb-2 block text-sm font-medium text-brand-black">
              Search clients
            </label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-grey" />
              <input
                id="client-search"
                name="q"
                type="search"
                defaultValue={search}
                maxLength={80}
                placeholder="Client number, name, contact or email"
                className="min-h-11 w-full rounded-lg border border-brand-border bg-white py-2.5 pl-10 pr-3 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover focus-visible:outline-brand-blue"
          >
            <Search aria-hidden="true" className="size-4" /> Search
          </button>
          {search && (
            <Link
              href="/admin/clients"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
            >
              <X aria-hidden="true" className="size-4" /> Clear
            </Link>
          )}
        </form>
      </section>

      <section className="mt-5 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm" aria-labelledby="client-results-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border px-4 py-4 sm:px-6">
          <div>
            <h2 id="client-results-heading" className="text-base font-semibold text-brand-black">Client results</h2>
            <p className="mt-1 text-sm text-brand-grey">
              {result.total.toLocaleString("en-IN")} {result.total === 1 ? "client" : "clients"}
            </p>
          </div>
          <p className="text-sm tabular-nums text-brand-grey">Page {result.page} of {result.totalPages}</p>
        </div>
        <div className="p-3 sm:p-4">
          {result.clients.length === 0 && search ? (
            <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
              <p className="font-medium text-brand-black">No matching clients</p>
              <p className="mt-1 text-sm text-brand-grey">Try another search term.</p>
            </div>
          ) : (
            <AdminClientTable clients={result.clients} />
          )}
        </div>
        {result.totalPages > 1 && (
          <nav aria-label="Client pagination" className="flex items-center justify-between border-t border-brand-border px-4 py-3 sm:px-6">
            {result.page > 1 ? (
              <Link
                href={pageHref(result.page - 1, search)}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-brand-black hover:bg-brand-off-white"
              >
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous
              </Link>
            ) : (
              <span className="inline-flex min-h-10 items-center gap-1 px-3 text-sm text-brand-grey">
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous
              </span>
            )}
            {result.page < result.totalPages ? (
              <Link
                href={pageHref(result.page + 1, search)}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-brand-black hover:bg-brand-off-white"
              >
                Next <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            ) : (
              <span className="inline-flex min-h-10 items-center gap-1 px-3 text-sm text-brand-grey">
                Next <ChevronRight aria-hidden="true" className="size-4" />
              </span>
            )}
          </nav>
        )}
      </section>
    </>
  );
}
