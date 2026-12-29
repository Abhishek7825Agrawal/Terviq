export type TechnologyGroup = {
  id: string;
  title: string;
  description: string;
  items: string[];
};

export const technologyGroups: TechnologyGroup[] = [
  {
    id: "frontend",
    title: "Frontend",
    description: "Languages and frameworks used to shape web interfaces and experiences.",
    items: ["HTML", "CSS", "JavaScript", "React.js", "Next.js", "Bootstrap", "Tailwind CSS"],
  },
  {
    id: "backend",
    title: "Backend",
    description: "Application technologies considered for server-side requirements.",
    items: ["Node.js", "Django", "ASP.NET Core", "C#"],
  },
  {
    id: "databases",
    title: "Databases",
    description: "Relational and document database technologies for application data needs.",
    items: ["SQL Server", "MySQL", "PostgreSQL", "MongoDB"],
  },
  {
    id: "api-development",
    title: "API Development",
    description: "API design and implementation approaches for connected products and services.",
    items: ["REST APIs", "RESTful API Architecture"],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    description: "Security assessment and review service areas conducted within authorized scope.",
    items: ["Vulnerability Assessment", "Penetration Testing", "Security Auditing", "Secure Code Review"],
  },
];
