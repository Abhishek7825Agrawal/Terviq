import { ArrowRight, Code2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/common/button";
import { Section, SectionHeading } from "@/components/layout/section";
import { ServiceCardGrid } from "@/components/services/ServiceCardGrid";
import { ServiceCTA } from "@/components/services/ServiceCTA";
import { ServiceFAQ } from "@/components/services/ServiceFAQ";
import { ServiceHero } from "@/components/services/ServiceHero";
import { ServiceOverview } from "@/components/services/ServiceOverview";
import { ServiceProcess } from "@/components/services/ServiceProcess";
import { ServiceTechnologyHighlights } from "@/components/services/ServiceTechnologyHighlights";
import { allServiceSummaries, serviceCategories, serviceLandingFaqs } from "@/config/services";
import { technologyGroups } from "@/config/homepage";

const landingProcess = [
  { title: "Clarify the need", description: "Understand the goals, context and people involved." },
  { title: "Agree the scope", description: "Define priorities, boundaries and expectations together." },
  { title: "Do the work", description: "Deliver the agreed development, review or guidance." },
  { title: "Review next steps", description: "Share the handover and discuss what may come next." },
];

export function ServicesLanding() {
  const software = serviceCategories["software-development"];
  const security = serviceCategories.cybersecurity;
  const softwareItems = allServiceSummaries.filter((service) => service.category === "software-development");
  const securityItems = allServiceSummaries.filter((service) => service.category === "cybersecurity");

  return (
    <>
      <ServiceHero
        eyebrow="Services for modern businesses"
        currentPage="Services"
        title="Technology services shaped around your next challenge."
        description="Explore software development, cybersecurity and IT services. Each engagement starts with a conversation about your goals, context and scope."
        icon={Code2}
        visual="custom"
        secondaryHref="#service-categories"
        secondaryLabel="Explore service categories"
      />
      <ServiceOverview
        eyebrow="How we can help"
        title="One partner for building and security-minded guidance."
        paragraphs={[
          "Terviq Technologies brings software development, IT solutions and cybersecurity services together so businesses can explore the right kind of support for their needs.",
          "Services are scoped collaboratively. Technology choices, deliverables and engagement boundaries are confirmed before work begins.",
        ]}
      />

      <Section id="service-categories" aria-labelledby="service-categories-heading" tone="white" className="scroll-mt-20">
        <SectionHeading id="service-categories-heading" eyebrow="Explore our services" title="Two connected areas of expertise." description="Start with a service category to see how the individual offerings fit together." />
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <article className="rounded-3xl border border-brand-border bg-brand-off-white p-6 sm:p-8">
            <span className="grid size-12 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue"><Code2 aria-hidden="true" className="size-6" /></span>
            <h3 className="mt-5 text-2xl font-semibold tracking-tight">{software.title}</h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-brand-grey">{software.shortDescription}</p>
            <p className="mt-5 text-sm font-semibold text-brand-black">{softwareItems.length} services across product, application, data and support work.</p>
            <Button href={`/services/${software.slug}`} className="mt-6">Explore software development <ArrowRight aria-hidden="true" className="size-4" /></Button>
          </article>
          <article className="rounded-3xl border border-brand-dark-surface bg-brand-dark-surface p-6 text-white sm:p-8">
            <span className="grid size-12 place-items-center rounded-xl bg-white/10 text-white"><ShieldCheck aria-hidden="true" className="size-6" /></span>
            <h3 className="mt-5 text-2xl font-semibold tracking-tight">{security.title}</h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">{security.shortDescription}</p>
            <p className="mt-5 text-sm font-semibold text-white">{securityItems.length} services with written authorization and clear scope for testing.</p>
            <Button href={`/services/${security.slug}`} className="mt-6">Explore cybersecurity <ArrowRight aria-hidden="true" className="size-4" /></Button>
          </article>
        </div>
      </Section>

      <Section id="service-list" aria-labelledby="all-services-heading" tone="light" className="scroll-mt-20">
        <SectionHeading id="all-services-heading" eyebrow="Individual services" title="Find the right place to begin." description="Explore an individual service for its scope, approach, deliverables and common questions." />
        <div className="mt-10">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h3 className="text-xl font-semibold">Software Development</h3>
            <Link href={`/services/${software.slug}`} className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">Category overview <span aria-hidden="true">→</span></Link>
          </div>
          <ServiceCardGrid services={softwareItems} columns={4} />
        </div>
        <div className="mt-12">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h3 className="text-xl font-semibold">Cybersecurity & IT Solutions</h3>
            <Link href={`/services/${security.slug}`} className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">Category overview <span aria-hidden="true">→</span></Link>
          </div>
          <ServiceCardGrid services={securityItems} columns={3} />
        </div>
      </Section>

      <ServiceTechnologyHighlights
        eyebrow="Technology landscape"
        title="Modern technologies, considered for the work."
        groups={technologyGroups.map(({ title, technologies }) => ({ title, items: technologies }))}
        note="The listed technologies are starting points for discussion. Final choices depend on project requirements and are agreed during discovery."
      />
      <Section aria-labelledby="why-services-heading" tone="white">
        <SectionHeading id="why-services-heading" eyebrow="Working together" title="Thoughtful service, from first conversation onward." description="A clear scope and open communication help make technical work easier to understand." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            { title: "Start with context", description: "We learn about the challenge, constraints and people involved." },
            { title: "Agree the boundaries", description: "Scope, responsibilities and expectations are discussed before work starts." },
            { title: "Share clear next steps", description: "Deliverables and follow-up options are communicated in understandable terms." },
          ].map((item) => (
            <article key={item.title} className="rounded-2xl border border-brand-border bg-brand-off-white p-5 sm:p-6">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-brand-grey">{item.description}</p>
            </article>
          ))}
        </div>
      </Section>
      <ServiceProcess steps={landingProcess} title="A clear path from first conversation to next steps." />
      <ServiceFAQ items={serviceLandingFaqs} title="Common questions about our services." />
      <ServiceCTA title="Have a project or security question?" description="Tell us what you are working toward and we can discuss the context, scope and a sensible next step." />
    </>
  );
}
