import type { Contract } from "@/prisma/contract.d.js";

export type MilestoneStatus =
  Contract["domain"]["namespaces"]["public"]["enum"]["MilestoneStatus"]["members"][number]["name"];

export type DeliverableReviewStatus =
  Contract["domain"]["namespaces"]["public"]["enum"]["DeliverableReviewStatus"]["members"][number]["name"];

export type RevisionRequestStatus =
  Contract["domain"]["namespaces"]["public"]["enum"]["RevisionRequestStatus"]["members"][number]["name"];

export const MILESTONE_STATUSES = [
  "PLANNED",
  "IN_PROGRESS",
  "COMPLETED",
  "BLOCKED",
] as const satisfies readonly MilestoneStatus[];

export const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
  PLANNED: "Planned",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  BLOCKED: "Blocked",
};

export const MILESTONE_STATUS_STYLES: Record<MilestoneStatus, string> = {
  PLANNED: "border-brand-blue/20 bg-brand-blue/5 text-brand-blue",
  IN_PROGRESS: "border-brand-blue/30 bg-brand-blue/10 text-brand-blue",
  COMPLETED: "border-state-success-border bg-state-success-bg text-state-success",
  BLOCKED: "border-state-error-border bg-red-50 text-state-error",
};

export const DELIVERABLE_REVIEW_STATUSES = [
  "PENDING_REVIEW",
  "APPROVED",
  "REVISION_REQUESTED",
] as const satisfies readonly DeliverableReviewStatus[];

export const DELIVERABLE_REVIEW_LABELS: Record<DeliverableReviewStatus, string> = {
  PENDING_REVIEW: "Pending review",
  APPROVED: "Approved",
  REVISION_REQUESTED: "Revision requested",
};

export const DELIVERABLE_REVIEW_STYLES: Record<DeliverableReviewStatus, string> = {
  PENDING_REVIEW: "border-brand-border bg-brand-off-white text-brand-grey",
  APPROVED: "border-state-success-border bg-state-success-bg text-state-success",
  REVISION_REQUESTED: "border-state-error-border bg-red-50 text-state-error",
};

export const REVISION_REQUEST_STATUSES = [
  "OPEN",
  "IN_REVIEW",
  "RESOLVED",
  "DECLINED",
] as const satisfies readonly RevisionRequestStatus[];

export const REVISION_REQUEST_LABELS: Record<RevisionRequestStatus, string> = {
  OPEN: "Open",
  IN_REVIEW: "In review",
  RESOLVED: "Resolved",
  DECLINED: "Declined",
};

export const REVISION_REQUEST_STYLES: Record<RevisionRequestStatus, string> = {
  OPEN: "border-brand-blue/20 bg-brand-blue/5 text-brand-blue",
  IN_REVIEW: "border-brand-blue/30 bg-brand-blue/10 text-brand-blue",
  RESOLVED: "border-state-success-border bg-state-success-bg text-state-success",
  DECLINED: "border-state-error-border bg-red-50 text-state-error",
};
