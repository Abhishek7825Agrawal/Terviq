import type { Contract } from "@/prisma/contract.d.js";

export type ProjectStatus = Contract["domain"]["namespaces"]["public"]["enum"]["ProjectStatus"]["members"][number]["name"];

export const PROJECT_STATUSES = [
  "PLANNED",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
] as const satisfies readonly ProjectStatus[];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  PLANNED: "Planned",
  IN_PROGRESS: "In progress",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  PLANNED: "border-brand-blue/20 bg-brand-blue/5 text-brand-blue",
  IN_PROGRESS: "border-brand-blue/30 bg-brand-blue/10 text-brand-blue",
  ON_HOLD: "border-brand-border bg-brand-off-white text-brand-grey",
  COMPLETED: "border-state-success-border bg-state-success-bg text-state-success",
  CANCELLED: "border-state-error-border bg-red-50 text-state-error",
};
