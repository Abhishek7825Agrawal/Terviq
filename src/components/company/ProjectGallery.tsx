"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/company/ProjectCard";
import type { Project, ProjectCategory } from "@/config/projects";
import { projectCategories } from "@/config/projects";

export function ProjectGallery({ projects }: { projects: Project[] }) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory | "All projects">("All projects");
  const visibleProjects = projects.filter((project) => activeCategory === "All projects" || project.category === activeCategory);

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={activeCategory === "All projects"} onClick={() => setActiveCategory("All projects")} className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${activeCategory === "All projects" ? "border-brand-blue bg-brand-blue text-white" : "border-brand-border bg-white text-brand-black hover:border-brand-blue hover:text-brand-blue"}`}>All projects</button>
        {projectCategories.map((category) => {
          const active = activeCategory === category;
          return <button key={category} type="button" aria-pressed={active} onClick={() => setActiveCategory(category)} className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${active ? "border-brand-blue bg-brand-blue text-white" : "border-brand-border bg-white text-brand-black hover:border-brand-blue hover:text-brand-blue"}`}>{category}</button>;
        })}
      </div>
      {visibleProjects.length > 0 ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{visibleProjects.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-brand-border bg-white px-6 py-12 text-center sm:px-10">
          <p className="text-sm font-semibold text-brand-black">{activeCategory === "All projects" ? "No public projects have been added yet." : `No public ${activeCategory.toLowerCase()} projects have been added yet.`}</p>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-brand-grey">Project details will appear here after the work is verified and approved for sharing.</p>
        </div>
      )}
      <p className="sr-only" aria-live="polite">Showing {visibleProjects.length} projects</p>
    </div>
  );
}
