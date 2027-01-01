import { z } from "zod";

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

const optionalBoundedText = (max: number, label: string) =>
  z
    .union([z.string(), z.null()])
    .optional()
    .transform((value) => {
      if (typeof value !== "string") return null;
      const trimmed = value.trim();
      return trimmed ? trimmed : null;
    })
    .refine((value) => value === null || value.length <= max, `${label} must be at most ${max} characters.`);

export const adminProfileUpdateSchema = z
  .object({
    displayName: z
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
      ),
  })
  .strict();

export const adminPasswordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password.").max(1024, "Password is too long."),
    newPassword: z
      .string()
      .min(12, "New password must be at least 12 characters.")
      .max(1024, "New password is too long.")
      .refine((value) => new TextEncoder().encode(value).byteLength <= 1024, "New password is too long."),
    confirmPassword: z.string().min(1, "Confirm your new password.").max(1024, "Password is too long."),
  })
  .strict()
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "New password and confirmation do not match.",
  });

export const businessProfileUpdateSchema = z
  .object({
    businessName: z
      .string()
      .trim()
      .min(2, "Business name must be at least 2 characters.")
      .max(160, "Business name is too long."),
    tagline: optionalBoundedText(240, "Tagline"),
    contactEmail: z
      .string()
      .trim()
      .email("Enter a valid contact email address.")
      .max(254, "Email address is too long.")
      .transform((value) => value.toLowerCase()),
    contactPhone: phoneSchema,
    website: optionalWebsiteSchema,
    address: optionalBoundedText(500, "Business address"),
    description: optionalBoundedText(2000, "Business description"),
  })
  .strict();

export type ValidatedBusinessProfileInput = z.infer<typeof businessProfileUpdateSchema>;
