import { ENQUIRY_STATUS_LABELS, ENQUIRY_STATUS_STYLES, type EnquiryStatus } from "@/lib/admin/enquiry-status";

export function AdminStatusBadge({ status }: { status: EnquiryStatus }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${ENQUIRY_STATUS_STYLES[status]}`}>
      {ENQUIRY_STATUS_LABELS[status]}
    </span>
  );
}
