import { Section, SectionHeading } from "@/components/layout/section";
import type { ServiceFAQ as ServiceFAQItem } from "@/config/services";

export function ServiceFAQ({ items, title = "Questions, answered." }: { items: ServiceFAQItem[]; title?: string }) {
  return (
    <Section tone="light">
      <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <SectionHeading eyebrow="Frequently asked questions" title={title} description="If you have a question that is not covered here, contact the team to discuss your context." />
        <div className="space-y-3">
          {items.map((item) => (
            <details key={item.question} className="group rounded-xl border border-brand-border bg-white px-5 open:border-brand-blue/30">
              <summary className="cursor-pointer list-none py-5 pr-8 text-sm font-semibold text-brand-black marker:hidden focus-visible:rounded-sm [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden="true" className="float-right -mr-6 text-lg leading-4 text-brand-blue transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-prose pb-5 text-sm leading-6 text-brand-grey">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
