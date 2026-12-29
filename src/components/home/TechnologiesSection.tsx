import { Badge } from "@/components/ui/badge";
import { Section, SectionHeading } from "@/components/layout/section";
import { technologyGroups } from "@/config/homepage";

export function TechnologiesSection() {
  return (
    <Section id="technologies" aria-labelledby="technologies-heading" tone="light" className="scroll-mt-20">
      <SectionHeading id="technologies-heading" eyebrow="Technology landscape" title="Powered By Modern Technologies." description="A broad toolkit across product interfaces, application services, data and security work." />
      <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {technologyGroups.map((group) => (
          <section key={group.title} aria-labelledby={`technology-${group.title.toLowerCase().replaceAll(" ", "-")}`} className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
            <h3 id={`technology-${group.title.toLowerCase().replaceAll(" ", "-")}`} className="text-base font-semibold">{group.title}</h3>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {group.technologies.map((technology) => <li key={technology}><Badge variant="technology">{technology}</Badge></li>)}
            </ul>
          </section>
        ))}
      </div>
    </Section>
  );
}
