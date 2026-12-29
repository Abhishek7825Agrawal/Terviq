import { ArrowRight } from "lucide-react";
import { Button } from "@/components/common/button";
import { TeamMemberCard } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/layout/section";

export function TeamPreviewSection() {
  return (
    <Section id="team" aria-labelledby="team-heading" tone="light" className="scroll-mt-20">
      <div className="grid items-center gap-9 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <SectionHeading id="team-heading" eyebrow="People and perspectives" title="The People Behind The Technology." description="Good work comes from people who listen closely, think carefully and stay curious." />
          <p className="mt-4 text-sm leading-6 text-brand-grey">Team profiles will be added when names, roles, skills and approved profile details are available.</p>
          <Button href="#contact" variant="outline" className="mt-6">Meet Our Team <ArrowRight aria-hidden="true" className="size-4" /></Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-[0.8fr_1.2fr]">
          <TeamMemberCard
            name="Team profile placeholder"
            role="Approved name and designation to be added"
            skills={[]}
            className="flex flex-col justify-center shadow-none"
          />
          <div className="rounded-2xl bg-brand-dark-surface p-6 text-white sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/55">The Terviq team</p>
            <h3 className="mt-3 text-xl font-semibold tracking-tight">A mix of product thinking and technical care.</h3>
            <p className="mt-3 text-sm leading-6 text-white/65">Individual introductions and professional profiles can be added here with each person’s approval.</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/55">
              <span>LinkedIn profile to be added</span>
              <span>GitHub profile to be added</span>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
