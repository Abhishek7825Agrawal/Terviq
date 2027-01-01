import { getAdminProjectRevisions } from "@/lib/admin/delivery";
import { REVISION_REQUEST_STATUSES } from "@/lib/admin/delivery-status";
import { adminJson } from "@/lib/admin/mutation-guard";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ projectId: string }> },
) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return adminJson({ ok: false, error: "Authentication required." }, 401);
    }
    return adminJson({ ok: false, error: "Unable to load revision requests." }, 503);
  }

  const { projectId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80) {
    return adminJson({ ok: false, error: "Project not found." }, 404);
  }

  const url = new URL(request.url);
  const rawStatus = url.searchParams.get("status");
  const status = REVISION_REQUEST_STATUSES.find((value) => value === rawStatus) ?? null;

  try {
    const revisions = await getAdminProjectRevisions(normalizedProjectId, status);
    if (!revisions) return adminJson({ ok: false, error: "Project not found." }, 404);
    return adminJson({ ok: true, revisions }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to load revision requests." }, 503);
  }
}
