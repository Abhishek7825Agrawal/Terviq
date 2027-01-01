import "server-only";
import { redirect } from "next/navigation";
import { or } from "@prisma/orm-postgres/orm-client";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import type { ProjectStatus } from "@/lib/admin/project-status";
import { getDatabase } from "@/prisma/db";

export const ADMIN_PROJECT_PAGE_SIZE = 20;

const projectListFields = [
  "id",
  "projectNumber",
  "clientId",
  "title",
  "budgetAmount",
  "currencyCode",
  "startDate",
  "targetDate",
  "status",
  "progress",
  "createdAt",
  "updatedAt",
] as const;

export type ProjectSearchFilters = {
  search: string;
  status: ProjectStatus | null;
  clientId: string | null;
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

export async function getAdminProjectsPage(filters: ProjectSearchFilters, requestedPage: number) {
  await requireAdminPageAccess();
  const database = getDatabase();
  const search = normalizeSearch(filters.search);
  const clientId = filters.clientId?.trim() || null;

  let collection = database.orm.public.Project;
  if (filters.status) collection = collection.where({ status: filters.status });
  if (clientId) collection = collection.where({ clientId });

  if (search) {
    const pattern = `%${search}%`;
    const matchingClients = await database.orm.public.Client
      .where((client) => or(client.name.ilike(pattern), client.clientNumber.ilike(pattern)))
      .select("id")
      .limit(100)
      .all();

    const matchingClientIds = matchingClients.map((client) => client.id);
    collection = collection.where((project) =>
      matchingClientIds.length > 0
        ? or(
            project.projectNumber.ilike(pattern),
            project.title.ilike(pattern),
            project.clientId.in(matchingClientIds),
          )
        : or(project.projectNumber.ilike(pattern), project.title.ilike(pattern)),
    );
  }

  const countResult = await collection.aggregate((aggregate) => ({ count: aggregate.count() }));
  const totalPages = Math.max(1, Math.ceil(countResult.count / ADMIN_PROJECT_PAGE_SIZE));
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  const projects = await collection
    .select(...projectListFields)
    .include("client", (client) => client.select("id", "clientNumber", "name"))
    .orderBy((project) => project.updatedAt.desc())
    .orderBy((project) => project.projectNumber.asc())
    .limit(ADMIN_PROJECT_PAGE_SIZE)
    .offset((page - 1) * ADMIN_PROJECT_PAGE_SIZE)
    .all();

  return { projects, page, totalPages, total: countResult.count };
}

export async function getAdminProjectDetail(projectId: string) {
  await requireAdminPageAccess();
  const normalizedId = projectId.trim();
  if (!normalizedId || normalizedId.length > 80) return null;

  const database = getDatabase();
  return database.orm.public.Project
    .where({ id: normalizedId })
    .select(...projectListFields, "description")
    .include("client", (client) =>
      client.select("id", "clientNumber", "name", "primaryContactName", "email", "phone"),
    )
    .include("createdByAdmin", (admin) => admin.select("email"))
    .first();
}
