import { ArrowRight, Code2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/common/button";
import { ServiceCard } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/layout/section";
import { securityServices, softwareServices } from "@/config/homepage";
import type { ServiceItem } from "@/config/homepage";
import type { LucideIcon } from "lucide-react";

type ServiceDivisionProps = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  services: ServiceItem[];
  dark?: boolean;
};

function ServiceDivision({ id, title, description, icon: Icon, services, dark = false }: ServiceDivisionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`scroll-mt-24 rounded-3xl border p-5 sm:p-7 lg:p-8 ${dark ? "border-brand-dark-surface bg-brand-dark-surface text-white" : "border-brand-border bg-brand-off-white text-brand-black"}`}>
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span className={`mb-4 grid size-12 place-items-center rounded-xl ${dark ? "bg-white/10 text-white" : "bg-brand-blue/10 text-brand-blue"}`}><Icon aria-hidden="true" className="size-6" /></span>
          <h3 id={`${id}-heading`} className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h3>
          <p className={`mt-3 max-w-xl text-sm leading-6 sm:text-base ${dark ? "text-white/65" : "text-brand-grey"}`}>{description}</p>
        </div>
        <Button href="#contact" className="shrink-0">
          Discuss this division <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {services.map((service) => (
          <ServiceCard key={service.title} title={service.title} description={service.description} icon={service.icon} href={service.href} className="shadow-none transition-transform duration-200 hover:-translate-y-1" />
        ))}
      </div>
    </section>
  );
}

export function ServicesSection() {
  return (
    <Section id="services" aria-labelledby="services-heading" tone="white" className="scroll-mt-20">
      <SectionHeading id="services-heading" eyebrow="What we do" title="Solutions Built Around Your Needs." description="Software development and cybersecurity expertise for the challenges businesses face today." />
      <div className="mt-9 space-y-6">
        <ServiceDivision
          id="software-development"
          title="Software Development"
          description="From websites to custom applications, we shape digital products around your users and workflows."
          icon={Code2}
          services={softwareServices}
        />
        <ServiceDivision
          id="cybersecurity-it-solutions"
          title="Cybersecurity & IT Solutions"
          description="Practical assessment, testing and guidance to help teams understand and address security concerns."
          icon={ShieldCheck}
          services={securityServices}
          dark
        />
      </div>
    </Section>
  );
}
