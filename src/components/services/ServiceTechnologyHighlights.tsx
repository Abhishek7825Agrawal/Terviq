import { Badge } from "@/components/ui/badge";
import { Section, SectionHeading } from "@/components/layout/section";

export function ServiceTechnologyHighlights({ groups, eyebrow = "Technology considerations", title = "Tools selected for the work.", note = "Examples are discussed against project requirements; no specific stack is assumed in advance." }: { groups: Array<{ title: string; items: string[] }>; eyebrow?: string; title?: string; note?: string }) {
  return (
    <Section tone="light">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <SectionHeading eyebrow={eyebrow} title={title} />
        <p className="max-w-xl text-sm leading-6 text-brand-grey">{note}</p>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <section key={group.title} aria-labelledby={`stack-${group.title.toLowerCase().replaceAll(" ", "-")}`} className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
            <h3 id={`stack-${group.title.toLowerCase().replaceAll(" ", "-")}`} className="text-sm font-semibold">{group.title}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {group.items.map((item) => <li key={item}><Badge variant="technology">{item}</Badge></li>)}
            </ul>
          </section>
        ))}
      </div>
    </Section>
  );
}
