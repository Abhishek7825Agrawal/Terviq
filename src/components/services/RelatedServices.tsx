import { ArrowRight } from "lucide-react";
import { Button } from "@/components/common/button";
import { Section, SectionHeading } from "@/components/layout/section";
import { ServiceCardGrid } from "@/components/services/ServiceCardGrid";
import type { ServiceSummary } from "@/config/services";

export function RelatedServices({ services }: { services: ServiceSummary[] }) {
  if (services.length === 0) return null;
  return (
    <Section tone="light">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <SectionHeading eyebrow="Related services" title="Continue exploring." description="These services may be relevant to the needs discussed above." />
        <Button href="/services" variant="text" className="self-start px-0 sm:mb-1 sm:self-auto">All services <ArrowRight aria-hidden="true" className="size-4" /></Button>
      </div>
      <div className="mt-8"><ServiceCardGrid services={services} columns={3} /></div>
    </Section>
  );
}
