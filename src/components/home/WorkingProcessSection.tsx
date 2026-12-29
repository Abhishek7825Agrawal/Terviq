import { Section, SectionHeading } from "@/components/layout/section";
import { workingProcess } from "@/config/homepage";

export function WorkingProcessSection() {
  return (
    <Section aria-labelledby="process-heading" tone="white">
      <SectionHeading id="process-heading" eyebrow="A clear path forward" title="From Idea To Implementation." description="A collaborative process that makes the work and decisions clear at each step." />
      <ol className="relative mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {workingProcess.map(({ number, title, description, icon: Icon }, index) => (
          <li key={number} className="relative rounded-2xl border border-brand-border bg-brand-off-white p-5 sm:p-6">
            {index < workingProcess.length - 1 && <span aria-hidden="true" className="absolute -right-4 top-7 z-10 hidden w-4 border-t border-dashed border-brand-blue xl:block" />}
            <div className="flex items-center justify-between gap-4">
              <span className="grid size-12 place-items-center rounded-xl border border-brand-border bg-white text-brand-blue"><Icon aria-hidden="true" className="size-5" /></span>
              <span className="text-sm font-bold tracking-[0.15em] text-brand-blue">{number}</span>
            </div>
            <h3 className="mt-5 text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-brand-grey">{description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
