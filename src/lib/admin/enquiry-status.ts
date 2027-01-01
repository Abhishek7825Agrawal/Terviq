import type { Contract } from "@/prisma/contract.d.js";

export type EnquiryStatus = Contract["domain"]["namespaces"]["public"]["enum"]["EnquiryStatus"]["members"][number]["name"];

export const ENQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "PROPOSAL_SENT",
  "CONVERTED",
  "REJECTED",
] as const satisfies readonly EnquiryStatus[];

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  IN_DISCUSSION: "In discussion",
  PROPOSAL_SENT: "Proposal sent",
  CONVERTED: "Converted",
  REJECTED: "Rejected",
};

export const ENQUIRY_STATUS_STYLES: Record<EnquiryStatus, string> = {
  NEW: "border-brand-blue/20 bg-brand-blue/5 text-brand-blue",
  CONTACTED: "border-brand-border bg-brand-off-white text-brand-grey",
  IN_DISCUSSION: "border-brand-blue/20 bg-brand-blue/5 text-brand-blue",
  PROPOSAL_SENT: "border-brand-border bg-white text-brand-black",
  CONVERTED: "border-state-success-border bg-state-success-bg text-state-success",
  REJECTED: "border-state-error-border bg-red-50 text-state-error",
};
