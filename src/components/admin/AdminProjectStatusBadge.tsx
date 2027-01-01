import { PROJECT_STATUS_LABELS, PROJECT_STATUS_STYLES, type ProjectStatus } from "@/lib/admin/project-status";

export function AdminProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${PROJECT_STATUS_STYLES[status]}`}>
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}
