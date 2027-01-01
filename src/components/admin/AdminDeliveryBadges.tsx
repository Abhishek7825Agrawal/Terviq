import {
  DELIVERABLE_REVIEW_LABELS,
  DELIVERABLE_REVIEW_STYLES,
  MILESTONE_STATUS_LABELS,
  MILESTONE_STATUS_STYLES,
  REVISION_REQUEST_LABELS,
  REVISION_REQUEST_STYLES,
  type DeliverableReviewStatus,
  type MilestoneStatus,
  type RevisionRequestStatus,
} from "@/lib/admin/delivery-status";

export function MilestoneStatusBadge({ status }: { status: MilestoneStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${MILESTONE_STATUS_STYLES[status]}`}>
      {MILESTONE_STATUS_LABELS[status]}
    </span>
  );
}

export function DeliverableReviewBadge({ status }: { status: DeliverableReviewStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${DELIVERABLE_REVIEW_STYLES[status]}`}>
      {DELIVERABLE_REVIEW_LABELS[status]}
    </span>
  );
}

export function RevisionStatusBadge({ status }: { status: RevisionRequestStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${REVISION_REQUEST_STYLES[status]}`}>
      {REVISION_REQUEST_LABELS[status]}
    </span>
  );
}
