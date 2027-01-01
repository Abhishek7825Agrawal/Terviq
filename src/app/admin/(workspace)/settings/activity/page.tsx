import Link from "next/link";
import { ChevronLeft, ChevronRight, Filter, X } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import {
  ACTIVITY_ACTION_LABELS,
  ADMIN_AUDIT_ACTIONS,
  getAdminActivityHistory,
  type ActivityFilterAction,
} from "@/lib/admin/audit";

export const metadata = { title: "Activity History | Terviq Technologies Admin" };

type SearchParams = Promise<{ action?: string | string[]; page?: string | string[] }>;

const allFilterActions: readonly ActivityFilterAction[] = [...ADMIN_AUDIT_ACTIONS, "ENQUIRY_STATUS_CHANGED"];

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function dateTime(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

function pageHref(page: number, action: ActivityFilterAction | null) {
  const params = new URLSearchParams();
  if (action) params.set("action", action);
  params.set("page", String(page));
  return `/admin/settings/activity?${params.toString()}`;
}

export default async function AdminActivityHistoryPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedAction = first(params.action);
  const action = allFilterActions.find((value) => value === requestedAction) ?? null;
  const rawPage = first(params.page) ?? "1";
  const requestedPage = /^\d{1,7}$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1;

  const result = await getAdminActivityHistory({ action }, requestedPage);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Settings & audit"
        title="Activity History"
        description="Chronological audit trail of admin authentication, settings, enquiry, client and project operations."
      />

      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-label="Filter activity">
        <form method="get" action="/admin/settings/activity" className="grid gap-3 sm:grid-cols-[minmax(0,320px)_auto_auto] sm:items-end">
          <div>
            <label htmlFor="activity-action-filter" className="mb-2 block text-sm font-medium text-brand-black">
              Action type
            </label>
            <select
              id="activity-action-filter"
              name="action"
              defaultValue={action ?? ""}
              className="min-h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
            >
              <option value="">All actions</option>
              {allFilterActions.map((value) => (
                <option key={value} value={value}>
                  {ACTIVITY_ACTION_LABELS[value]}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover"
          >
            <Filter aria-hidden="true" className="size-4" /> Filter
          </button>
          {action && (
            <Link
              href="/admin/settings/activity"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
            >
              <X aria-hidden="true" className="size-4" /> Clear
            </Link>
          )}
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm" aria-labelledby="activity-results-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border px-4 py-4 sm:px-6">
          <div>
            <h2 id="activity-results-heading" className="text-base font-semibold text-brand-black">Audit events</h2>
            <p className="mt-1 text-sm text-brand-grey">
              {result.total.toLocaleString("en-IN")} {result.total === 1 ? "event" : "events"}
            </p>
          </div>
          <p className="text-sm tabular-nums text-brand-grey">Page {result.page} of {result.totalPages}</p>
        </div>

        <div className="p-3 sm:p-4">
          {result.items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
              <p className="font-medium text-brand-black">No activity events to show</p>
              <p className="mt-1 text-sm text-brand-grey">Admin actions and enquiry status changes will appear here.</p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[780px] border-collapse text-left">
                  <caption className="sr-only">Admin activity history</caption>
                  <thead>
                    <tr className="border-b border-brand-border text-xs font-semibold uppercase tracking-wide text-brand-grey">
                      <th scope="col" className="px-4 py-3">Action</th>
                      <th scope="col" className="px-4 py-3">Admin</th>
                      <th scope="col" className="px-4 py-3">Target</th>
                      <th scope="col" className="px-4 py-3">Summary</th>
                      <th scope="col" className="px-4 py-3">Date / time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                    {result.items.map((item) => (
                      <tr key={`${item.action}-${item.id}`} className="text-sm text-brand-black hover:bg-brand-off-white/60">
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="inline-flex items-center rounded-full border border-brand-border bg-brand-off-white px-2.5 py-0.5 text-xs font-semibold text-brand-black">
                            {ACTIVITY_ACTION_LABELS[item.action] ?? item.action}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-brand-grey">
                          {item.actorDisplayName ? `${item.actorDisplayName} (${item.actorEmail})` : item.actorEmail}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-brand-grey">
                          <span className="font-semibold text-brand-black">{item.targetType}</span>
                          {item.targetId ? ` · ${item.targetId}` : ""}
                        </td>
                        <td className="px-4 py-3.5 text-brand-black">{item.summary}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-brand-grey">{dateTime(item.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="space-y-3 md:hidden" aria-label="Admin activity history">
                {result.items.map((item) => (
                  <li key={`${item.action}-${item.id}`} className="rounded-xl border border-brand-border bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-brand-border bg-brand-off-white px-2.5 py-0.5 text-xs font-semibold text-brand-black">
                        {ACTIVITY_ACTION_LABELS[item.action] ?? item.action}
                      </span>
                      <span className="text-xs text-brand-grey">{dateTime(item.createdAt)}</span>
                    </div>
                    <p className="mt-2.5 text-sm text-brand-black">{item.summary}</p>
                    <p className="mt-2 text-xs text-brand-grey">
                      {item.actorDisplayName ? `${item.actorDisplayName} (${item.actorEmail})` : item.actorEmail}
                      {" · "}
                      {item.targetType}
                      {item.targetId ? ` (${item.targetId})` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {result.totalPages > 1 && (
          <nav aria-label="Activity pagination" className="flex items-center justify-between border-t border-brand-border px-4 py-3 sm:px-6">
            {result.page > 1 ? (
              <Link
                href={pageHref(result.page - 1, action)}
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
                href={pageHref(result.page + 1, action)}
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
    </div>
  );
}
