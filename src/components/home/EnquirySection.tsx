import { Container } from "@/components/common/container";
import { Section } from "@/components/layout/section";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { allServiceSummaries } from "@/config/services";

const serviceOptions = allServiceSummaries.map(({ slug, title }) => ({ value: slug, label: title }));

export function EnquirySection() {
  return (
    <Section id="contact" aria-labelledby="enquiry-heading" tone="light" className="py-16 sm:py-20 lg:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="max-w-lg">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Contact Terviq</p>
            <h2 id="enquiry-heading" className="mt-4 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">Tell us what you&apos;re working on.</h2>
            <p className="mt-4 text-base leading-7 text-brand-grey">Share a little about your project or security needs. We&apos;ll use your details to understand the enquiry and respond.</p>
            <p className="mt-6 border-l-2 border-brand-blue pl-4 text-sm leading-6 text-brand-grey">For security services, assessments begin only after written authorization, a defined scope, and agreed rules of engagement.</p>
          </div>
          <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm sm:p-8">
            <EnquiryForm serviceOptions={serviceOptions} />
          </div>
        </div>
      </Container>
    </Section>
  );
}
