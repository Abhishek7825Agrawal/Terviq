import { ArrowDownToLine, Check } from "lucide-react";
import { Section, SectionHeading } from "@/components/layout/section";

export function ServiceDeliverables({ items, security = false }: { items: string[]; security?: boolean }) {
  return (
    <Section tone="white">
      <div className="grid gap-8 rounded-3xl bg-brand-dark-surface p-6 text-white sm:p-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14 lg:p-10">
        <div>
          <span className="grid size-11 place-items-center rounded-xl bg-white/10 text-brand-blue"><ArrowDownToLine aria-hidden="true" className="size-5" /></span>
          <SectionHeading eyebrow="What you can expect" title="Deliverables shaped by the agreed scope." description={security ? "Security observations are provided privately to the client contacts identified for the engagement." : "The handover is tailored to the work agreed and delivered."} className="mt-5 text-white [&_h2]:text-white [&_p]:text-white/65 [&>p:first-child]:text-brand-blue" />
        </div>
        <ul className="grid content-center gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm leading-6 text-white/80">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand-blue" /> {item}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
