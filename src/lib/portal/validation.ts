import { z } from "zod";

const optionalDisplayNameSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  })
  .refine(
    (value) => value === null || (value.length >= 2 && value.length <= 120),
    "Display name must be between 2 and 120 characters.",
  );

const strongPasswordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters.")
  .max(1024, "Password is too long.")
  .refine((value) => new TextEncoder().encode(value).byteLength <= 1024, "Password is too long.");

export const portalLoginSchema = z
  .object({
    email: z.email().max(254),
    password: z.string().min(1).max(1024),
  })
  .strict();

export const adminProvisionPortalSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254, "Email address is too long.")
      .transform((value) => value.toLowerCase()),
    displayName: optionalDisplayNameSchema,
    initialPassword: strongPasswordSchema,
    isActive: z.boolean().default(true),
  })
  .strict();

export const adminUpdatePortalAccessSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254, "Email address is too long.")
      .transform((value) => value.toLowerCase()),
    displayName: optionalDisplayNameSchema,
    isActive: z.boolean(),
    newPassword: z
      .union([z.string(), z.null()])
      .optional()
      .transform((value) => {
        if (typeof value !== "string") return null;
        return value.length > 0 ? value : null;
      })
      .refine(
        (value) => value === null || (value.length >= 12 && new TextEncoder().encode(value).byteLength <= 1024),
        "Reset password must be at least 12 characters and at most 1,024 bytes.",
      ),
  })
  .strict();

export type AdminProvisionPortalInput = z.infer<typeof adminProvisionPortalSchema>;
export type AdminUpdatePortalAccessInput = z.infer<typeof adminUpdatePortalAccessSchema>;

const portalPhoneSchema = z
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

const portalWebsiteSchema = z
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

export const portalProfileUpdateSchema = z
  .object({
    displayName: optionalDisplayNameSchema,
    primaryContactName: z
      .string()
      .trim()
      .min(2, "Primary contact name must be at least 2 characters.")
      .max(120, "Primary contact name is too long."),
    phone: portalPhoneSchema,
    website: portalWebsiteSchema,
  })
  .strict();

export const portalPasswordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password.").max(1024, "Password is too long."),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password.").max(1024, "Password is too long."),
  })
  .strict()
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "New password and confirmation do not match.",
  });

export type ValidatedPortalProfileInput = z.infer<typeof portalProfileUpdateSchema>;
