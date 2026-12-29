import { Braces, Code2, ShieldCheck, Smartphone, Workflow } from "lucide-react";
import { Button } from "@/components/common/button";
import { Logo } from "@/components/common/logo";
import { Badge } from "@/components/ui/badge";
import {
  ProjectCard,
  ServiceCard,
  TeamMemberCard,
  TechnologyCard,
  TestimonialCard,
} from "@/components/ui/card";
import {
  CheckboxField,
  SelectField,
  TextareaField,
  TextInput,
} from "@/components/ui/form-fields";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Section, SectionHeading } from "@/components/layout/section";

export const metadata = {
  title: "Design System Preview | Terviq Technologies",
  description: "Brand identity and reusable design system preview for Terviq Technologies.",
};

const colorTokens = [
  { name: "Primary Black", value: "#111318", className: "bg-brand-black" },
  { name: "Electric Blue", value: "#1766D5", className: "bg-brand-blue" },
  { name: "Off White", value: "#F5F6F8", className: "bg-brand-off-white" },
  { name: "Pure White", value: "#FFFFFF", className: "bg-brand-white" },
  { name: "Secondary Grey", value: "#6B7280", className: "bg-brand-grey" },
  { name: "Light Border", value: "#E5E7EB", className: "bg-brand-border" },
  { name: "Dark Surface", value: "#191D25", className: "bg-brand-dark-surface" },
  { name: "Blue Hover", value: "#1255B5", className: "bg-brand-blue-hover" },
];

