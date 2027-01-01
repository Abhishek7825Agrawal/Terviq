import { randomBytes } from "node:crypto";
import { z } from "zod";
import { MILESTONE_STATUSES } from "@/lib/admin/delivery-status";

const optionalText = (max: number, label: string) =>
  z
    .union([z.string(), z.null()])
    .optional()
    .transform((value) => {
      if (typeof value !== "string") return null;
      const trimmed = value.trim();
      return trimmed ? trimmed : null;
    })
    .refine((value) => value === null || value.length <= max, `${label} must be at most ${max} characters.`);

const optionalDate = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value, ctx) => {
    if (value === null || value === undefined) return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      ctx.addIssue({ code: "custom", message: "Enter a valid date." });
      return z.NEVER;
    }
    return parsed;
  });

const optionalIdSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  })
  .refine((value) => value === null || value.length <= 80, "Invalid reference ID.");

function validateMilestoneDates(
  data: { startDate: Date | null; dueDate: Date | null },
  ctx: z.RefinementCtx,
) {
  if (data.startDate && data.dueDate && data.dueDate.getTime() < data.startDate.getTime()) {
    ctx.addIssue({
      code: "custom",
      path: ["dueDate"],
      message: "Due date must be on or after the start date.",
    });
  }
}

export const milestoneCreateSchema = z
  .object({
    title: z.string().trim().min(2, "Milestone title must be at least 2 characters.").max(160),
    description: optionalText(5000, "Description"),
    sortOrder: z.number().int().min(0, "Sort order cannot be negative.").max(10_000).default(0),
    startDate: optionalDate,
    dueDate: optionalDate,
    status: z.enum(MILESTONE_STATUSES).default("PLANNED"),
    progress: z.number().int().min(0).max(100).default(0),
  })
  .strict()
  .superRefine(validateMilestoneDates);

export const milestoneUpdateSchema = z
  .object({
    title: z.string().trim().min(2, "Milestone title must be at least 2 characters.").max(160),
    description: optionalText(5000, "Description"),
    sortOrder: z.number().int().min(0, "Sort order cannot be negative.").max(10_000),
    startDate: optionalDate,
    dueDate: optionalDate,
    status: z.enum(MILESTONE_STATUSES),
    progress: z.number().int().min(0).max(100),
  })
  .strict()
  .superRefine(validateMilestoneDates);

export const deliverableCreateSchema = z
  .object({
    title: z.string().trim().min(2, "Deliverable title must be at least 2 characters.").max(160),
    description: optionalText(5000, "Description"),
    milestoneId: optionalIdSchema,
    deliverableKey: z
      .union([z.string(), z.null()])
      .optional()
      .transform((value) => {
        if (typeof value !== "string") return null;
        const trimmed = value.trim().toLowerCase();
        return trimmed ? trimmed : null;
      })
      .refine(
        (value) => value === null || (value.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)),
        "Deliverable key must use lowercase letters, numbers, and hyphens.",
      ),
    version: z.number().int().min(1).max(10_000).optional(),
  })
  .strict();

export const deliverableUpdateSchema = z
  .object({
    title: z.string().trim().min(2, "Deliverable title must be at least 2 characters.").max(160),
    description: optionalText(5000, "Description"),
    milestoneId: optionalIdSchema,
  })
  .strict();

export const revisionCreateSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(10, "Please describe the requested revision in at least 10 characters.")
      .max(5000, "Revision description is too long."),
  })
  .strict();

export const revisionAdminUpdateSchema = z
  .object({
    status: z.enum(["IN_REVIEW", "RESOLVED", "DECLINED"]),
    adminResponse: optionalText(5000, "Admin response"),
  })
  .strict();

export function newDeliverableKey() {
  return `dlv-${randomBytes(4).toString("hex")}`;
}

export type MilestoneCreateInput = z.infer<typeof milestoneCreateSchema>;
export type MilestoneUpdateInput = z.infer<typeof milestoneUpdateSchema>;
export type DeliverableCreateInput = z.infer<typeof deliverableCreateSchema>;
export type DeliverableUpdateInput = z.infer<typeof deliverableUpdateSchema>;
export type RevisionAdminUpdateInput = z.infer<typeof revisionAdminUpdateSchema>;
