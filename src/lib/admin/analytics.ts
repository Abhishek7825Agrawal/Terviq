import "server-only";
import { redirect } from "next/navigation";
import { and } from "@prisma/orm-postgres/orm-client";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/admin/enquiry-status";
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/admin/project-status";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import { getDatabase } from "@/prisma/db";
import { getPgPool } from "@/prisma/pool";

export type DashboardDatePreset = "all" | "this_month" | "last_month" | "last_3_months" | "custom";

export type DashboardDateFilter = {
  preset: DashboardDatePreset;
  from: string;
  to: string;
  startDate: Date | null;
  endDate: Date | null;
  error: string | null;
};

async function requireAdminPageAccess() {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) redirect("/admin/login");
    throw error;
  }
}

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function parseUtcDayStart(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function parseUtcDayEnd(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T23:59:59.999Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function resolveDashboardDateFilter(
  rawPreset: string | undefined,
  rawFrom: string | undefined,
  rawTo: string | undefined,
  now = new Date(),
): DashboardDateFilter {
  const presetValues: readonly DashboardDatePreset[] = ["all", "this_month", "last_month", "last_3_months", "custom"];
  const preset = presetValues.includes(rawPreset as DashboardDatePreset)
    ? (rawPreset as DashboardDatePreset)
    : "all";

  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();

  if (preset === "this_month") {
    const startDate = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));
    return { preset, from: toIsoDate(startDate), to: toIsoDate(endDate), startDate, endDate, error: null };
  }

  if (preset === "last_month") {
    const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    return { preset, from: toIsoDate(startDate), to: toIsoDate(endDate), startDate, endDate, error: null };
  }

  if (preset === "last_3_months") {
    const startDate = new Date(Date.UTC(year, month - 2, 1, 0, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));
    return { preset, from: toIsoDate(startDate), to: toIsoDate(endDate), startDate, endDate, error: null };
  }

  if (preset === "custom") {
    const from = (rawFrom ?? "").trim();
    const to = (rawTo ?? "").trim();
    const startDate = from ? parseUtcDayStart(from) : null;
    const endDate = to ? parseUtcDayEnd(to) : null;

    if ((from && !startDate) || (to && !endDate)) {
      return { preset: "custom", from, to, startDate: null, endDate: null, error: "Enter valid custom dates (YYYY-MM-DD)." };
    }
    if (!startDate && !endDate) {
      return { preset: "custom", from: "", to: "", startDate: null, endDate: null, error: "Select a start or end date for the custom range." };
    }
    if (startDate && endDate && startDate.getTime() > endDate.getTime()) {
      return { preset: "custom", from, to, startDate: null, endDate: null, error: "Start date must be on or before end date." };
    }
    return { preset: "custom", from, to, startDate, endDate, error: null };
  }

  return { preset: "all", from: "", to: "", startDate: null, endDate: null, error: null };
}

