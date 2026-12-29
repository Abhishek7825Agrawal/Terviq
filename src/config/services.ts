import {
  AppWindow,
  ClipboardCheck,
  Code2,
  CodeXml,
  Database,
  Globe,
  GraduationCap,
  MessageCircle,
  Monitor,
  Network,
  Search,
  Server,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ServiceCategoryId = "software-development" | "cybersecurity";
export type ServiceVisual = "web" | "commerce" | "mobile" | "custom" | "api" | "data" | "maintenance" | "security" | "assessment" | "audit" | "training";

export type ServiceFAQ = { question: string; answer: string };
export type ServiceStep = { title: string; description: string };

export type ServiceSummary = {
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  category: ServiceCategoryId;
};

type ServiceDetailBase = Omit<ServiceSummary, "description"> & {
  seo: { title: string; description: string };
  heroTitle: string;
  heroDescription: string;
  overview: string[];
  visual: ServiceVisual;
  relatedSlugs: string[];
  faqs: ServiceFAQ[];
};

export type ServiceDetail = ServiceDetailBase & (
  | {
      kind: "software";
      problems: string[];
      capabilities: string[];
      technologies: string[];
      process: ServiceStep[];
      deliverables: string[];
    }
  | {
      kind: "security";
      scope: string[];
      objectives: string[];
      methodology: ServiceStep[];
      deliverables: string[];
    }
);

export type ServiceCategory = {
  kind: "category";
  slug: ServiceCategoryId;
  title: string;
  shortDescription: string;
  seo: { title: string; description: string };
  heroTitle: string;
  heroDescription: string;
  overview: string[];
  icon: LucideIcon;
  visual: ServiceVisual;
  serviceSlugs: string[];
  highlights: string[];
  process: ServiceStep[];
  faqs: ServiceFAQ[];
};

export const securityEngagementProcess: ServiceStep[] = [
  { title: "Discuss", description: "Clarify the client’s question, context and intended outcome." },
  { title: "Agree boundaries", description: "Confirm scope, responsibilities, contacts and any required written authorization." },
  { title: "Complete agreed work", description: "Perform only the activity described in the agreed engagement scope." },
  { title: "Handover privately", description: "Share the agreed deliverables and discuss possible next steps with client contacts." },
];

const softwareCategory: ServiceCategory = {
  kind: "category",
  slug: "software-development",
  title: "Software Development",
  shortDescription: "Digital products and software shaped around your users, workflows and goals.",
  seo: {
    title: "Software Development Services | Terviq Technologies",
    description: "Explore Terviq Technologies software development services, from websites and mobile apps to custom software, APIs and maintenance.",
  },
  heroTitle: "Software that fits the way your business works.",
  heroDescription: "From a clear web presence to custom applications, Terviq helps plan and build digital products around real requirements.",
  overview: [
    "Software projects work best when the people, workflows and constraints are understood before implementation begins. We help turn an initial brief into a considered scope and a practical delivery plan.",
    "Our development services span websites, applications, APIs, data and ongoing maintenance. Technology choices are discussed against the needs of each engagement rather than assumed in advance.",
  ],
  icon: Code2,
  visual: "custom",
  serviceSlugs: ["website-development", "web-application-development", "ecommerce-development", "mobile-app-development", "custom-software-development", "backend-api-development", "database-development", "website-maintenance"],
  highlights: ["Web and mobile product experiences", "Application and API development", "Database design and development", "Ongoing website maintenance"],
  process: [
    { title: "Discover", description: "Understand the users, requirements, constraints and goals for the work." },
    { title: "Plan", description: "Agree on scope, priorities, technical direction and a delivery approach." },
    { title: "Develop", description: "Implement, review and refine the product in line with the agreed scope." },
    { title: "Deliver", description: "Prepare handover and discuss the support needed after release." },
  ],
  faqs: [
    { question: "Can you work with an existing product?", answer: "Yes. The initial discussion can cover an existing website or application, its current constraints and the changes being considered." },
    { question: "How are technologies selected?", answer: "Technology choices are made after reviewing the requirements, existing systems, team context and expected maintenance needs." },
    { question: "Can development continue after launch?", answer: "Ongoing maintenance or follow-up development can be discussed as part of the project scope." },
  ],
};

const cybersecurityCategory: ServiceCategory = {
  kind: "category",
  slug: "cybersecurity",
  title: "Cybersecurity & IT Solutions",
  shortDescription: "Security assessment, testing and guidance conducted with clear authorization and agreed boundaries.",
  seo: {
    title: "Cybersecurity Services | Terviq Technologies",
    description: "Explore Terviq Technologies cybersecurity services, including vulnerability assessment, authorized VAPT, security testing, audits and consultation.",
  },
  heroTitle: "Security work starts with clear boundaries.",
  heroDescription: "Terviq offers scoped security assessment and guidance. Any testing begins only after written permission and agreed rules of engagement.",
  overview: [
    "Security engagements are planned around the systems in scope, the questions a client needs answered and the actions that are explicitly permitted.",
    "Findings are prepared for the agreed audience and shared privately through the agreed contact. Assessments can identify observations and support decisions, but cannot guarantee complete security.",
  ],
  icon: ShieldCheck,
  visual: "security",
  serviceSlugs: ["vulnerability-assessment", "vapt", "website-security", "web-application-security", "api-security", "security-auditing", "secure-code-review", "security-consultation", "cybersecurity-training"],
  highlights: ["Written authorization before testing", "Defined scope and rules of engagement", "Private, risk-oriented findings", "Practical recommendations for next steps"],
  process: [
    { title: "Authorize", description: "Confirm written permission, named contacts and the systems eligible for review." },
    { title: "Scope", description: "Agree objectives, permitted activities, timing, exclusions and stop conditions." },
    { title: "Assess", description: "Complete only the agreed review or testing activities within the approved scope." },
    { title: "Report", description: "Share observations and recommendations privately with the agreed client contacts." },
  ],
  faqs: [
    { question: "Do you test systems without permission?", answer: "No. Security testing requires written client permission and an agreed scope and rules of engagement before any testing begins." },
    { question: "Does an assessment guarantee that a system is secure?", answer: "No assessment can guarantee complete security. It can provide scoped observations and recommendations based on the agreed work." },
    { question: "How are findings shared?", answer: "Findings are provided privately to the client contacts identified during engagement planning. Sensitive details are not published publicly." },
  ],
};

export const serviceCategories: Record<ServiceCategoryId, ServiceCategory> = {
  "software-development": softwareCategory,
  cybersecurity: cybersecurityCategory,
};

export const serviceDetails: ServiceDetail[] = [
  {
    kind: "software", category: "software-development", slug: "website-development", title: "Website Development", icon: Monitor, visual: "web",
    seo: { title: "Website Development Services | Terviq Technologies", description: "Plan and build responsive websites around your content, audience and business goals with Terviq Technologies." },
    heroTitle: "A website that makes your next step clear.", heroDescription: "Create a responsive web presence with thoughtful structure, readable content and a foundation that can evolve with your business.",
    overview: ["A useful website gives visitors a clear understanding of what you offer and where to go next. We work through audience, content, structure and implementation together.", "The scope can include a new website or a focused update to an existing one. Requirements, content readiness and technical choices are confirmed during discovery."],
    problems: ["Unclear information hierarchy or visitor journeys", "A website experience that does not adapt well to different screens", "Content or technical structure that is difficult to maintain"],
    capabilities: ["Responsive page and navigation development", "Content structure and reusable page patterns", "Accessible interaction and form presentation", "Technical handover aligned to the agreed scope"],
    technologies: ["HTML", "CSS", "JavaScript", "React.js", "Next.js", "Tailwind CSS", "Bootstrap"],
    process: [{ title: "Understand", description: "Review audiences, content, goals and existing constraints." }, { title: "Structure", description: "Plan pages, navigation and the content hierarchy." }, { title: "Build", description: "Develop responsive pages and review them at agreed sizes." }, { title: "Handover", description: "Prepare the agreed release and maintenance notes." }],
    deliverables: ["Agreed page structure and navigation", "Responsive website implementation", "Review notes for agreed browser sizes", "Handover information for the delivered scope"],
    relatedSlugs: ["web-application-development", "website-maintenance", "ecommerce-development"],
    faqs: [{ question: "Can you update an existing website?", answer: "Yes. The work can begin with a review of the current website and an agreed list of changes." }, { question: "Do you provide website content?", answer: "Content needs are discussed during discovery. Writing or content migration can be included only where agreed in the project scope." }, { question: "Will the website work on mobile?", answer: "Responsive behavior is part of the implementation scope and is reviewed at agreed viewport sizes." }],
  },
  {
    kind: "software", category: "software-development", slug: "web-application-development", title: "Web Application Development", icon: AppWindow, visual: "web",
    seo: { title: "Web Application Development | Terviq Technologies", description: "Develop purpose-built web applications for workflows, teams and customers with Terviq Technologies." },
    heroTitle: "Web applications built around real workflows.", heroDescription: "Turn business requirements into a focused web application with considered interfaces, application logic and an agreed technical foundation.",
    overview: ["Web applications can bring customer or internal workflows into one accessible product. We start by understanding the people, tasks and systems involved.", "The application structure and technology choices depend on the requirements and existing environment. Scope, integrations and data needs are agreed before implementation."],
    problems: ["Manual processes spread across disconnected tools", "Application workflows that do not match how users work", "A product idea that needs a clearer scope before development"],
    capabilities: ["User journeys and interface implementation", "Application features based on agreed requirements", "Integration planning for existing systems", "Review and refinement against acceptance criteria"],
    technologies: ["React.js", "Next.js", "JavaScript", "Node.js", "Django", "ASP.NET Core", "REST APIs"],
    process: [{ title: "Map workflows", description: "Understand user roles, tasks, data and current systems." }, { title: "Shape scope", description: "Prioritize requirements and define acceptance criteria." }, { title: "Implement", description: "Build application areas and review them with stakeholders." }, { title: "Prepare release", description: "Complete agreed checks, handover and release planning." }],
    deliverables: ["Agreed application scope and workflows", "Web application implementation", "Review and acceptance notes", "Technical handover for the delivered work"],
    relatedSlugs: ["backend-api-development", "database-development", "website-development"],
    faqs: [{ question: "Can an application connect to our current systems?", answer: "Potential integrations are assessed during discovery. Feasibility and boundaries are documented before they are included in scope." }, { question: "Do you build internal tools?", answer: "Internal applications can be considered when the users, workflows and access requirements are understood." }, { question: "How is the project scope set?", answer: "Scope is shaped around user needs, priorities, constraints and agreed acceptance criteria." }],
  },
  {
    kind: "software", category: "software-development", slug: "ecommerce-development", title: "E-commerce Development", icon: ShoppingCart, visual: "commerce",
    seo: { title: "E-commerce Development Services | Terviq Technologies", description: "Plan online storefronts with clear product discovery and purchasing journeys with Terviq Technologies." },
    heroTitle: "An online store with a thoughtful customer journey.", heroDescription: "Plan and build e-commerce experiences that help customers browse, understand products and move through purchasing steps clearly.",
    overview: ["An online store brings catalog, content and purchasing journeys together. We begin with the products, audiences, operational needs and services the store must support.", "Commerce platforms, payment providers and integrations are selected only after requirements and availability are reviewed. No specific provider is assumed by default."],
    problems: ["Product information that is difficult to browse", "Purchasing journeys with unclear steps", "Store requirements that need to be organized before implementation"],
    capabilities: ["Product and category presentation", "Responsive storefront interfaces", "Planning for agreed commerce integrations", "Review of customer journeys and content structure"],
    technologies: ["React.js", "Next.js", "JavaScript", "Node.js", "REST APIs", "PostgreSQL", "MySQL"],
    process: [{ title: "Review operations", description: "Understand products, fulfillment needs and existing tools." }, { title: "Plan journeys", description: "Map browsing, product detail and checkout requirements." }, { title: "Develop store", description: "Implement agreed storefront areas and integrations." }, { title: "Review handover", description: "Validate scoped journeys and prepare agreed handover notes." }],
    deliverables: ["Storefront scope and journey outline", "Responsive e-commerce interface", "Agreed integration implementation", "Handover notes for the delivered scope"],
    relatedSlugs: ["website-development", "web-application-development", "backend-api-development"],
    faqs: [{ question: "Which commerce platform do you use?", answer: "Platform selection depends on product, operations, integration and maintenance requirements reviewed during discovery." }, { question: "Can you connect payment or fulfillment services?", answer: "Potential integrations can be scoped after the provider, access, technical constraints and responsibilities are confirmed." }, { question: "Can you help organize a product catalog?", answer: "Catalog structure can be part of the project planning. Product data preparation or migration is agreed separately in scope." }],
  },
  {
    kind: "software", category: "software-development", slug: "mobile-app-development", title: "Mobile Application Development", icon: Smartphone, visual: "mobile",
    seo: { title: "Mobile Application Development | Terviq Technologies", description: "Plan mobile product experiences around user needs, platform requirements and connected services with Terviq Technologies." },
    heroTitle: "Mobile experiences shaped around people on the move.", heroDescription: "Define the core mobile journeys, platform needs and connected services before choosing an implementation approach.",
    overview: ["Mobile product work begins with user context, essential tasks and platform expectations. We help clarify what belongs in the first scope and what can follow later.", "Implementation options are evaluated against the experience, integrations and support needs. Platform and technology choices are confirmed with the client before work begins."],
    problems: ["Important user tasks that are difficult to complete on mobile", "A product concept that needs a practical first release scope", "Mobile requirements that depend on existing APIs or services"],
    capabilities: ["Mobile journey and interaction planning", "Responsive or platform-specific experience scope", "Integration requirements and API coordination", "Review against agreed devices and acceptance criteria"],
    technologies: ["JavaScript", "React.js", "REST APIs", "Node.js", "Django"],
    process: [{ title: "Explore use cases", description: "Identify users, tasks, platform needs and constraints." }, { title: "Define the release", description: "Prioritize journeys and agree the first implementation scope." }, { title: "Build and review", description: "Implement the agreed experience and review it with stakeholders." }, { title: "Handover", description: "Prepare release guidance and discuss future support needs." }],
    deliverables: ["Agreed mobile experience scope", "Implementation for the selected approach", "Review notes for agreed devices and journeys", "Release and technical handover notes"],
    relatedSlugs: ["web-application-development", "backend-api-development", "custom-software-development"],
    faqs: [{ question: "Do you build for iOS and Android?", answer: "Platform coverage and implementation approach are determined after reviewing requirements, available technology and release needs." }, { question: "Can the app connect to an existing backend?", answer: "Existing APIs and services can be assessed during discovery. Their access and integration scope must be agreed." }, { question: "Do you publish apps to stores?", answer: "Release responsibilities, store accounts and submission support are discussed and documented as part of the engagement scope." }],
  },
  {
    kind: "software", category: "software-development", slug: "custom-software-development", title: "Custom Software Development", icon: Code2, visual: "custom",
    seo: { title: "Custom Software Development | Terviq Technologies", description: "Design custom software around specific operational needs, users and processes with Terviq Technologies." },
    heroTitle: "Software designed around your specific needs.", heroDescription: "When off-the-shelf workflows do not fit, custom software can bring the right processes and information into a purpose-built product.",
    overview: ["Custom software engagements begin by understanding the current process and why existing tools are not a good fit. This helps separate essential requirements from assumptions.", "The resulting solution can include user-facing interfaces, application services and data components. Scope and technology choices are agreed in advance."],
    problems: ["Business workflows that are poorly served by existing tools", "Repeated manual work across teams or systems", "Requirements that need to be translated into an implementation plan"],
    capabilities: ["Requirements and workflow discovery", "Purpose-built application features", "Integration and data planning", "Iterative review against agreed acceptance criteria"],
    technologies: ["Node.js", "Django", "ASP.NET Core", "C#", "PostgreSQL", "SQL Server"],
    process: [{ title: "Understand the work", description: "Document users, workflows, pain points and existing systems." }, { title: "Define a solution", description: "Agree priorities, boundaries, architecture considerations and acceptance criteria." }, { title: "Develop in scope", description: "Build and review software in line with agreed priorities." }, { title: "Transfer knowledge", description: "Prepare handover notes and discuss a support approach." }],
    deliverables: ["Requirements and workflow summary", "Custom software within the agreed scope", "Review and acceptance records", "Technical handover documentation"],
    relatedSlugs: ["web-application-development", "backend-api-development", "database-development"],
    faqs: [{ question: "How do you prevent scope from growing unexpectedly?", answer: "Requirements and acceptance criteria are agreed up front. New requests can be assessed and handled through an agreed change process." }, { question: "Can you modernize existing software?", answer: "Existing software can be reviewed to understand constraints and whether incremental changes or a broader replacement are appropriate." }, { question: "Who owns the software?", answer: "Ownership and licensing terms should be agreed in the project contract before development begins." }],
  },
  {
    kind: "software", category: "software-development", slug: "backend-api-development", title: "Backend & API Development", icon: Server, visual: "api",
    seo: { title: "Backend & API Development | Terviq Technologies", description: "Plan application services and APIs that connect digital products and systems with Terviq Technologies." },
    heroTitle: "Application services that connect your product.", heroDescription: "Plan backend logic and API boundaries around the clients, data and systems that need to work together.",
    overview: ["Backend and API work supports application behavior, data exchange and integration between systems. We start by mapping consumers, responsibilities and constraints.", "Interface contracts, access controls and operational needs are considered during planning. The agreed scope determines implementation and validation activities."],
    problems: ["Different products needing a consistent way to exchange information", "Application logic that needs a clearer service boundary", "API requirements that need to account for consumers and access"],
    capabilities: ["REST API planning and implementation", "Application service and business logic development", "Integration planning and documentation", "Review against agreed access and behavior requirements"],
    technologies: ["Node.js", "Django", "ASP.NET Core", "C#", "REST APIs", "RESTful API Architecture"],
    process: [{ title: "Map consumers", description: "Identify clients, systems, data needs and access contexts." }, { title: "Define contracts", description: "Agree endpoints, behavior, error handling and ownership boundaries." }, { title: "Implement services", description: "Develop the agreed APIs and application logic." }, { title: "Review and document", description: "Check scoped behavior and prepare handover documentation." }],
    deliverables: ["API and service scope", "Backend implementation for agreed behavior", "API documentation for delivered interfaces", "Technical handover notes"],
    relatedSlugs: ["web-application-development", "database-development", "custom-software-development"],
    faqs: [{ question: "Do you only work with REST APIs?", answer: "REST APIs are included in the current service offering. The design and constraints are discussed for each engagement." }, { question: "Can you work with an existing API?", answer: "Existing interfaces can be reviewed when documentation and appropriate access are available." }, { question: "How is API access handled?", answer: "Access requirements and controls are defined with the client as part of the project scope." }],
  },
  {
    kind: "software", category: "software-development", slug: "database-development", title: "Database Development", icon: Database, visual: "data",
    seo: { title: "Database Development Services | Terviq Technologies", description: "Plan data models and database implementations around application requirements with Terviq Technologies." },
    heroTitle: "Data structures built around application needs.", heroDescription: "Clarify the data, relationships and access patterns behind an application before settling on a database design.",
    overview: ["Database development starts with the information an application needs to store, retrieve and maintain. Data relationships and access patterns help shape a workable design.", "The database choice depends on the application and its operating context. Migration, backup and access responsibilities are discussed explicitly in scope."],
    problems: ["Data structures that are difficult to understand or extend", "Application requirements that need clearer data relationships", "Database choices that have not been evaluated against access patterns"],
    capabilities: ["Data model and schema planning", "Database implementation for an agreed application", "Integration planning for application services", "Documentation of agreed data structures"],
    technologies: ["PostgreSQL", "MySQL", "SQL Server", "MongoDB"],
    process: [{ title: "Understand data", description: "Identify entities, relationships, usage patterns and constraints." }, { title: "Plan structure", description: "Review schema options and agree a suitable direction." }, { title: "Implement", description: "Build the agreed database structures and application connections." }, { title: "Document", description: "Record schemas, assumptions and agreed handover details." }],
    deliverables: ["Data model or schema outline", "Database structures within the agreed scope", "Integration notes for related services", "Documentation for delivered structures"],
    relatedSlugs: ["backend-api-development", "web-application-development", "custom-software-development"],
    faqs: [{ question: "Which database should we choose?", answer: "The choice depends on the data, application requirements, operating environment and team context. It is discussed before implementation." }, { question: "Can you help with data migration?", answer: "Migration needs can be assessed and scoped separately, including source access, validation and rollback expectations." }, { question: "Do you manage production databases?", answer: "Operational ownership, hosting and ongoing administration must be explicitly discussed and agreed." }],
  },
  {
    kind: "software", category: "software-development", slug: "website-maintenance", title: "Website Maintenance", icon: Wrench, visual: "maintenance",
    seo: { title: "Website Maintenance Services | Terviq Technologies", description: "Plan ongoing website updates, issue resolution and technical care with Terviq Technologies." },
    heroTitle: "Keep your website cared for as needs change.", heroDescription: "A clear maintenance scope helps teams plan updates, address reported issues and understand ongoing website responsibilities.",
    overview: ["Websites need attention as content, dependencies and business requirements change. Maintenance work starts with understanding the current setup and the type of support needed.", "Response expectations, access, included work and exclusions should be agreed before ongoing support begins. No response time is assumed unless it is part of the agreement."],
    problems: ["Updates being delayed because ownership is unclear", "Small technical issues accumulating over time", "A need for a defined way to request and review website changes"],
    capabilities: ["Agreed content and technical updates", "Issue investigation within the access provided", "Dependency and implementation review where scoped", "Clear maintenance notes and change records"],
    technologies: ["HTML", "CSS", "JavaScript", "React.js", "Next.js"],
    process: [{ title: "Review the setup", description: "Understand the website, hosting context, access and current needs." }, { title: "Agree support scope", description: "Define included tasks, exclusions, access and communication expectations." }, { title: "Maintain", description: "Handle approved work and record changes within the agreement." }, { title: "Review", description: "Discuss recurring needs and adjust the support scope when agreed." }],
    deliverables: ["Documented maintenance scope", "Completed approved updates or investigations", "Change notes for work performed", "Review of follow-up recommendations when relevant"],
    relatedSlugs: ["website-development", "website-security", "web-application-development"],
    faqs: [{ question: "Can you maintain a website you did not build?", answer: "A preliminary review is needed to understand the codebase, access and constraints before support can be scoped." }, { question: "Do you provide guaranteed response times?", answer: "Response expectations are only provided when explicitly agreed in a support arrangement." }, { question: "Can you make content changes?", answer: "Content updates can be included when the request, access and approval process are agreed." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "vulnerability-assessment", title: "Vulnerability Assessment", icon: Search, visual: "assessment",
    seo: { title: "Vulnerability Assessment Services | Terviq Technologies", description: "Identify and prioritize security observations in an agreed environment through an authorized vulnerability assessment." },
    heroTitle: "Understand the security observations in scope.", heroDescription: "A vulnerability assessment reviews agreed systems and helps teams organize observations and possible next steps.",
    overview: ["An assessment is planned around the environment, assets and questions the client wants addressed. The scope defines what can be reviewed and which activities are permitted.", "Results describe observations from the agreed assessment period and are shared privately. They do not guarantee that all weaknesses have been found."],
    scope: ["Client-identified systems or assets included in the written scope", "Assessment depth and permitted methods agreed before work", "Explicit exclusions, testing window and emergency contacts"],
    objectives: ["Identify in-scope security observations", "Organize observations by context and agreed priority approach", "Provide actionable remediation guidance for client review"],
    methodology: [{ title: "Authorize and scope", description: "Receive written permission and agree assets, methods, timing, exclusions and stop conditions." }, { title: "Review", description: "Conduct only the approved assessment activities on in-scope assets." }, { title: "Validate observations", description: "Review collected information and remove unsupported or duplicate observations." }, { title: "Report privately", description: "Share scoped findings and recommendations with the agreed client contacts." }],
    deliverables: ["Assessment scope and approach summary", "Private findings report with contextual prioritization", "Remediation guidance for reported observations", "Optional readout with the agreed stakeholders"],
    relatedSlugs: ["vapt", "website-security", "security-auditing"],
    faqs: [{ question: "Is written authorization required?", answer: "Yes. Written permission and agreed scope and rules of engagement are required before any security testing begins." }, { question: "Will the assessment find every vulnerability?", answer: "No. An assessment is limited by scope, time and method and cannot establish that a system has no vulnerabilities." }, { question: "Will findings be made public?", answer: "No. Findings are shared privately through the agreed client contacts and are not published as sensitive details." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "vapt", title: "Authorized Penetration Testing (VAPT)", icon: ShieldCheck, visual: "security",
    seo: { title: "Authorized VAPT Services | Terviq Technologies", description: "Request scoped, authorized vulnerability assessment and penetration testing with written permission and agreed rules of engagement." },
    heroTitle: "Authorized testing. Agreed scope. Private reporting.", heroDescription: "VAPT engagements are planned carefully, with written client permission and explicit rules of engagement before any testing starts.",
    overview: ["Vulnerability assessment and penetration testing can help clients understand selected security risks within an approved environment. The precise scope and permitted activity are agreed in writing.", "No scanning or exploitation is performed outside the authorized scope. The work does not guarantee complete security, and findings are delivered privately to the agreed contacts."],
    scope: ["Named systems, applications, APIs or environments approved in writing", "Permitted testing methods, timing, test accounts and exclusions", "Client contacts, escalation path, stop conditions and reporting audience"],
    objectives: ["Assess the agreed targets using only permitted methods", "Validate relevant observations without exceeding authorization", "Provide private, actionable findings for client review"],
    methodology: [{ title: "Written authorization", description: "Confirm client permission, asset ownership or authority, and the approved scope." }, { title: "Rules of engagement", description: "Agree methods, timing, exclusions, contacts, escalation and stop conditions." }, { title: "Scoped testing", description: "Perform only the activities explicitly permitted for the named targets." }, { title: "Private report", description: "Document observations and recommendations for the agreed client audience." }],
    deliverables: ["Written scope and rules-of-engagement record", "Private report of in-scope observations", "Risk context and remediation recommendations", "Agreed findings readout and retest discussion, if scoped"],
    relatedSlugs: ["vulnerability-assessment", "web-application-security", "api-security"],
    faqs: [{ question: "Can testing start after a verbal approval?", answer: "No. Written client permission and agreed scope and rules of engagement are required before testing begins." }, { question: "Can you test third-party systems included in our workflow?", answer: "Only when the client provides written evidence of authority for those systems and they are explicitly included in the agreed scope." }, { question: "Do you guarantee that no vulnerabilities remain?", answer: "No. Testing is bounded by authorization, scope and time and cannot guarantee complete security." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "website-security", title: "Website Security Assessment", icon: Globe, visual: "assessment",
    seo: { title: "Website Security Assessment | Terviq Technologies", description: "Review agreed website security controls and surface areas through an authorized, scoped assessment." },
    heroTitle: "A focused review of your website’s security posture.", heroDescription: "Review the website areas that matter to your team within clear, authorized boundaries and receive private guidance on observations.",
    overview: ["Website security assessment scope is agreed around the site, relevant environments and the questions the client wants to answer.", "Any testing requires written permission and defined rules of engagement. Findings are shared privately and represent the agreed review, not a guarantee of security."],
    scope: ["Named website domains and environments authorized by the client", "Agreed public-facing and authenticated areas, where applicable", "Explicit exclusions, rate limits, timing and escalation contacts"],
    objectives: ["Review selected website security controls and behaviors", "Identify observations relevant to the agreed website scope", "Provide clear remediation considerations to the client"],
    methodology: [{ title: "Confirm authority", description: "Verify written permission for the listed domains and environments." }, { title: "Set boundaries", description: "Agree test accounts, permitted requests, timing, limits and exclusions." }, { title: "Review in scope", description: "Perform approved website review activities without exceeding the agreed limits." }, { title: "Share findings", description: "Prepare and privately deliver observations and remediation guidance." }],
    deliverables: ["Written website scope and limitations", "Private assessment observations", "Remediation considerations for in-scope findings", "Agreed stakeholder readout"],
    relatedSlugs: ["vulnerability-assessment", "web-application-security", "website-maintenance"],
    faqs: [{ question: "Can production websites be assessed?", answer: "Production assessment is considered only when the client has authority, the risks are reviewed and the rules of engagement explicitly permit it." }, { question: "Are authenticated areas included?", answer: "They can be included when accounts, access, permitted actions and boundaries are explicitly agreed." }, { question: "Do you publish website findings?", answer: "No. Findings are delivered privately to the client contacts agreed for the engagement." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "web-application-security", title: "Web Application Security Testing", icon: AppWindow, visual: "security",
    seo: { title: "Web Application Security Testing | Terviq Technologies", description: "Assess agreed web application security controls through authorized testing with explicit rules of engagement." },
    heroTitle: "Review application security within an agreed scope.", heroDescription: "Assess selected web application behaviors and controls under written authorization, defined test boundaries and private reporting.",
    overview: ["Web application security testing is tailored to the application, user roles and risks the client wants reviewed. Scope and test access are documented before testing begins.", "Testing remains within the agreed rules. Findings are privately reported with context and possible remediation directions; the engagement does not guarantee complete security."],
    scope: ["Named application environments, functions and roles authorized in writing", "Approved test accounts and allowed state-changing actions", "Excluded workflows, timing, escalation contacts and stop conditions"],
    objectives: ["Review selected application security controls and workflows", "Assess only the roles and functions included in scope", "Communicate validated observations privately and clearly"],
    methodology: [{ title: "Authorize", description: "Confirm written permission and authority for the application and environment." }, { title: "Define the test", description: "Agree roles, functions, permitted actions, exclusions and safety controls." }, { title: "Assess", description: "Review only the application areas and activities listed in the rules of engagement." }, { title: "Report", description: "Privately deliver observations, context and remediation considerations." }],
    deliverables: ["Application scope and role summary", "Private report of validated in-scope observations", "Remediation guidance and prioritization context", "Optional readout with the agreed application owners"],
    relatedSlugs: ["vapt", "api-security", "secure-code-review"],
    faqs: [{ question: "Do you need test accounts?", answer: "Where authenticated workflows are in scope, the client provides approved test accounts and documents their permitted roles." }, { question: "Will testing change application data?", answer: "Permitted state-changing activity must be explicitly discussed and recorded in the rules of engagement before testing." }, { question: "Can you test an application before launch?", answer: "Pre-release testing can be considered when the client authorizes the environment and confirms its scope and access." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "api-security", title: "API Security Testing", icon: Network, visual: "api",
    seo: { title: "API Security Testing | Terviq Technologies", description: "Review authorized API endpoints and access patterns within a defined scope and agreed rules of engagement." },
    heroTitle: "API security review with clear ownership and scope.", heroDescription: "Assess named API interfaces and access patterns only after authorization, test credentials and permitted actions are agreed.",
    overview: ["API testing depends on accurate endpoint inventories, ownership and an agreed understanding of permitted requests. The client and assessment team define those boundaries in advance.", "Testing does not extend to unlisted endpoints or third-party services without explicit authorization. Findings are reported privately and do not guarantee complete security."],
    scope: ["Client-authorized API hosts, versions, routes and environments", "Approved accounts, roles, request limits and permitted data handling", "Third-party exclusions, testing windows and emergency contacts"],
    objectives: ["Review selected API access and behavior within scope", "Assess agreed roles and endpoints using permitted methods", "Provide private observations and practical remediation guidance"],
    methodology: [{ title: "Establish authorization", description: "Confirm API ownership, written permission and listed environments." }, { title: "Agree interface boundaries", description: "Document routes, roles, request limits, exclusions and stop conditions." }, { title: "Conduct scoped review", description: "Perform approved checks only on the authorized API surface." }, { title: "Report privately", description: "Share relevant observations with the agreed API owners and contacts." }],
    deliverables: ["Authorized endpoint and role scope", "Private findings summary", "Remediation guidance for reported observations", "Agreed readout for API stakeholders"],
    relatedSlugs: ["web-application-security", "vapt", "backend-api-development"],
    faqs: [{ question: "Can third-party APIs be included?", answer: "Only when the client provides written authority for those systems and they are explicitly included in scope." }, { question: "Do you need an API specification?", answer: "Available specifications and endpoint inventories help define scope. Gaps should be discussed before testing begins." }, { question: "Are destructive requests used?", answer: "No activity that changes or destroys data is performed unless it is specifically authorized and documented in the rules of engagement." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "security-auditing", title: "Security Auditing", icon: ClipboardCheck, visual: "audit",
    seo: { title: "Security Auditing Services | Terviq Technologies", description: "Review selected security practices, configurations and controls against an agreed audit scope." },
    heroTitle: "A structured view of selected security controls.", heroDescription: "Review agreed documentation, practices and configurations to help stakeholders understand observations and areas for follow-up.",
    overview: ["A security audit is planned around the controls, evidence and business context the client wants reviewed. The scope distinguishes a review from any certification or compliance attestation.", "Observations are based on available evidence and the agreed criteria. Terviq does not claim certification or approval through this service."],
    scope: ["Selected policies, configurations, processes or evidence agreed with the client", "Named environments or teams included in the review", "Agreed criteria, evidence handling and review limitations"],
    objectives: ["Review selected controls against the agreed criteria", "Document evidence and limitations clearly", "Provide observations and practical follow-up considerations"],
    methodology: [{ title: "Agree criteria", description: "Define review objectives, evidence sources, participants and exclusions." }, { title: "Collect evidence", description: "Review only the material and access authorized by the client." }, { title: "Assess controls", description: "Compare available evidence to the agreed review criteria." }, { title: "Present observations", description: "Privately share results, limitations and suggested next steps." }],
    deliverables: ["Agreed review criteria and scope", "Private observations report with evidence context", "Documented limitations and open questions", "Stakeholder readout if included in scope"],
    relatedSlugs: ["security-consultation", "vulnerability-assessment", "secure-code-review"],
    faqs: [{ question: "Does an audit provide certification?", answer: "No. This service is a scoped review and does not provide certification, compliance approval or formal attestation." }, { question: "What evidence is reviewed?", answer: "Evidence is agreed in advance and may include selected documents, configurations or interviews, depending on scope." }, { question: "Can you audit every security control?", answer: "The audit covers only the controls and evidence included in the agreed scope and timeframe." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "secure-code-review", title: "Secure Code Review", icon: CodeXml, visual: "custom",
    seo: { title: "Secure Code Review | Terviq Technologies", description: "Review an agreed codebase for security concerns and improvement opportunities with Terviq Technologies." },
    heroTitle: "Security-minded review of an agreed codebase.", heroDescription: "Examine selected code and implementation context for security concerns, then provide private observations for the development team.",
    overview: ["Code review scope is based on the repository, components and questions the client authorizes. Access, branches and review boundaries are agreed before work starts.", "A review reflects the material examined and does not prove that a codebase is free of security issues. Observations are shared privately with the agreed engineering contacts."],
    scope: ["Client-authorized repositories, branches and components", "Review focus and relevant application context agreed in advance", "Read-only or other access level and evidence-handling boundaries"],
    objectives: ["Review selected code for security-related concerns", "Explain observations in the context of the implementation", "Offer remediation considerations for the owning team"],
    methodology: [{ title: "Confirm access", description: "Agree repository ownership, review branch, access and confidentiality." }, { title: "Set review focus", description: "Define components, context, questions and exclusions." }, { title: "Review code", description: "Examine only the authorized code and related context." }, { title: "Share findings", description: "Privately provide evidence-backed observations and discussion points." }],
    deliverables: ["Review scope and inspected components", "Private findings with code references for client use", "Remediation considerations", "Optional engineering readout"],
    relatedSlugs: ["web-application-security", "vapt", "security-consultation"],
    faqs: [{ question: "Do you need repository access?", answer: "The client provides an approved access method for the repository and branch included in scope." }, { question: "Does a clean review mean the code is secure?", answer: "No. A review is limited by scope and reviewer methods and cannot guarantee the absence of security issues." }, { question: "Are findings shared publicly?", answer: "No. Code observations are confidential and shared privately with the agreed client contacts." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "security-consultation", title: "Security Consultation", icon: MessageCircle, visual: "security",
    seo: { title: "Security Consultation | Terviq Technologies", description: "Discuss security questions and technical decisions with scoped, practical guidance from Terviq Technologies." },
    heroTitle: "Practical guidance for security decisions.", heroDescription: "Bring a security question, technical decision or assessment finding into a focused conversation with clear context and next steps.",
    overview: ["Security consultation provides space to discuss a defined question in the context of a client’s systems, constraints and goals.", "The engagement scope identifies what information is reviewed and what guidance is expected. Consultation is not a certification, guarantee or substitute for an assessment where one is needed."],
    scope: ["A defined question, decision or finding for discussion", "Relevant client-provided context and available evidence", "Clear exclusions and any follow-up activity requiring separate authorization"],
    objectives: ["Clarify the security question or decision", "Discuss options and relevant trade-offs", "Identify practical next steps for client consideration"],
    methodology: [{ title: "Frame the question", description: "Agree the decision or concern and the context needed for discussion." }, { title: "Review material", description: "Consider client-provided information within the agreed scope." }, { title: "Discuss options", description: "Explore relevant considerations and possible next steps." }, { title: "Summarize", description: "Record the discussion and agreed follow-up items." }],
    deliverables: ["Agreed consultation scope", "Discussion summary and considerations", "Possible next steps for client evaluation", "Follow-up scope proposal if requested"],
    relatedSlugs: ["security-auditing", "vulnerability-assessment", "secure-code-review"],
    faqs: [{ question: "Does consultation include testing?", answer: "No testing is assumed. Any security testing requires separate written permission and rules of engagement." }, { question: "Can you review a finding from another assessment?", answer: "Client-provided findings can be discussed within an agreed consultation scope and handled privately." }, { question: "Do you provide compliance approval?", answer: "No. Consultation does not provide certification, compliance approval or formal attestation." }],
  },
  {
    kind: "security", category: "cybersecurity", slug: "cybersecurity-training", title: "Cybersecurity Awareness Training", icon: GraduationCap, visual: "training",
    seo: { title: "Cybersecurity Awareness Training | Terviq Technologies", description: "Plan practical cybersecurity awareness training around team roles, common risks and agreed learning objectives." },
    heroTitle: "Help teams recognize everyday security risks.", heroDescription: "Plan awareness sessions around your team’s roles, questions and learning objectives, with practical guidance people can apply.",
    overview: ["Awareness training is planned around the audience, roles and topics the client wants to cover. The format and learning objectives are agreed before delivery.", "Training is educational and does not certify participants or guarantee that security incidents will not occur."],
    scope: ["Audience, roles and delivery format agreed with the client", "Topics and learning objectives defined before the session", "Approved examples and boundaries for any client-specific material"],
    objectives: ["Introduce relevant security concepts for the audience", "Discuss safer practices in common work situations", "Give participants a clear path for questions and reporting concerns"],
    methodology: [{ title: "Understand the audience", description: "Discuss roles, current context and learning needs." }, { title: "Agree topics", description: "Select learning objectives and examples suitable for the group." }, { title: "Deliver training", description: "Facilitate the agreed session and invite questions." }, { title: "Share follow-up", description: "Provide agreed recap material and next-step suggestions." }],
    deliverables: ["Agreed training outline and objectives", "Facilitated session in the agreed format", "Recap material when included in scope", "Optional feedback summary without unsupported claims"],
    relatedSlugs: ["security-consultation", "security-auditing", "vulnerability-assessment"],
    faqs: [{ question: "Does training certify participants?", answer: "No. Awareness training is educational and does not provide professional certification or formal qualification." }, { question: "Can content be tailored for different teams?", answer: "Topics and examples can be tailored when the audience and learning objectives are agreed in advance." }, { question: "Does the training guarantee fewer incidents?", answer: "No. Training can support awareness but cannot guarantee that incidents will not occur." }],
  },
];

export const serviceDetailBySlug: Record<string, ServiceDetail> = Object.fromEntries(
  serviceDetails.map((service) => [service.slug, service]),
);

export const allServiceSummaries: ServiceSummary[] = serviceDetails.map(({ slug, title, heroDescription: description, icon, category }) => ({
  slug,
  title,
  description,
  icon,
  category,
}));

export function getRelatedServices(service: ServiceDetail): ServiceSummary[] {
  return service.relatedSlugs
    .map((slug) => serviceDetailBySlug[slug])
    .filter((related): related is ServiceDetail => Boolean(related))
    .map(({ slug, title, heroDescription: description, icon, category }) => ({ slug, title, description, icon, category }));
}

export const serviceLandingFaqs: ServiceFAQ[] = [
  { question: "How do I choose the right service?", answer: "Start with the outcome or challenge you want to address. An initial conversation can help clarify scope and whether a service is a suitable fit." },
  { question: "Can services be combined?", answer: "Related work can be discussed together and scoped according to dependencies, priorities and available information." },
  { question: "What happens after I enquire?", answer: "Your enquiry can be discussed to understand the context, likely scope and next steps. No service is assumed before both sides agree on an engagement." },
  { question: "How does security testing work?", answer: "Security testing requires written client permission, an agreed scope and rules of engagement. No testing is performed outside the authorized scope." },
];
