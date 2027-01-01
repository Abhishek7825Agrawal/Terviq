import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ExternalLink, Mail, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { AdminClientEditForm } from "@/components/admin/AdminClientEditForm";
import { AdminClientPortalPanel } from "@/components/admin/AdminClientPortalPanel";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminProjectForm } from "@/components/admin/AdminProjectForm";
import { AdminProjectTable } from "@/components/admin/AdminProjectTable";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import { getAdminClientDetail } from "@/lib/admin/clients";

type RouteParams = Promise<{ clientId: string }>;

function dateTime(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

export async function generateMetadata({ params }: { params: RouteParams }) {
  const { clientId } = await params;
  return { title: `Client ${clientId.slice(0, 8)} | Terviq Technologies Admin`, robots: { index: false, follow: false } };
}

export default async function AdminClientDetailPage({ params }: { params: RouteParams }) {
  const { clientId } = await params;
  const detail = await getAdminClientDetail(clientId);
  if (!detail) notFound();
  const { client, projects, portalUser } = detail;

  return (
    <>
      <Link
        href="/admin/clients"
        className="mb-5 inline-flex min-h-9 items-center gap-2 rounded-md text-sm font-semibold text-brand-grey hover:text-brand-blue focus-visible:outline-brand-blue"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to clients
      </Link>
      <AdminPageHeader
        eyebrow={client.clientNumber}
        title={client.name}
        description={`Added ${dateTime(client.createdAt)}${client.createdByAdmin?.email ? ` by ${client.createdByAdmin.email}` : ""}`}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="client-profile-heading">
            <div>
              <h2 id="client-profile-heading" className="text-lg font-semibold text-brand-black">Client profile</h2>
              <p className="mt-1 text-sm text-brand-grey">Update company and primary contact details.</p>
            </div>
            <AdminClientEditForm
              client={{
                id: client.id,
                name: client.name,
                primaryContactName: client.primaryContactName,
                email: client.email,
                phone: client.phone,
                website: client.website,
              }}
            />
          </section>

          <section className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm" aria-labelledby="client-projects-heading">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border px-4 py-4 sm:px-6">
              <div>
                <h2 id="client-projects-heading" className="text-base font-semibold text-brand-black">Linked projects</h2>
                <p className="mt-1 text-sm text-brand-grey">
                  {projects.length.toLocaleString("en-IN")} {projects.length === 1 ? "project" : "projects"}
                </p>
              </div>
              <Link
                href={`/admin/projects?clientId=${encodeURIComponent(client.id)}`}
                className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
              >
                View in projects
              </Link>
            </div>
            <div className="p-3 sm:p-4">
              <AdminProjectTable projects={projects} showClient={false} />
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="client-quick-contact-heading">
            <h2 id="client-quick-contact-heading" className="text-base font-semibold text-brand-black">Quick contact</h2>
            <p className="mt-2 text-sm font-medium text-brand-black">{client.primaryContactName}</p>
            <a href={`mailto:${client.email}`} className="mt-3 flex min-w-0 items-start gap-3 text-sm text-brand-black hover:text-brand-blue">
              <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" />
              <span className="break-all">{client.email}</span>
            </a>
            <a href={`tel:${client.phone.replace(/[^+\d]/g, "")}`} className="mt-3 flex items-start gap-3 text-sm text-brand-black hover:text-brand-blue">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" />
              <span>{client.phone}</span>
            </a>
            {client.website && /^https?:\/\//i.test(client.website) && (
              <a href={client.website} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-3 text-sm font-medium text-brand-blue hover:text-brand-blue-hover">
                <ExternalLink aria-hidden="true" className="size-4 shrink-0" /> Open website
              </a>
            )}
          </section>

          {client.sourceEnquiry && (
            <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="source-enquiry-heading">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 id="source-enquiry-heading" className="text-base font-semibold text-brand-black">Source enquiry</h2>
                  <p className="mt-1 text-xs font-semibold tabular-nums text-brand-grey">
                    {client.sourceEnquiry.enquiryNumber}
                  </p>
                </div>
                <AdminStatusBadge status={client.sourceEnquiry.status} />
              </div>
              <p className="mt-3 text-sm capitalize text-brand-grey">
                {client.sourceEnquiry.service.replaceAll("-", " ")}
              </p>
              <Link
                href={`/admin/enquiries/${encodeURIComponent(client.sourceEnquiry.enquiryNumber)}`}
                className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
              >
                Open source enquiry <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </section>
          )}

          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="portal-access-heading">
            <div className="mb-4">
              <h2 id="portal-access-heading" className="text-base font-semibold text-brand-black">Client portal access</h2>
              <p className="mt-1 text-sm text-brand-grey">Provision or manage this client&apos;s isolated portal login.</p>
            </div>
            <AdminClientPortalPanel
              clientId={client.id}
              defaultEmail={client.email}
              defaultDisplayName={client.primaryContactName}
              initialPortalUser={
                portalUser
                  ? {
                      id: portalUser.id,
                      email: portalUser.email,
                      displayName: portalUser.displayName,
                      isActive: portalUser.isActive,
                      lastLoginAt: portalUser.lastLoginAt?.toISOString() ?? null,
                    }
                  : null
              }
            />
          </section>

          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="create-project-heading">
            <div className="mb-4">
              <h2 id="create-project-heading" className="text-base font-semibold text-brand-black">Create project</h2>
              <p className="mt-1 text-sm text-brand-grey">Start a new delivery project for this client.</p>
            </div>
            <AdminProjectForm mode="create" clientId={client.id} />
          </section>
        </aside>
      </div>
    </>
  );
}
