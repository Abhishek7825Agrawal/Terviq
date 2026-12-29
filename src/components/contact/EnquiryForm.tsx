"use client";

import { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { CheckboxField, SelectField, TextareaField, TextInput } from "@/components/ui/form-fields";
import { enquiryInputSchema } from "@/lib/enquiries/validation";

export type EnquiryServiceOption = { label: string; value: string };

type EnquiryFormProps = { serviceOptions: EnquiryServiceOption[] };
type FormValues = {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  description: string;
  companyName: string;
  budget: string;
  timeline: string;
  referenceWebsite: string;
  additionalRequirements: string;
  privacyConsent: boolean;
};

const initialValues: FormValues = {
  fullName: "", email: "", phone: "", service: "", description: "", companyName: "",
  budget: "", timeline: "", referenceWebsite: "", additionalRequirements: "", privacyConsent: false,
};

const budgetOptions = [
  "Under ₹10,000", "₹10,000–₹25,000", "₹25,000–₹50,000", "₹50,000–₹1,00,000", "Above ₹1,00,000", "Not Decided",
];
const timelineOptions = ["ASAP", "Within 2 Weeks", "Within 1 Month", "1–3 Months", "Flexible"];

export function EnquiryForm({ serviceOptions }: EnquiryFormProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ enquiryNumber: string; acknowledgementStatus: string } | null>(null);
  const [serverError, setServerError] = useState("");
  const websiteField = useRef<HTMLInputElement>(null);
  const idempotencyKey = useRef<string | null>(null);

  function setField<K extends keyof FormValues>(name: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || result) return;
    setServerError("");
    const parsed = enquiryInputSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "");
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      event.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(nextErrors)[0]}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    idempotencyKey.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey.current },
        body: JSON.stringify({ ...parsed.data, website: websiteField.current?.value ?? "" }),
      });
      const data = await response.json() as { ok?: boolean; enquiryNumber?: string; acknowledgementStatus?: string; error?: string; fieldErrors?: Record<string, string> };
      if (!response.ok || !data.ok || !data.enquiryNumber) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerError(data.error || "We couldn’t submit your enquiry. Please try again.");
        return;
      }
      setResult({ enquiryNumber: data.enquiryNumber, acknowledgementStatus: data.acknowledgementStatus ?? "unavailable" });
    } catch {
      setServerError("We couldn’t reach the enquiry service. Your details are still on this form; please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-brand-blue/20 bg-brand-blue/5 p-6 sm:p-8" role="status" aria-live="polite">
        <CheckCircle2 aria-hidden="true" className="size-9 text-brand-blue" />
        <h3 className="mt-4 text-xl font-semibold text-brand-black">Your enquiry is recorded.</h3>
        <p className="mt-2 text-sm leading-6 text-brand-grey">Your reference number is <strong className="text-brand-black">{result.enquiryNumber}</strong>. Keep it for follow-up.</p>
        {result.acknowledgementStatus !== "sent" && <p className="mt-3 text-sm text-brand-grey">We couldn&apos;t confirm email acknowledgement. Your enquiry was saved successfully.</p>}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5" aria-busy={submitting}>
      <div className="absolute -left-[10000px] top-auto size-px overflow-hidden" aria-hidden="true">
        <label htmlFor="enquiry-website">Leave this field empty</label>
        <input ref={websiteField} id="enquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextInput label="Full name" name="fullName" value={values.fullName} onChange={(event) => setField("fullName", event.target.value)} required autoComplete="name" error={errors.fullName} />
        <TextInput label="Email address" name="email" type="email" value={values.email} onChange={(event) => setField("email", event.target.value)} required autoComplete="email" error={errors.email} />
        <TextInput label="Phone number" name="phone" type="tel" value={values.phone} onChange={(event) => setField("phone", event.target.value)} required autoComplete="tel" error={errors.phone} />
        <SelectField label="Service interested in" name="service" value={values.service} onChange={(event) => setField("service", event.target.value)} required error={errors.service} options={[{ label: "Choose a service", value: "" }, ...serviceOptions]} />
        <TextInput label="Company name" name="companyName" value={values.companyName} onChange={(event) => setField("companyName", event.target.value)} autoComplete="organization" error={errors.companyName} />
        <SelectField label="Estimated budget" name="budget" value={values.budget} onChange={(event) => setField("budget", event.target.value)} hint="Indicative estimates in Indian Rupees (₹)." error={errors.budget} options={[{ label: "Choose a range", value: "" }, ...budgetOptions.map((label) => ({ label, value: label }))]} />
        <SelectField label="Expected timeline" name="timeline" value={values.timeline} onChange={(event) => setField("timeline", event.target.value)} error={errors.timeline} options={[{ label: "Choose a timeline", value: "" }, ...timelineOptions.map((label) => ({ label, value: label }))]} />
        <TextInput label="Reference website" name="referenceWebsite" type="url" value={values.referenceWebsite} onChange={(event) => setField("referenceWebsite", event.target.value)} placeholder="https://example.com" error={errors.referenceWebsite} />
      </div>

      <TextareaField label="Project description" name="description" value={values.description} onChange={(event) => setField("description", event.target.value)} required rows={5} hint="Share the goal, current challenge, or outcome you have in mind." error={errors.description} />
      <TextareaField label="Additional requirements" name="additionalRequirements" value={values.additionalRequirements} onChange={(event) => setField("additionalRequirements", event.target.value)} rows={4} error={errors.additionalRequirements} />

      <CheckboxField
        label={<span>I agree that Terviq Technologies may use these details to respond to my enquiry. Read the <Link className="font-medium text-brand-blue underline underline-offset-2" href="/privacy-policy">privacy policy</Link>.</span>}
        name="privacyConsent"
        checked={values.privacyConsent}
        onChange={(event) => setField("privacyConsent", event.target.checked)}
        error={errors.privacyConsent}
      />

      {serverError && <p className="rounded-lg border border-state-error-border bg-state-error/5 px-4 py-3 text-sm text-state-error" role="alert">{serverError}</p>}
      <button type="submit" disabled={submitting} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:cursor-wait disabled:opacity-70 sm:w-auto">
        {submitting ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Sending enquiry…</> : <>Send enquiry <ArrowRight aria-hidden="true" className="size-4" /></>}
      </button>
    </form>
  );
}
