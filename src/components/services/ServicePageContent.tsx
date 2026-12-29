import { serviceCategories, serviceDetailBySlug, getRelatedServices, securityEngagementProcess } from "@/config/services";
import type { ServiceCategory, ServiceDetail } from "@/config/services";
import Link from "next/link";
import { ServiceCTA } from "@/components/services/ServiceCTA";
import { ServiceDeliverables } from "@/components/services/ServiceDeliverables";
import { ServiceFAQ } from "@/components/services/ServiceFAQ";
import { ServiceFeatures, SecurityAuthorizationNotice, SecurityScope } from "@/components/services/ServiceFeatures";
import { ServiceHero } from "@/components/services/ServiceHero";
import { ServiceOverview } from "@/components/services/ServiceOverview";
import { ServiceProcess } from "@/components/services/ServiceProcess";
import { RelatedServices } from "@/components/services/RelatedServices";
import { ServiceTechnologyHighlights } from "@/components/services/ServiceTechnologyHighlights";
import { allServiceSummaries } from "@/config/services";

export function ServiceCategoryPage({ category }: { category: ServiceCategory }) {
  const services = category.serviceSlugs
    .map((slug) => serviceDetailBySlug[slug])
    .filter((service): service is ServiceDetail => Boolean(service))
    .map(({ slug, title, heroDescription: description, icon, category: serviceCategory }) => ({ slug, title, description, icon, category: serviceCategory }));
  const security = category.slug === "cybersecurity";

  return (
    <>
      <ServiceHero
        eyebrow={security ? "Cybersecurity & IT Solutions" : "Software Development"}
        currentPage={category.title}
        title={category.heroTitle}
        description={category.heroDescription}
        icon={category.icon}
        visual={category.visual}
        secondaryHref="#category-services"
        secondaryLabel="Browse services"
      />
      {security && <SecurityAuthorizationNotice />}
      <ServiceOverview paragraphs={category.overview} title={security ? "Security work within agreed boundaries." : "From requirements to a useful product."} />
      <section id="category-services" className="scroll-mt-20 bg-brand-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Explore this category</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{security ? "Choose a security service." : "Choose the service that fits."}</h2>
            <p className="mt-4 text-base leading-7 text-brand-grey">Each service page explains its scope, approach, deliverables and common questions.</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => {
              const ServiceIcon = service.icon;
              return (
                <Link key={service.slug} href={`/services/${service.slug}`} className="group rounded-2xl border border-brand-border bg-brand-off-white p-5 transition-colors hover:border-brand-blue/40 hover:bg-white sm:p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue"><ServiceIcon aria-hidden="true" className="size-5" /></span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-brand-black">{service.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-brand-grey">{service.description}</p>
                  <span className="mt-5 inline-flex min-h-10 items-center text-sm font-semibold text-brand-blue">Explore service <span aria-hidden="true" className="ml-2 transition-transform group-hover:translate-x-1">→</span></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <ServiceTechnologyHighlights
        eyebrow={security ? "Engagement principles" : "Technology considerations"}
        title={security ? "A transparent, client-authorized approach." : "Technology selected for the work."}
        groups={[{ title: security ? "Working principles" : "Available technology areas", items: category.highlights }]}
        note={security ? "Testing requires written permission, agreed scope and rules of engagement. Observations are shared privately; no assessment guarantees complete security." : "Examples reflect technologies listed by Terviq. Final choices are confirmed against each project’s requirements."}
      />
      <ServiceProcess steps={category.process} title={security ? "An engagement process with clear safeguards." : "A practical software development process."} />
      <ServiceFAQ items={category.faqs} />
      <ServiceCTA title={security ? "Discuss a security question or assessment." : "Discuss the software you want to build."} />
    </>
  );
}

export function ServiceDetailPage({ service }: { service: ServiceDetail }) {
  const category = serviceCategories[service.category];
  const related = getRelatedServices(service);
  const relatedCategories = allServiceSummaries.filter((item) => item.category === service.category && item.slug !== service.slug);
  const relatedItems = related.length > 0 ? related : relatedCategories.slice(0, 3);
  const security = service.kind === "security";

  return (
    <>
      <ServiceHero
        eyebrow={category.title}
        currentPage={service.title}
        title={service.heroTitle}
        description={service.heroDescription}
        icon={service.icon}
        visual={service.visual}
        secondaryHref={`/services/${category.slug}`}
        secondaryLabel={`Explore ${category.title}`}
      />
      {security && <SecurityAuthorizationNotice />}
      <ServiceOverview paragraphs={service.overview} title={security ? "What this review can help clarify." : "Built around your requirements."} />

      {service.kind === "security" ? (
        <>
          <SecurityScope scope={service.scope} objectives={service.objectives} />
          <ServiceProcess steps={service.methodology} title="Assessment methodology" eyebrow="How the review is conducted" />
          <ServiceDeliverables items={service.deliverables} security />
          <ServiceProcess steps={securityEngagementProcess} title="From enquiry to private handover." eyebrow="Engagement process" />
          <ServiceFAQ items={service.faqs} />
        </>
      ) : (
        <>
          <ServiceFeatures problems={service.problems} capabilities={service.capabilities} />
          <ServiceTechnologyHighlights
            groups={[{ title: "Technology options", items: service.technologies }]}
            note="These are examples from Terviq’s listed technology areas. Final choices depend on requirements and are agreed during discovery."
          />
          <ServiceProcess steps={service.process} title="A development process tailored to the scope." eyebrow="Development process" />
          <ServiceDeliverables items={service.deliverables} />
          <ServiceFAQ items={service.faqs} />
        </>
      )}

      <RelatedServices services={relatedItems} />
      <ServiceCTA title={security ? `Discuss ${service.title.toLowerCase()} with Terviq.` : `Talk with us about ${service.title.toLowerCase()}.`} description={security ? "Share the context and the systems you are authorized to discuss. Any testing scope and written permission must be agreed before assessment work begins." : "Tell us about the users, goals and constraints for your project. The team can discuss scope and a suitable next step."} />
    </>
  );
}
