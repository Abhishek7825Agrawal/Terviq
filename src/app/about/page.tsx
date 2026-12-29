import type { Metadata } from "next";
import { ArrowRight, BookOpen, Eye, Handshake, Lightbulb, ShieldCheck, Sparkles, Target } from "lucide-react";
import { CompanyHero } from "@/components/company/CompanyHero";
import { Button } from "@/components/common/button";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Section, SectionHeading } from "@/components/layout/section";

export const metadata: Metadata = {
  title: "About Terviq Technologies | Software and Cybersecurity",
  description: "Learn about Terviq Technologies, its software development and cybersecurity services, working philosophy, mission, vision and values.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Terviq Technologies | Software and Cybersecurity",
    description: "Learn about Terviq Technologies and its purpose-led approach to software development, IT solutions and cybersecurity.",
    siteName: "Terviq Technologies",
    type: "website",
  },
};

const values = [
  { title: "Innovation", description: "Explore considered approaches that help turn needs into useful digital solutions.", icon: Lightbulb },
  { title: "Transparency", description: "Keep scope, decisions and communication clear throughout the work.", icon: Eye },
  { title: "Quality", description: "Build with care for usability, reliability and maintainability.", icon: Sparkles },
  { title: "Security", description: "Include security thinking in product decisions and authorized assessments.", icon: ShieldCheck },
  { title: "Collaboration", description: "Work closely with clients to understand context and make informed decisions.", icon: Handshake },
  { title: "Continuous Learning", description: "Stay curious and keep improving how technical work is approached.", icon: BookOpen },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        <CompanyHero eyebrow="About Terviq Technologies" title="Building Technology With Purpose." description="Terviq Technologies brings together software engineering, modern IT solutions and cybersecurity-focused thinking to help businesses build and grow confidently." secondaryHref="#company-introduction" secondaryLabel="Get to know us" />

        <Section id="page-content" tone="light" className="scroll-mt-20">
          <div id="company-introduction" className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <SectionHeading eyebrow="Company introduction" title="A technology partner for the work ahead." description="Software, IT and security considerations belong in the same conversation." />
            <div className="space-y-5 text-base leading-8 text-brand-grey">
              <p>Terviq Technologies works with businesses to shape and deliver digital solutions. Engagements begin with understanding the need, the people involved and the constraints that matter.</p>
              <p>Our service areas include websites, web and mobile applications, custom software, backend and database development, maintenance, and authorized cybersecurity assessment and guidance. Each project is scoped around its own requirements.</p>
              <p>Technology choices, deliverables and ways of working are discussed with the client before they become part of an engagement.</p>
            </div>
          </div>
        </Section>

        <Section tone="white">
          <div className="grid gap-5 md:grid-cols-2">
            <article className="relative overflow-hidden rounded-2xl border border-brand-border bg-brand-off-white p-6 sm:p-9">
              <span className="grid size-12 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue"><Target aria-hidden="true" className="size-6" /></span>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Our mission</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">Build useful, reliable and secure digital solutions.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-brand-grey">We aim to connect sound engineering with practical business needs, creating solutions that people can use and teams can continue to improve.</p>
            </article>
            <article className="relative overflow-hidden rounded-2xl bg-brand-black p-6 text-white sm:p-9">
              <span className="grid size-12 place-items-center rounded-xl bg-white/10 text-white"><Eye aria-hidden="true" className="size-6" /></span>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Our vision</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">Become a trusted technology partner for businesses.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">We want to be a partner businesses can turn to as they build products, improve operations and make thoughtful security decisions.</p>
            </article>
          </div>
        </Section>

        <Section tone="light">
          <SectionHeading eyebrow="Our core values" title="Principles that shape the work." description="These values guide how we approach collaboration, engineering and security." align="center" />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ title, description, icon: Icon }) => (
              <article key={title} className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue"><Icon aria-hidden="true" className="size-5" /></span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-brand-grey">{description}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section tone="white">
          <SectionHeading eyebrow="Our expertise" title="Two connected areas of work." description="Choose a starting point, then shape the engagement around your goals and context." />
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-brand-border bg-brand-off-white p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-blue">01 / Build</p>
              <h3 className="mt-4 text-2xl font-semibold">Software Development</h3>
              <p className="mt-3 text-sm leading-7 text-brand-grey">Websites, applications and software shaped around users, workflows and agreed requirements.</p>
              <Button href="/services/software-development" variant="text" className="mt-5 px-0">Explore development services <ArrowRight aria-hidden="true" className="size-4" /></Button>
            </article>
            <article className="rounded-2xl border border-brand-border bg-brand-dark-surface p-6 text-white sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-blue">02 / Protect</p>
              <h3 className="mt-4 text-2xl font-semibold">Cybersecurity &amp; IT Solutions</h3>
              <p className="mt-3 text-sm leading-7 text-white/65">Authorized security assessments, testing and guidance conducted within written permission and agreed scope.</p>
              <Button href="/services/cybersecurity" variant="text" className="mt-5 px-0 text-white hover:bg-white/5">Explore security services <ArrowRight aria-hidden="true" className="size-4" /></Button>
            </article>
          </div>
        </Section>

        <Section tone="light">
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <SectionHeading eyebrow="Our working philosophy" title="Clear thinking before, during and after the build." description="Good delivery starts with shared understanding." />
            <ol className="grid gap-3 sm:grid-cols-2">
              {[
                ["Listen", "Understand the people, goals and constraints behind the request."],
                ["Agree", "Set clear scope, expectations, responsibilities and review points."],
                ["Create", "Develop or assess the agreed work with regular communication."],
                ["Learn", "Share the handover and discuss what should happen next."],
              ].map(([title, description], index) => (
                <li key={title} className="rounded-xl border border-brand-border bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">Step {String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-brand-grey">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </Section>

        <Section tone="dark" className="pb-0">
          <div className="rounded-3xl border border-white/10 bg-brand-black px-6 py-9 sm:px-10 sm:py-12 lg:px-14">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Let&apos;s work together</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Bring us the challenge you&apos;re working through.</h2>
              <p className="mt-4 text-base leading-7 text-white/65">Share your goals and context. We can discuss a sensible next step together.</p>
              <Button href="/#contact" className="mt-7">Contact Terviq <ArrowRight aria-hidden="true" className="size-4" /></Button>
            </div>
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}
