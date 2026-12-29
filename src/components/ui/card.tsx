import type { LucideIcon } from "lucide-react";
import { ArrowRight, ArrowUpRight, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

type CardFrameProps = {
  children: React.ReactNode;
  className?: string;
};

function CardFrame({ children, className = "" }: CardFrameProps) {
  return (
    <article className={`h-full rounded-2xl border border-brand-border bg-white p-6 text-brand-black shadow-sm ${className}`}>
      {children}
    </article>
  );
}

type DescriptiveCardProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  eyebrow?: string;
  href?: string;
  className?: string;
};

export function ServiceCard({ title, description, icon: Icon, eyebrow = "Service", href, className }: DescriptiveCardProps) {
  return (
    <CardFrame className={`flex flex-col ${className ?? ""}`}>
      <div className="mb-5 flex items-center justify-between">
        {Icon ? <Icon aria-hidden="true" className="size-6 text-brand-blue" /> : <span className="size-6 rounded-full bg-brand-blue/10" />}
        <span className="text-xs font-semibold uppercase tracking-wider text-brand-grey">{eyebrow}</span>
      </div>
      <h3 className="text-lg font-semibold leading-6 tracking-tight text-brand-black">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-brand-grey">{description}</p>
      {href && (
        <Link href={href} className="mt-auto inline-flex min-h-10 items-center gap-2 pt-5 text-sm font-semibold text-brand-blue hover:text-brand-blue-hover focus-visible:rounded-sm">
          Learn more <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </CardFrame>
  );
}

type ProjectCardProps = {
  title: string;
  description: string;
  category: string;
  technologies?: string[];
  image?: { src: string; alt: string };
  liveDemoHref?: string;
  githubHref?: string;
  demonstration?: boolean;
  className?: string;
};

export function ProjectCard({ title, description, category, technologies = [], image, liveDemoHref, githubHref, demonstration = false, className }: ProjectCardProps) {
  return (
    <CardFrame className={className}>
      <div className="mb-6 flex aspect-[16/8] items-center justify-center rounded-xl bg-brand-off-white">
        {image ? (
          <Image src={image.src} alt={image.alt} width={1200} height={600} className="size-full rounded-xl object-cover" />
        ) : (
          <span className="px-4 text-center text-sm font-medium text-brand-grey">{demonstration ? "Demonstration placeholder · project image to be added" : "Project image to be added"}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">{category}</p>
        {demonstration && <Badge variant="category">Demonstration placeholder</Badge>}
      </div>
      <div className="mt-2 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-brand-grey">{description}</p>
        </div>
        {!liveDemoHref && !githubHref && <ArrowUpRight aria-hidden="true" className="mt-1 size-5 shrink-0 text-brand-blue" />}
      </div>
      {technologies.length > 0 && (
        <ul aria-label="Project technologies" className="mt-5 flex flex-wrap gap-2">
          {technologies.map((technology) => <li key={technology}><Badge>{technology}</Badge></li>)}
        </ul>
      )}
      {(liveDemoHref || githubHref) && (
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-brand-border pt-4">
          {liveDemoHref && <a href={liveDemoHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">Live demo <ArrowUpRight aria-hidden="true" className="size-4" /></a>}
          {githubHref && <a href={githubHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-black hover:text-brand-blue"><ArrowUpRight aria-hidden="true" className="size-4" /> GitHub</a>}
        </div>
      )}
    </CardFrame>
  );
}

type TechnologyCardProps = {
  name: string;
  detail: string;
  icon?: LucideIcon;
  className?: string;
};

export function TechnologyCard({ name, detail, icon: Icon, className }: TechnologyCardProps) {
  return (
    <CardFrame className={`flex items-center gap-4 ${className ?? ""}`}>
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue">
        {Icon ? <Icon aria-hidden="true" className="size-5" /> : <span className="text-sm font-bold">{name.slice(0, 2)}</span>}
      </span>
      <span>
        <span className="block font-semibold">{name}</span>
        <span className="mt-1 block text-sm text-brand-grey">{detail}</span>
      </span>
    </CardFrame>
  );
}

type TeamMemberCardProps = {
  name: string;
  role: string;
  initials?: string;
  photo?: { src: string; alt: string };
  skills?: string[];
  linkedinHref?: string;
  githubHref?: string;
  className?: string;
};

export function TeamMemberCard({ name, role, initials, photo, skills = [], linkedinHref, githubHref, className }: TeamMemberCardProps) {
  return (
    <CardFrame className={className}>
      <div className="mb-5 grid size-16 place-items-center overflow-hidden rounded-full bg-brand-off-white text-brand-grey">
        {photo ? <Image src={photo.src} alt={photo.alt} width={128} height={128} className="size-full object-cover" /> : initials ? <span className="bg-brand-dark-surface text-sm font-semibold text-white grid size-full place-items-center" aria-hidden="true">{initials}</span> : <UserRound aria-hidden="true" className="size-7" />}
      </div>
      <h3 className="font-semibold">{name}</h3>
      <p className="mt-1 text-sm text-brand-grey">{role}</p>
      {skills.length > 0 && <ul aria-label={`${name} skills`} className="mt-4 flex flex-wrap gap-2">{skills.map((skill) => <li key={skill}><Badge>{skill}</Badge></li>)}</ul>}
      {(linkedinHref || githubHref) && (
        <div className="mt-5 flex gap-4 border-t border-brand-border pt-4">
          {linkedinHref && <a href={linkedinHref} target="_blank" rel="noreferrer" aria-label={`${name} on LinkedIn`} className="text-brand-grey hover:text-brand-blue"><ArrowUpRight aria-hidden="true" className="size-5" /></a>}
          {githubHref && <a href={githubHref} target="_blank" rel="noreferrer" aria-label={`${name} on GitHub`} className="text-brand-grey hover:text-brand-blue"><ArrowUpRight aria-hidden="true" className="size-5" /></a>}
        </div>
      )}
    </CardFrame>
  );
}

type TestimonialCardProps = {
  quote: string;
  name: string;
  role: string;
  className?: string;
};

export function TestimonialCard({ quote, name, role, className }: TestimonialCardProps) {
  return (
    <CardFrame className={className}>
      <p className="text-lg leading-8 text-brand-black">“{quote}”</p>
      <div className="mt-6 border-t border-brand-border pt-4">
        <p className="font-semibold">{name}</p>
        <p className="mt-1 text-sm text-brand-grey">{role}</p>
      </div>
    </CardFrame>
  );
}
