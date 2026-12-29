import { Section, SectionHeading } from "@/components/layout/section";
import type { ServiceStep } from "@/config/services";

export function ServiceProcess({ steps, title = "A clear process, agreed in advance.", eyebrow = "How the work moves" }: { steps: ServiceStep[]; title?: string; eyebrow?: string }) {
  return (
    <Section tone="light">
      <SectionHeading eyebrow={eyebrow} title={title} description="The details are adapted to the engagement and confirmed before work begins." />
      <ol className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="relative rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
            <span aria-hidden="true" className="text-xs font-bold tracking-[0.16em] text-brand-blue">STEP {String(index + 1).padStart(2, "0")}</span>
            <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-brand-grey">{step.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
