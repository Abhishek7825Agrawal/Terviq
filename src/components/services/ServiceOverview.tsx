import { Section, SectionHeading } from "@/components/layout/section";

export function ServiceOverview({ paragraphs, title = "A considered approach", eyebrow = "Overview" }: { paragraphs: string[]; title?: string; eyebrow?: string }) {
  return (
    <Section tone="light">
      <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <SectionHeading eyebrow={eyebrow} title={title} />
        <div className="space-y-4 text-base leading-7 text-brand-grey sm:text-lg sm:leading-8">
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
    </Section>
  );
}