function buildDateWhereSql(columnSql: string, startDate: Date | null, endDate: Date | null) {
  const clauses: string[] = [];
  const params: Date[] = [];
  if (startDate) {
    params.push(startDate);
    clauses.push(`${columnSql} >= $${params.length}`);
  }
  if (endDate) {
    params.push(endDate);
    clauses.push(`${columnSql} <= $${params.length}`);
  }
  return {
    whereSql: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

export async function getAdminAnalyticsDashboardData(filter: DashboardDateFilter) {
  await requireAdminPageAccess();
  const database = getDatabase();
  const pool = getPgPool();
  const now = new Date();
  const { startDate, endDate } = filter;

  let enquiryScope = database.orm.public.Enquiry;
  let clientScope = database.orm.public.Client;
  let projectScope = database.orm.public.Project;

  if (startDate && endDate) {
    enquiryScope = enquiryScope.where((e) => and(e.createdAt.gte(startDate), e.createdAt.lte(endDate)));
    clientScope = clientScope.where((c) => and(c.createdAt.gte(startDate), c.createdAt.lte(endDate)));
    projectScope = projectScope.where((p) => and(p.createdAt.gte(startDate), p.createdAt.lte(endDate)));
  } else if (startDate) {
    enquiryScope = enquiryScope.where((e) => e.createdAt.gte(startDate));
    clientScope = clientScope.where((c) => c.createdAt.gte(startDate));
    projectScope = projectScope.where((p) => p.createdAt.gte(startDate));
  } else if (endDate) {
    enquiryScope = enquiryScope.where((e) => e.createdAt.lte(endDate));
    clientScope = clientScope.where((c) => c.createdAt.lte(endDate));
    projectScope = projectScope.where((p) => p.createdAt.lte(endDate));
  }

  const enquiryTrendRange = buildDateWhereSql(`"createdAt"`, startDate, endDate);
  const projectBudgetRange = buildDateWhereSql(`"createdAt"`, startDate, endDate);
  const budgetWhere = projectBudgetRange.whereSql
    ? `${projectBudgetRange.whereSql} AND "budgetAmount" IS NOT NULL AND "currencyCode" IS NOT NULL`
    : `WHERE "budgetAmount" IS NOT NULL AND "currencyCode" IS NOT NULL`;

  const [
    totalEnquiriesRes,
    groupedEnquiries,
    totalClientsRes,
    totalProjectsRes,
    groupedProjects,
    recentEnquiries,
    recentClients,
    recentProjects,
    upcomingProjects,
    delayedProjects,
    delayedCountRes,
    monthlyTrendRes,
    budgetRes,
    progressRes,
  ] = await Promise.all([
    enquiryScope.aggregate((a) => ({ count: a.count() })),
    enquiryScope.groupBy("status").aggregate((a) => ({ count: a.count() })),
    clientScope.aggregate((a) => ({ count: a.count() })),
    projectScope.aggregate((a) => ({ count: a.count() })),
    projectScope.groupBy("status").aggregate((a) => ({ count: a.count() })),
    enquiryScope
      .select("id", "enquiryNumber", "fullName", "email", "service", "status", "createdAt")
      .orderBy((e) => e.createdAt.desc())
      .limit(5)
      .all(),
    clientScope
      .select("id", "clientNumber", "name", "primaryContactName", "email", "createdAt")
      .orderBy((c) => c.createdAt.desc())
      .limit(5)
      .all(),
    projectScope
      .select("id", "projectNumber", "title", "status", "progress", "updatedAt")
      .include("client", (c) => c.select("id", "name"))
      .orderBy((p) => p.updatedAt.desc())
      .limit(5)
      .all(),
    database.orm.public.Project
      .where((p) =>
        and(
          p.status.in(["PLANNED", "IN_PROGRESS", "ON_HOLD"]),
          p.targetDate.gte(now),
        ),
      )
      .select("id", "projectNumber", "title", "status", "progress", "targetDate")
      .include("client", (c) => c.select("id", "name"))
      .orderBy((p) => p.targetDate.asc())
      .limit(5)
      .all(),
    database.orm.public.Project
      .where((p) =>
        and(
          p.status.in(["PLANNED", "IN_PROGRESS", "ON_HOLD"]),
          p.targetDate.lt(now),
        ),
      )
      .select("id", "projectNumber", "title", "status", "progress", "targetDate")
      .include("client", (c) => c.select("id", "name"))
      .orderBy((p) => p.targetDate.asc())
      .limit(5)
      .all(),
    database.orm.public.Project
      .where((p) =>
        and(
          p.status.in(["PLANNED", "IN_PROGRESS", "ON_HOLD"]),
          p.targetDate.lt(now),
        ),
      )
      .aggregate((a) => ({ count: a.count() })),
    pool.query<{ month_key: string; count: number }>(
      `SELECT to_char(date_trunc('month', "createdAt" AT TIME ZONE 'UTC'), 'YYYY-MM') AS month_key,
              count(*)::int AS count
       FROM public."Enquiry"
       ${enquiryTrendRange.whereSql}
       GROUP BY 1
       ORDER BY 1 ASC
       LIMIT 12`,
      enquiryTrendRange.params,
    ),
    pool.query<{ currency_code: string; total_budget: string; project_count: number }>(
      `SELECT "currencyCode" AS currency_code,
              to_char(SUM("budgetAmount"), 'FM999999999990.00') AS total_budget,
              count(*)::int AS project_count
       FROM public."Project"
       ${budgetWhere}
       GROUP BY "currencyCode"
       ORDER BY "currencyCode" ASC`,
      projectBudgetRange.params,
    ),
    pool.query<{
      avg_progress: number;
      q1: number;
      q2: number;
      q3: number;
      q4: number;
    }>(
      `SELECT COALESCE(ROUND(AVG(progress))::int, 0) AS avg_progress,
              count(*) FILTER (WHERE progress <= 25)::int AS q1,
              count(*) FILTER (WHERE progress > 25 AND progress <= 50)::int AS q2,
              count(*) FILTER (WHERE progress > 50 AND progress <= 75)::int AS q3,
              count(*) FILTER (WHERE progress > 75)::int AS q4
       FROM public."Project"
       ${projectBudgetRange.whereSql}`,
      projectBudgetRange.params,
    ),
  ]);

  const enquiryStatusCounts = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s, 0])) as Record<EnquiryStatus, number>;
  for (const row of groupedEnquiries) enquiryStatusCounts[row.status] = row.count;

  const projectStatusCounts = Object.fromEntries(PROJECT_STATUSES.map((s) => [s, 0])) as Record<ProjectStatus, number>;
  for (const row of groupedProjects) projectStatusCounts[row.status] = row.count;

  const totalEnquiries = totalEnquiriesRes.count;
  const convertedEnquiries = enquiryStatusCounts.CONVERTED;
  const conversionRate = totalEnquiries > 0 ? Math.round((convertedEnquiries / totalEnquiries) * 1000) / 10 : 0;

  const progressRow = progressRes.rows[0] ?? { avg_progress: 0, q1: 0, q2: 0, q3: 0, q4: 0 };

  return {
    overview: {
      totalEnquiries,
      totalClients: totalClientsRes.count,
      totalProjects: totalProjectsRes.count,
      activeProjects: projectStatusCounts.IN_PROGRESS,
      completedProjects: projectStatusCounts.COMPLETED,
    },
    enquiries: {
      statusCounts: enquiryStatusCounts,
      convertedCount: convertedEnquiries,
      conversionRate,
      monthlyTrends: monthlyTrendRes.rows.map((r) => ({ month: r.month_key, count: r.count })),
    },
    projects: {
      statusCounts: projectStatusCounts,
      averageProgress: progressRow.avg_progress,
      progressBuckets: [
        { label: "0–25%", count: progressRow.q1 },
        { label: "26–50%", count: progressRow.q2 },
        { label: "51–75%", count: progressRow.q3 },
        { label: "76–100%", count: progressRow.q4 },
      ],
      upcomingTargetDates: upcomingProjects,
      delayedCount: delayedCountRes.count,
      delayedProjects,
    },
    financial: {
      budgetsByCurrency: budgetRes.rows.map((r) => ({
        currencyCode: r.currency_code,
        totalBudget: r.total_budget,
        projectCount: r.project_count,
      })),
    },
    recentActivity: {
      enquiries: recentEnquiries,
      clients: recentClients,
      projects: recentProjects,
    },
  };
}
