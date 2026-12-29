import { ArrowRight } from "lucide-react";
import { Button } from "@/components/common/button";
import { Section, SectionHeading } from "@/components/layout/section";
import { aboutFeatures } from "@/config/homepage";

export function AboutSection() {
  return (
    <Section id="about" aria-labelledby="about-heading" tone="light" className="scroll-mt-20">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading id="about-heading" eyebrow="A thoughtful technology partner" title="Technology That Moves Businesses Forward." />
          <p className="mt-5 max-w-lg text-base leading-7 text-brand-grey">
            We combine software engineering, creative problem-solving and security-focused thinking to build digital solutions that help businesses grow.
          </p>
          <Button href="#team" variant="text" className="mt-5 px-0">Know More About Us <ArrowRight aria-hidden="true" className="size-4" /></Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {aboutFeatures.map(({ title, description, icon: Icon }, index) => (
            <article key={title} className={`rounded-2xl border border-brand-border bg-white p-5 sm:p-6 ${index === 1 ? "sm:translate-y-5" : ""}`}>
              <span className="grid size-11 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue"><Icon aria-hidden="true" className="size-5" /></span>
              <h3 className="mt-5 text-base font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-brand-grey">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}
