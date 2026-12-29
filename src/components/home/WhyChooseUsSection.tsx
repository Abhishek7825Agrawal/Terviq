import { Section, SectionHeading } from "@/components/layout/section";
import { reasonsToChoose } from "@/config/homepage";

export function WhyChooseUsSection() {
  return (
    <Section aria-labelledby="why-heading" tone="light">
      <SectionHeading id="why-heading" eyebrow="How we work" title="Why Businesses Choose Terviq Technologies." description="A considered partnership, dependable engineering and communication that keeps work understandable." align="center" />
      <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {reasonsToChoose.map(({ title, description, icon: Icon }) => (
          <article key={title} className="group rounded-2xl border border-brand-border bg-white p-5 transition-colors hover:border-brand-blue/35 sm:p-6">
            <span className="grid size-11 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue transition-colors group-hover:bg-brand-blue group-hover:text-white"><Icon aria-hidden="true" className="size-5" /></span>
            <h3 className="mt-5 text-base font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-brand-grey">{description}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
