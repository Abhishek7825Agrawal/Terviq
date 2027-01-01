import { convertEnquiryToClient } from "@/lib/admin/clients";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ enquiryNumber: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: false,
    unavailableMessage: "Unable to convert this enquiry.",
  });
  if (!guard.ok) return guard.response;

  const { enquiryNumber } = await context.params;
  if (!enquiryNumber || enquiryNumber.length > 80) {
    return adminJson({ ok: false, error: "Enquiry not found." }, 404);
  }

  try {
    const result = await convertEnquiryToClient(enquiryNumber, guard.admin.id);
    switch (result.kind) {
      case "not_found":
        return adminJson({ ok: false, error: "Enquiry not found." }, 404);
      case "rejected":
        return adminJson({ ok: false, error: "Rejected enquiries cannot be converted to clients." }, 409);
      case "already_converted":
        return adminJson(
          {
            ok: false,
            error: "This enquiry has already been converted to a client.",
            client: result.client,
          },
          409,
        );
      case "invalid_client_data":
        return adminJson(
          {
            ok: false,
            error: "Enquiry is missing valid client contact details required for conversion.",
            fieldErrors: result.fieldErrors,
          },
          400,
        );
      case "converted":
        return adminJson({ ok: true, client: result.client }, 201);
    }
  } catch {
    return adminJson({ ok: false, error: "Unable to convert this enquiry." }, 503);
  }
}
