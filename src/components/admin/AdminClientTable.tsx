import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export type AdminClientSummary = {
  id: string;
  clientNumber: string;
  name: string;
  primaryContactName: string;
  email: string;
  phone: string;
  createdAt: Date;
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
}

export function AdminClientTable({ clients }: { clients: AdminClientSummary[] }) {
  if (clients.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
        <p className="font-medium text-brand-black">No clients to show</p>
        <p className="mt-1 text-sm text-brand-grey">Convert an eligible enquiry to create your first client profile.</p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <caption className="sr-only">Clients</caption>
          <thead>
            <tr className="border-b border-brand-border text-xs font-semibold uppercase tracking-wide text-brand-grey">
              <th scope="col" className="px-4 py-3">Client</th>
              <th scope="col" className="px-4 py-3">Company / Name</th>
              <th scope="col" className="px-4 py-3">Contact person</th>
              <th scope="col" className="px-4 py-3">Email</th>
              <th scope="col" className="px-4 py-3">Phone</th>
              <th scope="col" className="px-4 py-3">Added</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">View</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {clients.map((client) => (
              <tr key={client.id} className="text-sm text-brand-black hover:bg-brand-off-white/60">
                <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums">{client.clientNumber}</td>
                <td className="px-4 py-4 font-medium">{client.name}</td>
                <td className="px-4 py-4 text-brand-grey">{client.primaryContactName}</td>
                <td className="px-4 py-4 text-brand-grey">{client.email}</td>
                <td className="whitespace-nowrap px-4 py-4 text-brand-grey">{client.phone}</td>
                <td className="whitespace-nowrap px-4 py-4 text-brand-grey">{formatDate(client.createdAt)}</td>
                <td className="px-4 py-4">
                  <Link
                    href={`/admin/clients/${encodeURIComponent(client.id)}`}
                    aria-label={`View client ${client.clientNumber}`}
                    className="inline-flex rounded-md p-1.5 text-brand-blue hover:bg-brand-blue/5 focus-visible:outline-brand-blue"
                  >
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden" aria-label="Clients">
        {clients.map((client) => (
          <li key={client.id}>
            <Link
              href={`/admin/clients/${encodeURIComponent(client.id)}`}
              className="block rounded-xl border border-brand-border bg-white p-4 shadow-sm transition-colors hover:border-brand-blue/40 focus-visible:outline-brand-blue"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-brand-black">{client.name}</p>
                  <p className="mt-1 truncate text-xs text-brand-grey">
                    {client.clientNumber} · {client.primaryContactName}
                  </p>
                </div>
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-brand-blue" />
              </div>
              <p className="mt-3 truncate text-sm text-brand-black">{client.email}</p>
              <p className="mt-1 text-sm text-brand-grey">{client.phone}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
