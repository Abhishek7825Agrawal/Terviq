import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowUpRight, Check, ChevronRight, CodeXml } from "lucide-react";
import Link from "next/link";
import { CompanyHero } from "@/components/company/CompanyHero";
import { ProjectCard } from "@/components/company/ProjectCard";
import { Badge } from "@/components/ui/badge";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Section, SectionHeading } from "@/components/layout/section";
import { ServiceCTA } from "@/components/services/ServiceCTA";
import { publishedProjects } from "@/config/projects";
import type { Project } from "@/config/projects";

type ProjectRouteProps = { params: Promise<{ slug: string }> };

function findPublicProject(slug: string): Project | undefined {
  return publishedProjects.find((project) => project.slug === slug);
}

export function generateStaticParams() {
  return publishedProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const project = findPublicProject(slug);
  if (!project) {
    return {
      title: "Project Not Found | Terviq Technologies",
      description: "This project page is unavailable or has not been published.",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${project.name} | Terviq Technologies Projects`,
    description: project.shortDescription,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.name} | Terviq Technologies Projects`,
      description: project.shortDescription,
      siteName: "Terviq Technologies",
      type: "article",
      images: project.thumbnail ? [{ url: project.thumbnail.src, alt: project.thumbnail.alt }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectRouteProps) {
  const { slug } = await params;
  const project = findPublicProject(slug);
  if (!project) notFound();
  const relatedProjects = publishedProjects.filter((item) => item.slug !== project.slug && item.category === project.category).slice(0, 3);

  return (
    <>
      <Navbar />
      <main>
        <CompanyHero eyebrow={project.category} title={project.name} description={project.shortDescription} primaryHref="#project-overview" primaryLabel="Explore the project" secondaryHref="/projects" secondaryLabel="All projects" />
        <Section id="page-content" tone="light" className="scroll-mt-20">
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-brand-grey"><Link href="/" className="hover:text-brand-blue">Home</Link><ChevronRight aria-hidden="true" className="size-4" /><Link href="/projects" className="hover:text-brand-blue">Projects</Link><ChevronRight aria-hidden="true" className="size-4" /><span aria-current="page" className="font-medium text-brand-black">{project.name}</span></nav>
          <div id="project-overview" className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <SectionHeading eyebrow="Project introduction" title="The context behind the work." description={project.category} />
              <div className="space-y-4 text-base leading-8 text-brand-grey"><p>{project.fullDescription}</p><p>{project.shortDescription}</p></div>
          </div>
        </Section>
        <Section tone="white">
          <div className="grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-brand-border bg-brand-off-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-blue">The problem</p><h2 className="mt-3 text-2xl font-semibold">What needed to be addressed</h2><p className="mt-4 text-sm leading-7 text-brand-grey">{project.problem}</p></article>
            <article className="rounded-2xl bg-brand-black p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-blue">The solution</p><h2 className="mt-3 text-2xl font-semibold">How the work was approached</h2><p className="mt-4 text-sm leading-7 text-white/70">{project.solution}</p></article>
          </div>
        </Section>
        <Section tone="light">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <SectionHeading eyebrow="Project features" title="What the project includes." description="Features are listed from the approved project scope." />
            <ul className="grid gap-3 sm:grid-cols-2">{project.features.map((feature) => <li key={feature} className="flex gap-3 rounded-xl border border-brand-border bg-white p-4 text-sm leading-6"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" /> {feature}</li>)}</ul>
          </div>
        </Section>
        <Section tone="white">
          <SectionHeading eyebrow="Technology stack" title="Tools included in this project." description="The technologies listed here correspond to this project&apos;s approved description." />
          <ul aria-label="Project technology stack" className="mt-6 flex flex-wrap gap-2">{project.technologies.map((technology) => <li key={technology}><Badge>{technology}</Badge></li>)}</ul>
        </Section>
        <Section tone="light">
          <SectionHeading eyebrow="Project gallery" title="A closer look." />
          {project.gallery.length > 0 ? (
            <div className="mt-7 grid gap-4 sm:grid-cols-2">{project.gallery.map((image) => <figure key={image.src} className="overflow-hidden rounded-2xl border border-brand-border bg-white"><Image src={image.src} alt={image.alt} width={image.width} height={image.height} className="h-auto w-full object-cover" /></figure>)}</div>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-brand-border bg-white p-5 text-sm text-brand-grey">Approved project images will be added when they are available.</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white hover:bg-brand-blue-hover">Live demo <ArrowUpRight aria-hidden="true" className="size-4" /></a>}
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand-border bg-white px-5 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"><CodeXml aria-hidden="true" className="size-4" /> Repository <ArrowUpRight aria-hidden="true" className="size-4" /></a>}
          </div>
        </Section>
        {relatedProjects.length > 0 && <Section tone="white"><SectionHeading eyebrow="More work" title="Related projects." /><div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{relatedProjects.map((item) => <ProjectCard key={item.id} project={item} />)}</div></Section>}
        <ServiceCTA title="Discuss a project with Terviq." />
      </main>
      <Footer />
    </>
  );
}
