import Link from "next/link";
import { ArrowLeft, ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { AdminActivityTimeline, type AdminActivityItem } from "@/components/admin/AdminActivityTimeline";
import { AdminEnquiryConvertPanel } from "@/components/admin/AdminEnquiryConvertPanel";
import { AdminFollowUpPanel, type AdminFollowUpItem } from "@/components/admin/AdminFollowUpPanel";
import { AdminInternalNoteForm } from "@/components/admin/AdminInternalNoteForm";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import { AdminStatusEditor } from "@/components/admin/AdminStatusEditor";
import { getAdminEnquiryDetail } from "@/lib/admin/enquiries";

type RouteParams = Promise<{ enquiryNumber: string }>;

function dateTime(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

function displayService(service: string) {
  return service.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 border-b border-brand-border py-3 last:border-0 sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
      <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-brand-black sm:mt-0">{children}</dd>
    </div>
  );
}

export async function generateMetadata({ params }: { params: RouteParams }) {
  const { enquiryNumber } = await params;
  return { title: `${enquiryNumber} | Terviq Technologies Admin`, robots: { index: false, follow: false } };
}

export default async function AdminEnquiryDetailPage({ params }: { params: RouteParams }) {
  const { enquiryNumber } = await params;
  const detail = await getAdminEnquiryDetail(enquiryNumber);
  if (!detail) notFound();
  const { enquiry, history, internalNotes, followUps, linkedClient } = detail;
  const activity: AdminActivityItem[] = [
    ...history.map((change) => ({
      id: `status-${change.id}`,
      kind: "status" as const,
      at: change.changedAt,
      actor: change.adminUser?.email ?? "Admin",
      previousStatus: change.previousStatus,
      newStatus: change.newStatus,
    })),
    ...internalNotes.map((note) => ({
      id: `note-${note.id}`,
      kind: "note" as const,
      at: note.createdAt,
      actor: note.adminUser?.email ?? "Admin",
      body: note.body,
    })),
    ...followUps.flatMap((followUp) => [
      {
        id: `follow-up-scheduled-${followUp.id}`,
        kind: "follow-up-scheduled" as const,
        at: followUp.createdAt,
        actor: followUp.createdByAdmin?.email ?? "Admin",
        scheduledFor: followUp.scheduledFor,
      },
      ...(followUp.completedAt ? [{
        id: `follow-up-completed-${followUp.id}`,
        kind: "follow-up-completed" as const,
        at: followUp.completedAt,
        actor: followUp.completedByAdmin?.email ?? "Admin",
        scheduledFor: followUp.scheduledFor,
      }] : []),
    ]),
  ];
  const followUpItems: AdminFollowUpItem[] = followUps.map((followUp) => ({
    id: followUp.id,
    scheduledFor: followUp.scheduledFor.toISOString(),
    createdAt: followUp.createdAt.toISOString(),
    createdBy: followUp.createdByAdmin?.email ?? "Admin",
    completedAt: followUp.completedAt?.toISOString() ?? null,
    completedBy: followUp.completedByAdmin?.email ?? null,
  }));
  const normalizedPhone = enquiry.phone.replace(/\D/g, "");
  const canUseWhatsApp = /^\d{8,15}$/.test(normalizedPhone);

  return (
    <>
      <Link href="/admin/enquiries" className="mb-5 inline-flex min-h-9 items-center gap-2 rounded-md text-sm font-semibold text-brand-grey hover:text-brand-blue focus-visible:outline-brand-blue">
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to enquiries
      </Link>
      <AdminPageHeader
        eyebrow={enquiry.enquiryNumber}
        title={enquiry.fullName}
        description={`Received ${dateTime(enquiry.createdAt)}`}
        action={<AdminStatusBadge status={enquiry.status} />}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="enquiry-details-heading">
            <h2 id="enquiry-details-heading" className="text-lg font-semibold text-brand-black">Project details</h2>
            <dl className="mt-3">
              <DetailField label="Service interested in">{displayService(enquiry.service)}</DetailField>
              <DetailField label="Project description">{enquiry.description}</DetailField>
              {enquiry.companyName && <DetailField label="Company">{enquiry.companyName}</DetailField>}
              {enquiry.budget && <DetailField label="Estimated budget">{enquiry.budget}</DetailField>}
              {enquiry.timeline && <DetailField label="Expected timeline">{enquiry.timeline}</DetailField>}
              {enquiry.referenceWebsite && <DetailField label="Reference website">{enquiry.referenceWebsite}</DetailField>}
              {enquiry.additionalRequirements && <DetailField label="Additional requirements">{enquiry.additionalRequirements}</DetailField>}
              <DetailField label="Privacy consent recorded">{dateTime(enquiry.privacyConsentAt)}</DetailField>
            </dl>
          </section>

          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="internal-notes-heading">
            <div>
              <h2 id="internal-notes-heading" className="text-lg font-semibold text-brand-black">Internal notes</h2>
              <p className="mt-1 text-sm text-brand-grey">Private context for authenticated Terviq admins.</p>
            </div>
            <AdminInternalNoteForm enquiryNumber={enquiry.enquiryNumber} />
          </section>
          <AdminActivityTimeline items={activity} />
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="client-contact-heading">
            <h2 id="client-contact-heading" className="text-base font-semibold text-brand-black">Client contact</h2>
            <a href={`mailto:${enquiry.email}`} className="mt-4 flex min-w-0 items-start gap-3 text-sm text-brand-black hover:text-brand-blue">
              <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" />
              <span className="break-all">{enquiry.email}</span>
            </a>
            <a href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`} className="mt-3 flex items-start gap-3 text-sm text-brand-black hover:text-brand-blue">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" />
              <span>{enquiry.phone}</span>
            </a>
            {canUseWhatsApp && (
              <a href={`https://wa.me/${normalizedPhone}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-3 text-sm font-medium text-brand-blue hover:text-brand-blue-hover">
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" /> Open WhatsApp
              </a>
            )}
            {enquiry.referenceWebsite && /^https?:\/\//i.test(enquiry.referenceWebsite) && (
              <a href={enquiry.referenceWebsite} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-3 text-sm font-medium text-brand-blue hover:text-brand-blue-hover">
                <ExternalLink aria-hidden="true" className="size-4 shrink-0" /> Open reference website
              </a>
            )}
          </section>

          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="update-status-heading">
            <div className="mb-4">
              <h2 id="update-status-heading" className="text-base font-semibold text-brand-black">Manage status</h2>
              <p className="mt-1 text-sm text-brand-grey">Changes are saved with an admin audit entry.</p>
            </div>
            <AdminStatusEditor enquiryNumber={enquiry.enquiryNumber} initialStatus={enquiry.status} />
          </section>
          {(linkedClient || enquiry.status !== "REJECTED") && (
            <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="convert-client-heading">
              <div className="mb-4">
                <h2 id="convert-client-heading" className="text-base font-semibold text-brand-black">Client conversion</h2>
                <p className="mt-1 text-sm text-brand-grey">Convert qualified enquiries into managed client accounts.</p>
              </div>
              <AdminEnquiryConvertPanel
                enquiryNumber={enquiry.enquiryNumber}
                status={enquiry.status}
                initialLinkedClient={linkedClient}
              />
            </section>
          )}
          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="follow-up-heading">
            <div className="mb-4">
              <h2 id="follow-up-heading" className="text-base font-semibold text-brand-black">Follow-ups</h2>
              <p className="mt-1 text-sm text-brand-grey">Schedule a reminder and track when it is completed.</p>
            </div>
            <AdminFollowUpPanel enquiryNumber={enquiry.enquiryNumber} followUps={followUpItems} />
          </section>
        </aside>
      </div>
    </>
  );
}
