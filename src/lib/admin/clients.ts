import "server-only";
import { redirect } from "next/navigation";
import { or } from "@prisma/orm-postgres/orm-client";
import { recordAdminAuditEvent } from "@/lib/admin/audit";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import {
  clientFieldsSchema,
  formatZodFieldErrors,
  isUniqueViolation,
  newClientNumber,
} from "@/lib/admin/client-project-validation";
import { getDatabase } from "@/prisma/db";

export const ADMIN_CLIENT_PAGE_SIZE = 20;

const clientListFields = [
  "id",
  "clientNumber",
  "name",
  "primaryContactName",
  "email",
  "phone",
  "website",
  "sourceEnquiryId",
  "createdAt",
  "updatedAt",
] as const;

export type ClientSearchFilters = {
  search: string;
};

async function requireAdminPageAccess() {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) redirect("/admin/login");
    throw error;
  }
}

function normalizeSearch(search: string) {
  return search.trim().slice(0, 100);
}

export async function getAdminClientsPage(filters: ClientSearchFilters, requestedPage: number) {
  await requireAdminPageAccess();
  const database = getDatabase();
  const search = normalizeSearch(filters.search);

  let collection = database.orm.public.Client;
  if (search) {
    const pattern = `%${search}%`;
    collection = collection.where((client) =>
      or(
        client.clientNumber.ilike(pattern),
        client.name.ilike(pattern),
        client.email.ilike(pattern),
        client.primaryContactName.ilike(pattern),
      ),
    );
  }

  const countResult = await collection.aggregate((aggregate) => ({ count: aggregate.count() }));
  const totalPages = Math.max(1, Math.ceil(countResult.count / ADMIN_CLIENT_PAGE_SIZE));
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  const clients = await collection
    .select(...clientListFields)
    .orderBy((client) => client.createdAt.desc())
    .orderBy((client) => client.clientNumber.asc())
    .limit(ADMIN_CLIENT_PAGE_SIZE)
    .offset((page - 1) * ADMIN_CLIENT_PAGE_SIZE)
    .all();

  return { clients, page, totalPages, total: countResult.count };
}

export async function getAdminClientFilterOptions() {
  await requireAdminPageAccess();
  return getDatabase().orm.public.Client
    .select("id", "clientNumber", "name")
    .orderBy((client) => client.name.asc())
    .limit(200)
    .all();
}

export async function getAdminClientDetail(clientId: string) {
  await requireAdminPageAccess();
  const normalizedId = clientId.trim();
  if (!normalizedId || normalizedId.length > 80) return null;

  const database = getDatabase();
  const client = await database.orm.public.Client
    .where({ id: normalizedId })
    .select(...clientListFields)
    .include("sourceEnquiry", (enquiry) =>
      enquiry.select("id", "enquiryNumber", "fullName", "email", "service", "status", "createdAt"),
    )
    .include("createdByAdmin", (admin) => admin.select("email"))
    .first();

  if (!client) return null;

  const [projects, portalUser] = await Promise.all([
    database.orm.public.Project
      .where({ clientId: client.id })
      .select(
        "id",
        "projectNumber",
        "title",
        "status",
        "progress",
        "budgetAmount",
        "currencyCode",
        "startDate",
        "targetDate",
        "createdAt",
        "updatedAt",
      )
      .orderBy((project) => project.updatedAt.desc())
      .limit(100)
      .all(),
    database.orm.public.ClientUser
      .where({ clientId: client.id })
      .select("id", "email", "displayName", "isActive", "lastLoginAt", "createdAt", "updatedAt")
      .first(),
  ]);

  return { client, projects, portalUser };
}

export type ConvertEnquiryResult =
  | { kind: "not_found" }
  | { kind: "rejected" }
  | { kind: "already_converted"; client: { id: string; clientNumber: string; name: string } }
  | { kind: "invalid_client_data"; fieldErrors: Record<string, string> }
  | { kind: "converted"; client: { id: string; clientNumber: string; name: string } };

export async function convertEnquiryToClient(enquiryNumber: string, adminId: string): Promise<ConvertEnquiryResult> {
  const normalizedNumber = enquiryNumber.trim();
  if (!normalizedNumber || normalizedNumber.length > 80) return { kind: "not_found" };

  return getDatabase().transaction(async (tx) => {
    const enquiry = await tx.orm.public.Enquiry
      .where({ enquiryNumber: normalizedNumber })
      .forUpdate()
      .select("id", "enquiryNumber", "fullName", "email", "phone", "companyName", "referenceWebsite", "status")
      .first();

    if (!enquiry) return { kind: "not_found" };

    const existingClient = await tx.orm.public.Client
      .where({ sourceEnquiryId: enquiry.id })
      .select("id", "clientNumber", "name")
      .first();

    if (existingClient) {
      return { kind: "already_converted", client: existingClient };
    }

    if (enquiry.status === "REJECTED") {
      return { kind: "rejected" };
    }

    const candidateName = enquiry.companyName?.trim() || enquiry.fullName.trim();
    const parsedClient = clientFieldsSchema.safeParse({
      name: candidateName,
      primaryContactName: enquiry.fullName,
      email: enquiry.email,
      phone: enquiry.phone,
      website: enquiry.referenceWebsite,
    });

    if (!parsedClient.success) {
      return {
        kind: "invalid_client_data",
        fieldErrors: formatZodFieldErrors(parsedClient.error),
      };
    }

    let createdClient: { id: string; clientNumber: string; name: string } | undefined;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        createdClient = await tx.orm.public.Client.create({
          clientNumber: newClientNumber(),
          name: parsedClient.data.name,
          primaryContactName: parsedClient.data.primaryContactName,
          email: parsedClient.data.email,
          phone: parsedClient.data.phone,
          website: parsedClient.data.website,
          sourceEnquiryId: enquiry.id,
          createdByAdminUserId: adminId,
        });
        break;
      } catch (error) {
        if (!isUniqueViolation(error) || attempt === 2) throw error;
        const concurrentClient = await tx.orm.public.Client
          .where({ sourceEnquiryId: enquiry.id })
          .select("id", "clientNumber", "name")
          .first();
        if (concurrentClient) {
          return { kind: "already_converted", client: concurrentClient };
        }
      }
    }

    if (!createdClient) {
      throw new Error("CLIENT_CREATION_FAILED");
    }

    if (enquiry.status !== "CONVERTED") {
      await tx.orm.public.Enquiry.where({ id: enquiry.id }).updateFirst({ status: "CONVERTED" });
      await tx.orm.public.EnquiryStatusChange.create({
        enquiryId: enquiry.id,
        adminUserId: adminId,
        previousStatus: enquiry.status,
        newStatus: "CONVERTED",
      });
    }

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "ENQUIRY_CONVERTED",
        targetType: "ENQUIRY",
        targetId: enquiry.enquiryNumber,
        summary: `Converted enquiry ${enquiry.enquiryNumber} to client ${createdClient.clientNumber}.`,
      },
      tx,
    );

    return {
      kind: "converted",
      client: {
        id: createdClient.id,
        clientNumber: createdClient.clientNumber,
        name: createdClient.name,
      },
    };
  });
}
