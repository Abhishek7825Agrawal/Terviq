import type { Metadata } from "next";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { CompanyHero } from "@/components/company/CompanyHero";
import { ProjectCard } from "@/components/company/ProjectCard";
import { ProjectGallery } from "@/components/company/ProjectGallery";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Section, SectionHeading } from "@/components/layout/section";
import { ServiceCTA } from "@/components/services/ServiceCTA";
import { publishedProjects } from "@/config/projects";

export const metadata: Metadata = {
  title: "Projects and Portfolio | Terviq Technologies",
  description: "Explore Terviq Technologies project work across web development, applications, software, cybersecurity and APIs. Public case studies are shared with approval.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects and Portfolio | Terviq Technologies",
    description: "Browse public Terviq Technologies project case studies and portfolio work, shared only when approved for publication.",
    siteName: "Terviq Technologies",
    type: "website",
  },
};

const featuredProjects = publishedProjects.filter((project) => project.featured);

export default function ProjectsPage() {
  return (
    <>
      <Navbar />
      <main>
        <CompanyHero eyebrow="Selected work" title="Turning Ideas Into Digital Products." description="A portfolio of verified, share-approved work across software development and cybersecurity. Project details are added when they can be represented accurately and publicly." primaryHref="#project-library" primaryLabel="Explore project categories" secondaryHref="/#contact" secondaryLabel="Discuss a project" />
        <Section id="page-content" tone="light" className="scroll-mt-20">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-16">
              <SectionHeading eyebrow="Portfolio" title="Work with clear context." description="Every case study should explain the need, the approach and what was delivered." />
              <p className="max-w-2xl text-base leading-7 text-brand-grey">This portfolio is configuration-driven. Client names, outcomes, images and project details are only shown after the information is verified and approved for public sharing.</p>
          </div>
        </Section>
        <Section tone="white">
          <div className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-off-white p-6 sm:flex-row sm:items-center sm:p-8">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue"><BriefcaseBusiness aria-hidden="true" className="size-6" /></span>
              <div>
                <h2 className="text-xl font-semibold">Featured projects</h2>
                <p className="mt-1 text-sm leading-6 text-brand-grey">{featuredProjects.length > 0 ? `${featuredProjects.length} approved featured project${featuredProjects.length === 1 ? "" : "s"} available.` : "No featured projects have been approved for publication yet."}</p>
              </div>
              <a href="#project-library" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-blue sm:ml-auto">Browse project categories <ArrowRight aria-hidden="true" className="size-4" /></a>
          </div>
          {featuredProjects.length > 0 && <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{featuredProjects.map((project) => <ProjectCard key={project.id} project={project} />)}</div>}
        </Section>
        <Section id="project-library" tone="light" className="scroll-mt-20">
          <SectionHeading eyebrow="Project library" title="Explore by project type." description="Filter published projects by the kind of work they represent." />
          <div className="mt-7"><ProjectGallery projects={publishedProjects} /></div>
        </Section>
        <ServiceCTA title="Have a project in mind?" description="Share the goal and context. We can discuss the right scope and a practical next step." />
      </main>
      <Footer />
    </>
  );
}
