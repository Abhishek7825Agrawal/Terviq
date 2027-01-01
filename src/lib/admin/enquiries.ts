import "server-only";
import { redirect } from "next/navigation";
import { or } from "@prisma/orm-postgres/orm-client";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/admin/enquiry-status";
import { getDatabase } from "@/prisma/db";

export const ADMIN_ENQUIRY_PAGE_SIZE = 20;

const enquiryListFields = ["id", "enquiryNumber", "fullName", "email", "service", "status", "createdAt"] as const;
export type AdminEnquirySummary = {
  id: string;
  enquiryNumber: string;
  fullName: string;
  email: string;
  service: string;
  status: EnquiryStatus;
  createdAt: Date;
};

export type EnquirySearchFilters = { search: string; status: EnquiryStatus | null };

async function requireAdminPageAccess() {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) redirect("/admin/login");
    throw error;
  }
}

async function filteredEnquiries(filters: EnquirySearchFilters) {
  let collection = getDatabase().orm.public.Enquiry;
  if (filters.status) collection = collection.where({ status: filters.status });
  if (filters.search) {
    const pattern = `%${filters.search}%`;
    collection = collection.where((enquiry) => or(
      enquiry.enquiryNumber.ilike(pattern),
      enquiry.email.ilike(pattern),
      enquiry.fullName.ilike(pattern),
    ));
  }
  return collection;
}

export async function getAdminDashboardData() {
  await requireAdminPageAccess();
  const database = getDatabase();
  const [totalResult, groupedStatuses, recentEnquiries] = await Promise.all([
    database.orm.public.Enquiry.aggregate((aggregate) => ({ count: aggregate.count() })),
    database.orm.public.Enquiry.groupBy("status").aggregate((aggregate) => ({ count: aggregate.count() })),
    database.orm.public.Enquiry
      .select(...enquiryListFields)
      .orderBy((enquiry) => enquiry.createdAt.desc())
      .limit(6)
      .all(),
  ]);

  const statusCounts = Object.fromEntries(ENQUIRY_STATUSES.map((status) => [status, 0])) as Record<EnquiryStatus, number>;
  for (const row of groupedStatuses) statusCounts[row.status] = row.count;

  return { total: totalResult.count, statusCounts, recentEnquiries };
}

export async function getAdminEnquiriesPage(filters: EnquirySearchFilters, requestedPage: number) {
  await requireAdminPageAccess();
  const collection = await filteredEnquiries(filters);
  const countResult = await collection.aggregate((aggregate) => ({ count: aggregate.count() }));
  const totalPages = Math.max(1, Math.ceil(countResult.count / ADMIN_ENQUIRY_PAGE_SIZE));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const enquiries = await collection
    .select(...enquiryListFields)
    .orderBy((enquiry) => enquiry.createdAt.desc())
    .orderBy((enquiry) => enquiry.enquiryNumber.asc())
    .limit(ADMIN_ENQUIRY_PAGE_SIZE)
    .offset((page - 1) * ADMIN_ENQUIRY_PAGE_SIZE)
    .all();

  return { enquiries, page, totalPages, total: countResult.count };
}

export async function getAdminEnquiryDetail(enquiryNumber: string) {
  await requireAdminPageAccess();
  const normalizedNumber = enquiryNumber.trim();
  if (!normalizedNumber || normalizedNumber.length > 80) return null;

  const database = getDatabase();
  const enquiry = await database.orm.public.Enquiry
    .where({ enquiryNumber: normalizedNumber })
    .select(
      "id",
      "enquiryNumber",
      "fullName",
      "email",
      "phone",
      "companyName",
      "service",
      "description",
      "budget",
      "timeline",
      "referenceWebsite",
      "additionalRequirements",
      "privacyConsentAt",
      "status",
      "createdAt",
      "updatedAt",
    )
    .first();
  if (!enquiry) return null;

  const [history, internalNotes, followUps, linkedClient] = await Promise.all([
    database.orm.public.EnquiryStatusChange
      .where({ enquiryId: enquiry.id })
      .select("id", "previousStatus", "newStatus", "changedAt")
      .include("adminUser", (adminUser) => adminUser.select("email"))
      .orderBy((change) => change.changedAt.desc())
      .limit(200)
      .all(),
    database.orm.public.EnquiryInternalNote
      .where({ enquiryId: enquiry.id })
      .select("id", "body", "createdAt")
      .include("adminUser", (adminUser) => adminUser.select("email"))
      .orderBy((note) => note.createdAt.desc())
      .limit(200)
      .all(),
    database.orm.public.EnquiryFollowUp
      .where({ enquiryId: enquiry.id })
      .select("id", "scheduledFor", "createdAt", "completedAt")
      .include("createdByAdmin", (admin) => admin.select("email"))
      .include("completedByAdmin", (admin) => admin.select("email"))
      .orderBy((followUp) => followUp.createdAt.desc())
      .limit(200)
      .all(),
    database.orm.public.Client
      .where({ sourceEnquiryId: enquiry.id })
      .select("id", "clientNumber", "name")
      .first(),
  ]);

  return { enquiry, history: history.reverse(), internalNotes: internalNotes.reverse(), followUps: followUps.reverse(), linkedClient };
}
