import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import type { AdminEnquirySummary } from "@/lib/admin/enquiries";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
}

function displayService(service: string) {
  return service.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AdminEnquiryTable({ enquiries, compact = false }: { enquiries: AdminEnquirySummary[]; compact?: boolean }) {
  if (enquiries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
        <p className="font-medium text-brand-black">No enquiries to show</p>
        <p className="mt-1 text-sm text-brand-grey">New client enquiries will appear here.</p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <caption className="sr-only">Client enquiries</caption>
          <thead>
            <tr className="border-b border-brand-border text-xs font-semibold uppercase tracking-wide text-brand-grey">
              <th scope="col" className="px-4 py-3">Enquiry</th>
              <th scope="col" className="px-4 py-3">Client</th>
              {!compact && <th scope="col" className="px-4 py-3">Email</th>}
              <th scope="col" className="px-4 py-3">Service</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Received</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">View</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {enquiries.map((enquiry) => (
              <tr key={enquiry.id} className="text-sm text-brand-black hover:bg-brand-off-white/60">
                <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums">{enquiry.enquiryNumber}</td>
                <td className="px-4 py-4 font-medium">{enquiry.fullName}</td>
                {!compact && <td className="px-4 py-4 text-brand-grey">{enquiry.email}</td>}
                <td className="px-4 py-4 capitalize text-brand-grey">{displayService(enquiry.service)}</td>
                <td className="whitespace-nowrap px-4 py-4"><AdminStatusBadge status={enquiry.status} /></td>
                <td className="whitespace-nowrap px-4 py-4 text-brand-grey">{formatDate(enquiry.createdAt)}</td>
                <td className="px-4 py-4">
                  <Link href={`/admin/enquiries/${encodeURIComponent(enquiry.enquiryNumber)}`} aria-label={`View enquiry ${enquiry.enquiryNumber}`} className="inline-flex rounded-md p-1.5 text-brand-blue hover:bg-brand-blue/5 focus-visible:outline-brand-blue">
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden" aria-label="Client enquiries">
        {enquiries.map((enquiry) => (
          <li key={enquiry.id}>
            <Link href={`/admin/enquiries/${encodeURIComponent(enquiry.enquiryNumber)}`} className="block rounded-xl border border-brand-border bg-white p-4 shadow-sm transition-colors hover:border-brand-blue/40 focus-visible:outline-brand-blue">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-brand-black">{enquiry.fullName}</p>
                  <p className="mt-1 truncate text-xs text-brand-grey">{enquiry.enquiryNumber} · {formatDate(enquiry.createdAt)}</p>
                </div>
                <AdminStatusBadge status={enquiry.status} />
              </div>
              <p className="mt-3 truncate text-sm text-brand-black">{enquiry.email}</p>
              <p className="mt-1 capitalize text-sm text-brand-grey">{displayService(enquiry.service)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
