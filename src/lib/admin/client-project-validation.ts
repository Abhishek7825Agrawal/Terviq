import { randomBytes } from "node:crypto";
import { BigNumber } from "@prisma/orm-postgres/runtime";
import { z } from "zod";
import { PROJECT_STATUSES } from "@/lib/admin/project-status";

export const SUPPORTED_CURRENCY_CODES = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "AED",
  "SGD",
  "AUD",
  "CAD",
  "JPY",
  "CHF",
] as const;

const supportedCurrencySet = new Set<string>(SUPPORTED_CURRENCY_CODES);

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number.")
  .max(30, "Enter a valid phone number.")
  .regex(/^\+?[0-9\s().-]+$/, "Enter a valid phone number.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 7 && digits <= 15;
  }, "Enter a valid phone number.")
  .transform((value) => value.replace(/[\s().-]/g, ""));

const optionalWebsiteSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  })
  .refine(
    (value) => value === null || (value.length <= 2048 && z.url({ protocol: /^https?$/i }).safeParse(value).success),
    "Enter a valid http or https website URL.",
  );

export const clientFieldsSchema = z
  .object({
    name: z.string().trim().min(2, "Client name must be at least 2 characters.").max(160, "Client name is too long."),
    primaryContactName: z
      .string()
      .trim()
      .min(2, "Primary contact name must be at least 2 characters.")
      .max(120, "Primary contact name is too long."),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254, "Email address is too long.")
      .transform((value) => value.toLowerCase()),
    phone: phoneSchema,
    website: optionalWebsiteSchema,
  })
  .strict();

export type ValidatedClientFields = z.infer<typeof clientFieldsSchema>;

const optionalBudgetSchema = z
  .union([z.number(), z.string(), z.null()])
  .optional()
  .transform((value, ctx) => {
    if (value === null || value === undefined) return null;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return null;
      if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
        ctx.addIssue({ code: "custom", message: "Enter a valid non-negative budget amount with up to 2 decimals." });
        return z.NEVER;
      }
      const numeric = Number(trimmed);
      if (!Number.isFinite(numeric) || numeric < 0 || numeric > 999_999_999_999.99) {
        ctx.addIssue({ code: "custom", message: "Budget amount is out of range." });
        return z.NEVER;
      }
      return new BigNumber(numeric.toFixed(2));
    }
    if (!Number.isFinite(value) || value < 0 || value > 999_999_999_999.99) {
      ctx.addIssue({ code: "custom", message: "Enter a valid non-negative budget amount." });
      return z.NEVER;
    }
    if (Math.round(value * 100) !== Number((value * 100).toFixed(6))) {
      ctx.addIssue({ code: "custom", message: "Budget amount supports at most 2 decimal places." });
      return z.NEVER;
    }
    return new BigNumber(value.toFixed(2));
  });

const optionalCurrencySchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value, ctx) => {
    if (value === null || value === undefined) return null;
    const normalized = value.trim().toUpperCase();
    if (!normalized) return null;
    if (!supportedCurrencySet.has(normalized)) {
      ctx.addIssue({
        code: "custom",
        message: `Select a supported ISO 4217 currency (${SUPPORTED_CURRENCY_CODES.join(", ")}).`,
      });
      return z.NEVER;
    }
    return normalized;
  });

const optionalDateSchema = z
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

function validateProjectCrossFields(
  data: {
    budgetAmount: BigNumber | null;
    currencyCode: string | null;
    startDate: Date | null;
    targetDate: Date | null;
  },
  ctx: z.RefinementCtx,
) {
  if ((data.budgetAmount === null) !== (data.currencyCode === null)) {
    const missingField = data.budgetAmount === null ? "budgetAmount" : "currencyCode";
    ctx.addIssue({
      code: "custom",
      path: [missingField],
      message: "Budget amount and currency code must be provided together.",
    });
  }
  if (data.startDate && data.targetDate && data.targetDate.getTime() < data.startDate.getTime()) {
    ctx.addIssue({
      code: "custom",
      path: ["targetDate"],
      message: "Target date must be on or after the start date.",
    });
  }
}

export const projectCreateSchema = z
  .object({
    title: z.string().trim().min(2, "Project title must be at least 2 characters.").max(160, "Project title is too long."),
    description: z
      .string()
      .trim()
      .min(10, "Project description must be at least 10 characters.")
      .max(5000, "Project description is too long."),
    budgetAmount: optionalBudgetSchema,
    currencyCode: optionalCurrencySchema,
    startDate: optionalDateSchema,
    targetDate: optionalDateSchema,
    status: z.enum(PROJECT_STATUSES).default("PLANNED"),
    progress: z.number().int("Progress must be a whole number.").min(0, "Progress must be between 0 and 100.").max(100, "Progress must be between 0 and 100.").default(0),
  })
  .strict()
  .superRefine(validateProjectCrossFields);

export const projectUpdateSchema = z
  .object({
    title: z.string().trim().min(2, "Project title must be at least 2 characters.").max(160, "Project title is too long."),
    description: z
      .string()
      .trim()
      .min(10, "Project description must be at least 10 characters.")
      .max(5000, "Project description is too long."),
    budgetAmount: optionalBudgetSchema,
    currencyCode: optionalCurrencySchema,
    startDate: optionalDateSchema,
    targetDate: optionalDateSchema,
    status: z.enum(PROJECT_STATUSES),
    progress: z.number().int("Progress must be a whole number.").min(0, "Progress must be between 0 and 100.").max(100, "Progress must be between 0 and 100."),
  })
  .strict()
  .superRefine(validateProjectCrossFields);

export type ValidatedProjectInput = z.infer<typeof projectCreateSchema>;

export function newClientNumber() {
  const year = new Date().getUTCFullYear();
  return `TVQ-CL-${year}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export function newProjectNumber() {
  const year = new Date().getUTCFullYear();
  return `TVQ-PRJ-${year}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export function isUniqueViolation(error: unknown) {
  return typeof error === "object" && error !== null && "sqlState" in error && error.sqlState === "23505";
}

export function formatZodFieldErrors(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
  }
  return fieldErrors;
}
