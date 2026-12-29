import { ArrowRight, ArrowUpRight, Layers3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/config/projects";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm transition-transform duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="relative grid aspect-[16/9] place-items-center overflow-hidden bg-brand-off-white">
        {project.thumbnail ? (
          <Image src={project.thumbnail.src} alt={project.thumbnail.alt} width={project.thumbnail.width} height={project.thumbnail.height} className="size-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-3 text-brand-grey"><Layers3 aria-hidden="true" className="size-8 text-brand-blue/70" /><span className="text-xs font-medium">Approved project image to be added</span></div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-blue">{project.category}</p>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-brand-black">{project.name}</h2>
        <p className="mt-2 text-sm leading-6 text-brand-grey">{project.shortDescription}</p>
        {project.technologies.length > 0 && <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">{project.technologies.map((item) => <li key={item}><Badge>{item}</Badge></li>)}</ul>}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
          <Link href={`/projects/${project.slug}`} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">View project <ArrowRight aria-hidden="true" className="size-4" /></Link>
          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand-black hover:text-brand-blue">Live demo <ArrowUpRight aria-hidden="true" className="size-4" /></a>}
          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand-black hover:text-brand-blue">GitHub <ArrowUpRight aria-hidden="true" className="size-4" /></a>}
        </div>
      </div>
    </article>
  );
}
