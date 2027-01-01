import { getPortalProjectDeliverables } from "@/lib/portal/delivery";
import { portalJson } from "@/lib/portal/mutation-guard";
import { PortalUnauthorizedError, requirePortalClient } from "@/lib/portal/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectId: string }> },
) {
  let client;
  try {
    client = await requirePortalClient();
  } catch (error) {
    if (error instanceof PortalUnauthorizedError) {
      return portalJson({ ok: false, error: "Authentication required." }, 401);
    }
    return portalJson({ ok: false, error: "Unable to load deliverables." }, 503);
  }

  const { projectId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80) {
    return portalJson({ ok: false, error: "Project not found." }, 404);
  }

  try {
    const data = await getPortalProjectDeliverables(normalizedProjectId, client.clientId);
    if (!data) return portalJson({ ok: false, error: "Project not found." }, 404);
    return portalJson({ ok: true, ...data }, 200);
  } catch {
    return portalJson({ ok: false, error: "Unable to load deliverables." }, 503);
  }
}
