import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));
const budgetOptions = ["Under ₹10,000", "₹10,000–₹25,000", "₹25,000–₹50,000", "₹50,000–₹1,00,000", "Above ₹1,00,000", "Not Decided"] as const;
const timelineOptions = ["ASAP", "Within 2 Weeks", "Within 1 Month", "1–3 Months", "Flexible"] as const;

export const enquiryInputSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  phone: z.string().trim().min(7, "Enter a valid phone number.").max(30)
    .regex(/^\+?[0-9\s().-]+$/, "Enter a valid phone number.")
    .refine((value) => value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15, "Enter a valid phone number."),
  service: z.string().trim().min(1, "Select a service.").max(100),
  description: z.string().trim().min(20, "Please add at least 20 characters.").max(5000),
  companyName: optionalText(160),
  budget: z.enum(budgetOptions).optional().or(z.literal("")),
  timeline: z.enum(timelineOptions).optional().or(z.literal("")),
  referenceWebsite: optionalText(2048).refine((value) => !value || z.url({ protocol: /^https?$/i }).safeParse(value).success, "Enter a valid website URL."),
  additionalRequirements: optionalText(5000),
  privacyConsent: z.literal(true, { error: "Please agree to the privacy notice before submitting." }),
});

export type EnquiryInput = z.infer<typeof enquiryInputSchema>;

export function normalizeEnquiryInput(input: EnquiryInput): EnquiryInput {
  const phone = input.phone.trim().replace(/[\s().-]/g, "");
  return {
    ...input,
    fullName: input.fullName.replace(/\s+/g, " "),
    email: input.email.trim().toLowerCase(),
    phone,
    service: input.service.trim(),
    description: input.description.trim(),
    companyName: cleanOptional(input.companyName),
    budget: input.budget || undefined,
    timeline: input.timeline || undefined,
    referenceWebsite: cleanOptional(input.referenceWebsite),
    additionalRequirements: cleanOptional(input.additionalRequirements),
  };
}

function cleanOptional(value: string | undefined) {
  const cleaned = value?.trim();
  return cleaned || undefined;
}
