export const projectCategories = [
  "Web Development",
  "Web Applications",
  "Mobile Applications",
  "Software Solutions",
  "Cybersecurity Projects",
  "API Development",
] as const;

export type ProjectCategory = (typeof projectCategories)[number];
export type ProjectStatus = "draft" | "published" | "private";

export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Project = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  category: ProjectCategory;
  thumbnail: ProjectImage | null;
  gallery: ProjectImage[];
  technologies: string[];
  features: string[];
  problem: string;
  solution: string;
  liveUrl: string | null;
  githubUrl: string | null;
  status: ProjectStatus;
  featured: boolean;
};

// Add verified, share-approved case studies here. Only `published` entries are public.
export const projects: Project[] = [];

export const publishedProjects = projects.filter((project) => project.status === "published");
