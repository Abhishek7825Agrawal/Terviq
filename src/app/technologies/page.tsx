import type { Metadata } from "next";
import { ArrowRight, Layers3 } from "lucide-react";
import Link from "next/link";
import { CompanyHero } from "@/components/company/CompanyHero";
import { Badge } from "@/components/ui/badge";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Section, SectionHeading } from "@/components/layout/section";
import { ServiceCTA } from "@/components/services/ServiceCTA";
import { technologyGroups } from "@/config/technologies";

export const metadata: Metadata = {
  title: "Technologies and Tools | Terviq Technologies",
  description: "Explore the frontend, backend, database, API and cybersecurity technology areas considered by Terviq Technologies for client work.",
  alternates: { canonical: "/technologies" },
  openGraph: {
    title: "Technologies and Tools | Terviq Technologies",
    description: "See the technology areas Terviq Technologies considers across software development, APIs, databases and cybersecurity.",
    siteName: "Terviq Technologies",
    type: "website",
  },
};

export default function TechnologiesPage() {
  return (
    <>
      <Navbar />
      <main>
        <CompanyHero eyebrow="Technology landscape" title="Tools chosen for the problem at hand." description="A technology list is a starting point for conversation. The tools used for any engagement are selected against its requirements, current systems and maintenance context." primaryHref="#technology-areas" primaryLabel="Explore technology areas" secondaryHref="/services" secondaryLabel="See our services" />
        <Section id="page-content" tone="light" className="scroll-mt-20">
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <SectionHeading eyebrow="Technology areas" title="A considered technical toolkit." description="These are the technology areas listed across Terviq&apos;s software and cybersecurity services." />
            <p className="max-w-2xl text-base leading-7 text-brand-grey">Listing a technology here is not a claim of certification, partnership or a particular level of individual expertise. Project selection is made during discovery, based on fit and agreed scope.</p>
          </div>
          <div id="technology-areas" className="mt-9 grid gap-5 md:grid-cols-2">
            {technologyGroups.map((group, index) => (
              <section key={group.id} className={`rounded-2xl border border-brand-border p-5 sm:p-7 ${index === technologyGroups.length - 1 ? "md:col-span-2 md:grid md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-8" : "bg-white"}`}>
                <div>
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue"><Layers3 aria-hidden="true" className="size-5" /></span>
                  <h2 className="mt-5 text-xl font-semibold tracking-tight">{group.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-brand-grey">{group.description}</p>
                </div>
                <ul aria-label={`${group.title} technologies`} className="mt-5 flex flex-wrap gap-2 md:mt-6">
                  {group.items.map((item) => <li key={item}><Badge>{item}</Badge></li>)}
                </ul>
              </section>
            ))}
          </div>
        </Section>
        <Section tone="white">
          <div className="flex flex-col gap-6 rounded-2xl bg-brand-black p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Technology and delivery</p><h2 className="mt-3 text-2xl font-semibold">Start with your goals and constraints.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">The right technical direction depends on the people, systems and outcomes involved.</p></div>
            <Link href="/#contact" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white hover:bg-brand-blue-hover">Discuss your needs <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
        </Section>
        <ServiceCTA title="Let&apos;s discuss the technical context." />
      </main>
      <Footer />
    </>
  );
}
