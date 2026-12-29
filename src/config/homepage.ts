import {
  AppWindow,
  Blocks,
  Braces,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  CodeXml,
  Database,
  Globe,
  GraduationCap,
  Layers3,
  LifeBuoy,
  Lightbulb,
  ListChecks,
  MessageCircle,
  MessagesSquare,
  Monitor,
  Network,
  Search,
  Server,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  UserRound,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type IconContent = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export type ServiceItem = IconContent & {
  href: string;
};

export const aboutFeatures: IconContent[] = [
  {
    title: "Innovation",
    description: "We look for thoughtful ways to turn complex requirements into useful digital experiences.",
    icon: Lightbulb,
  },
  {
    title: "Quality Engineering",
    description: "Clear architecture and careful implementation help make software easier to evolve.",
    icon: CheckCircle2,
  },
  {
    title: "Security-First Approach",
    description: "Security considerations belong in the conversation from planning through delivery.",
    icon: ShieldCheck,
  },
];

export const softwareServices: ServiceItem[] = [
  { title: "Website Development", description: "Responsive websites shaped around your content, audience and goals.", icon: Monitor, href: "/services/website-development" },
  { title: "Web Application Development", description: "Purpose-built web applications for workflows, teams and customers.", icon: AppWindow, href: "/services/web-application-development" },
  { title: "E-commerce Development", description: "Online storefronts with clear journeys for browsing and purchasing.", icon: ShoppingCart, href: "/services/ecommerce-development" },
  { title: "Mobile Application Development", description: "Mobile product experiences for the platforms your users rely on.", icon: Smartphone, href: "/services/mobile-app-development" },
  { title: "Custom Software Development", description: "Software designed around specific operational needs and processes.", icon: Code2, href: "/services/custom-software-development" },
  { title: "Backend & API Development", description: "Application services and APIs that connect products and systems.", icon: Server, href: "/services/backend-api-development" },
  { title: "Database Development", description: "Structured data models and database solutions for applications.", icon: Database, href: "/services/database-development" },
  { title: "Website Maintenance", description: "Ongoing updates and technical care for existing websites.", icon: Wrench, href: "/services/website-maintenance" },
];

export const securityServices: ServiceItem[] = [
  { title: "Vulnerability Assessment", description: "Identify and prioritize potential weaknesses in agreed systems.", icon: Search, href: "/services/vulnerability-assessment" },
  { title: "Authorized Penetration Testing (VAPT)", description: "Authorized testing within a defined scope and agreed rules of engagement.", icon: ShieldCheck, href: "/services/vapt" },
  { title: "Website Security Assessment", description: "Review website security controls and surface areas for improvement.", icon: Globe, href: "/services/website-security" },
  { title: "Web Application Security Testing", description: "Assess web application behavior and security controls within scope.", icon: AppWindow, href: "/services/web-application-security" },
  { title: "API Security Testing", description: "Review API endpoints, access patterns and common security concerns.", icon: Network, href: "/services/api-security" },
  { title: "Security Auditing", description: "A structured review of selected practices, configurations and controls.", icon: ClipboardCheck, href: "/services/security-auditing" },
  { title: "Secure Code Review", description: "Examine code for security concerns and opportunities to improve.", icon: CodeXml, href: "/services/secure-code-review" },
  { title: "Security Consultation", description: "Get practical guidance for security questions and technical decisions.", icon: MessageCircle, href: "/services/security-consultation" },
  { title: "Cybersecurity Awareness Training", description: "Help teams recognize common security risks and safer practices.", icon: GraduationCap, href: "/services/cybersecurity-training" },
];

export const technologyGroups = [
  { title: "Frontend", technologies: ["HTML", "CSS", "JavaScript", "React.js", "Next.js", "Bootstrap", "Tailwind CSS"] },
  { title: "Backend", technologies: ["Node.js", "Django", "ASP.NET Core", "C#"] },
  { title: "Database", technologies: ["SQL Server", "MySQL", "PostgreSQL", "MongoDB"] },
  { title: "API Development", technologies: ["REST APIs", "RESTful API Architecture"] },
  { title: "Cybersecurity", technologies: ["Vulnerability Assessment", "Penetration Testing", "Secure Code Review", "Security Auditing"] },
];

export const featuredProjects = [
  {
    title: "Featured work to be added",
    description: "Verified project details, approved imagery and outcomes will be added here when available.",
    category: "Portfolio placeholder",
    technologies: [],
    demonstration: true,
  },
];

export const reasonsToChoose: IconContent[] = [
  { title: "Client-Focused Approach", description: "We begin with your goals, context and the people who will use the solution.", icon: UserRound },
  { title: "Modern Technologies", description: "Technology choices are considered against the needs of each project.", icon: Layers3 },
  { title: "Quality Development", description: "Readable, maintainable implementation supports long-term product work.", icon: CheckCircle2 },
  { title: "Security-Conscious Engineering", description: "We keep security considerations in view throughout the development process.", icon: ShieldCheck },
  { title: "Transparent Communication", description: "Clear conversations help teams understand decisions, scope and progress.", icon: MessagesSquare },
  { title: "Long-Term Technical Support", description: "Support can continue as products change and new needs emerge.", icon: LifeBuoy },
];

export const workingProcess: Array<IconContent & { number: string }> = [
  { number: "01", title: "Discover", description: "Understand your requirements, users and project context.", icon: Search },
  { number: "02", title: "Plan", description: "Define scope, features, priorities and an agreed timeline.", icon: ListChecks },
  { number: "03", title: "Develop", description: "Build, test and refine the solution with your feedback.", icon: Braces },
  { number: "04", title: "Deliver", description: "Prepare the release and discuss ongoing support needs.", icon: Blocks },
];
