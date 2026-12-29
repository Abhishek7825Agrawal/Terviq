import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { Button } from "@/components/common/button";
import { ProjectCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Section, SectionHeading } from "@/components/layout/section";
import { featuredProjects } from "@/config/homepage";

export function FeaturedProjectsSection() {
  const project = featuredProjects[0];

  return (
    <Section id="projects" aria-labelledby="projects-heading" tone="white" className="scroll-mt-20">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <SectionHeading id="projects-heading" eyebrow="Selected work" title="Work That Speaks For Itself." description="A space for verified work, clear context and the technology behind each project." />
        <Button href="#contact" variant="text" className="self-start px-0 sm:mb-1 sm:self-auto">Discuss a project <ArrowRight aria-hidden="true" className="size-4" /></Button>
      </div>
      <div className="mt-9 grid items-stretch gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <ProjectCard
          title={project.title}
          description={project.description}
          category={project.category}
          technologies={project.technologies}
          demonstration={project.demonstration}
          className="shadow-none"
        />
        <aside className="flex flex-col justify-between rounded-2xl bg-brand-dark-surface p-6 text-white sm:p-8">
          <div>
            <span className="grid size-12 place-items-center rounded-xl bg-white/10 text-white"><BriefcaseBusiness aria-hidden="true" className="size-5" /></span>
            <Badge variant="category" className="mt-5 border-white/15 bg-white/5 text-white">Portfolio content pending</Badge>
            <h3 className="mt-5 text-2xl font-semibold tracking-tight">Built with care. Shared with confidence.</h3>
            <p className="mt-3 text-sm leading-6 text-white/65">
              Project stories will be published after their details and permissions are confirmed. No client work or outcomes are represented here yet.
            </p>
          </div>
          <Button href="#contact" className="mt-8 self-start">Start a conversation <ArrowRight aria-hidden="true" className="size-4" /></Button>
        </aside>
      </div>
    </Section>
  );
}