export default function DesignPreviewPage() {
  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-brand-off-white">
      <Navbar />
      <main>
        <Section tone="white" className="py-14 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <Badge variant="category">Phase 1 · Brand system</Badge>
              <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                A clear foundation for <span className="text-brand-blue">what comes next.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-brand-grey sm:text-lg sm:leading-8">
                A considered visual language for software, IT solutions, and cybersecurity—built to stay consistent as Terviq grows.
              </p>
              <p className="mt-5 text-sm font-semibold text-brand-black">Innovating Technology. Securing Tomorrow.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="#components">Explore components</Button>
                <Button href="#brand" variant="outline">View brand system</Button>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-border bg-brand-off-white p-6 sm:p-9">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-brand-grey">Official company mark</p>
              <div className="rounded-xl border border-brand-border bg-white p-5 sm:p-8">
                <Logo className="w-full max-w-lg" priority />
              </div>
              <div className="mt-4 rounded-xl bg-brand-dark-surface p-5 sm:p-8">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/65">Dark surface treatment</p>
                <Logo variant="dark" className="w-48 max-w-full" />
              </div>
              <p className="mt-3 text-xs leading-5 text-brand-grey">The original artwork is displayed at its natural aspect ratio on a white field for legibility.</p>
            </div>
          </div>
        </Section>

        <Section id="brand" tone="light">
          <SectionHeading eyebrow="01 · Brand foundations" title="Color with a clear purpose" description="A focused palette keeps the experience calm and legible. Electric blue is reserved for actions, links, and key emphasis." />
          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {colorTokens.map((token) => (
              <div key={token.name} className="overflow-hidden rounded-xl border border-brand-border bg-white">
                <div className={`h-16 border-b border-brand-border ${token.className}`} />
                <div className="p-3">
                  <p className="text-xs font-semibold leading-5">{token.name}</p>
                  <p className="mt-1 font-mono text-[10px] text-brand-grey">{token.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Typography · Geist Sans</p>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Designed to feel clear.</h2>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">Confident headings, considered detail.</h3>
              <p className="mt-3 max-w-prose text-sm leading-7 text-brand-grey sm:text-base">
                Body copy stays comfortable to read across screens, with consistent line height and measured use of color.
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-brand-grey">Eyebrow · Label · Metadata</p>
            </div>
            <div className="rounded-2xl bg-brand-dark-surface p-6 text-white sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/60">Typography · on dark surface</p>
              <h2 className="mt-5 text-3xl font-semibold tracking-tight">Trust, in every detail.</h2>
              <p className="mt-4 max-w-prose text-sm leading-7 text-white/70 sm:text-base">
                The same hierarchy carries through dark surfaces with strong contrast and restrained blue accents.
              </p>
              <a href="#components" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-brand-blue decoration-2 underline-offset-4">Explore the system</a>
            </div>
          </div>
        </Section>

        <Section id="components" tone="white">
          <SectionHeading eyebrow="02 · Actions" title="Buttons and badges" description="Consistent controls make hierarchy and interaction states easy to recognize." />
          <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-border bg-brand-off-white p-5 sm:p-7">
            <Button>Primary action</Button>
            <Button variant="secondary">Secondary action</Button>
            <Button variant="outline">Outline action</Button>
            <Button variant="text">Text action</Button>
            <Button disabled>Disabled</Button>
            <Button loading>Loading</Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Badge variant="technology">TypeScript</Badge>
            <Badge variant="technology">PostgreSQL</Badge>
            <Badge variant="category">Cybersecurity</Badge>
            <Badge variant="status">Available</Badge>
          </div>
        </Section>

        <Section id="services" tone="light">
          <SectionHeading eyebrow="03 · Cards" title="Reusable content patterns" description="One visual language supports service summaries, work samples, technologies, people, and client feedback." />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <ServiceCard icon={Code2} title="Web applications" eyebrow="Development" description="Purpose-built digital products shaped around clear business goals." />
            <ServiceCard icon={Smartphone} title="Mobile applications" eyebrow="Development" description="Useful, responsive experiences designed for people on the move." />
            <ServiceCard icon={ShieldCheck} title="Cybersecurity" eyebrow="Security" description="Practical security guidance to reduce risk and strengthen systems." />
          </div>
          <div id="projects" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <ProjectCard title="Product experience" category="Web platform" description="A clean space for describing a future project and its outcomes." />
            <TechnologyCard icon={Braces} name="TypeScript" detail="Strongly typed application code" />
            <TechnologyCard icon={Workflow} name="API integrations" detail="Connected digital services" />
            <TeamMemberCard name="Team member" role="Role to be announced" initials="TM" />
            <TestimonialCard quote="Your client feedback can be showcased here once it is approved." name="Client testimonial" role="Approved quote and attribution to be added" />
          </div>
        </Section>

        <Section id="about" tone="white">
          <SectionHeading eyebrow="04 · Forms" title="Inputs with useful feedback" description="Visible labels, clear focus rings, and linked field messages help make forms easier to use." />
          <div className="mt-8 grid gap-5 rounded-2xl border border-brand-border bg-brand-off-white p-5 sm:grid-cols-2 sm:p-8">
            <TextInput label="Full name" placeholder="Your name" required />
            <TextInput label="Work email" type="email" placeholder="you@company.com" hint="We use this to follow up about your enquiry." />
            <SelectField
              label="Area of interest"
              options={[
                { label: "Choose a service", value: "" },
                { label: "Software development", value: "development" },
                { label: "Cybersecurity", value: "security" },
              ]}
            />
            <TextInput label="Company website" placeholder="https://" error="Enter a valid website address." />
            <TextareaField label="Project overview" placeholder="A few details about what you have in mind" className="sm:col-span-2" />
            <div className="sm:col-span-2">
              <CheckboxField label="I agree to be contacted about this enquiry." />
            </div>
          </div>
        </Section>

        <Section tone="light">
          <SectionHeading eyebrow="05 · Responsive layout" title="A steady rhythm at every size" description="Containers and flexible grids adapt from a single mobile column to balanced desktop layouts." />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Mobile", detail: "Single column · 20px gutters" },
              { label: "Tablet", detail: "Flexible two column layouts" },
              { label: "Laptop", detail: "Comfortable reading widths" },
              { label: "Desktop", detail: "Centered 1280px container" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-brand-border bg-white p-5">
                <p className="font-semibold">{item.label}</p>
                <p className="mt-2 text-sm text-brand-grey">{item.detail}</p>
              </div>
            ))}
          </div>
        </Section>
      </main>
      <Footer />
    </div>
  );
}
