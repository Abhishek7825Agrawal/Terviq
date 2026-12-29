import { ArrowDownToLine, ArrowUpRight, Mail, UserRound } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import type { TeamProfile } from "@/config/team";

export function TeamProfileCard({ profile }: { profile: TeamProfile }) {
  const hasLinks = profile.github || profile.linkedin || profile.resume || profile.email;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm">
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-brand-off-white">
        {profile.image ? (
          <Image src={profile.image.src} alt={profile.image.alt} width={profile.image.width} height={profile.image.height} className="size-full object-cover" />
        ) : (
          <div className="grid size-20 place-items-center rounded-full border border-brand-border bg-white text-brand-grey" aria-hidden="true">
            <UserRound className="size-9" strokeWidth={1.4} />
          </div>
        )}
        <span className="absolute left-4 top-4 rounded-full border border-brand-border bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-grey">Profile placeholder</span>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight text-brand-black">{profile.name}</h2>
        <p className="mt-1 text-sm font-medium text-brand-blue">{profile.designation}</p>
        <p className="mt-4 text-sm leading-6 text-brand-grey">{profile.bio}</p>
        {profile.expertise.length > 0 && (
          <div className="mt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-black">Area of expertise</h3>
            <ul className="mt-2 flex flex-wrap gap-2">{profile.expertise.map((item) => <li key={item}><Badge variant="category">{item}</Badge></li>)}</ul>
          </div>
        )}
        {profile.skills.length > 0 && (
          <ul aria-label={`${profile.name} technical skills`} className="mt-4 flex flex-wrap gap-2">{profile.skills.map((skill) => <li key={skill}><Badge>{skill}</Badge></li>)}</ul>
        )}
        {hasLinks && (
          <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 border-t border-brand-border pt-5">
            {profile.github && <a href={profile.github} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-brand-black hover:text-brand-blue"><ArrowUpRight aria-hidden="true" className="size-4" /> GitHub</a>}
            {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-brand-black hover:text-brand-blue"><ArrowUpRight aria-hidden="true" className="size-4" /> LinkedIn</a>}
            {profile.resume && <a href={profile.resume} download className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-brand-black hover:text-brand-blue"><ArrowDownToLine aria-hidden="true" className="size-4" /> Resume</a>}
            {profile.email && <a href={`mailto:${profile.email}`} className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-brand-black hover:text-brand-blue"><Mail aria-hidden="true" className="size-4" /> Email</a>}
          </div>
        )}
      </div>
    </article>
  );
}
