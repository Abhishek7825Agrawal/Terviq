import type { Metadata } from "next";
import { UsersRound } from "lucide-react";
import { CompanyHero } from "@/components/company/CompanyHero";
import { TeamProfileCard } from "@/components/company/TeamProfileCard";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Section, SectionHeading } from "@/components/layout/section";
import { ServiceCTA } from "@/components/services/ServiceCTA";
import { teamProfiles } from "@/config/team";

export const metadata: Metadata = {
  title: "Our Team | Terviq Technologies",
  description: "Meet the people behind Terviq Technologies. Member profiles are being prepared for publication with approved biographies and links.",
  alternates: { canonical: "/team" },
  openGraph: {
    title: "Our Team | Terviq Technologies",
    description: "Learn about the team behind Terviq Technologies software development and cybersecurity services.",
    siteName: "Terviq Technologies",
    type: "website",
  },
};

export default function TeamPage() {
  return (
    <>
      <Navbar />
      <main>
        <CompanyHero eyebrow="The people behind the work" title="A team shaped around thoughtful technology." description="Terviq brings software development and cybersecurity expertise together. Individual profiles will be published after each member&apos;s information is confirmed and approved." primaryHref="/#contact" primaryLabel="Talk with our team" secondaryHref="#team-profiles" secondaryLabel="Team profiles" />
        <Section id="page-content" tone="light" className="scroll-mt-20">
          <div id="team-profiles" className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <SectionHeading eyebrow="Team profiles" title="People, skills and areas of focus." description="Names, photos, biographies and profile links are editable in the team configuration and remain placeholders until approved details are provided." />
              <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-brand-border bg-white px-4 py-2 text-sm font-semibold text-brand-grey"><UsersRound aria-hidden="true" className="size-4 text-brand-blue" /> {teamProfiles.length} profile placeholders</div>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {teamProfiles.map((profile) => <TeamProfileCard key={profile.id} profile={profile} />)}
          </div>
        </Section>
        <Section tone="white">
          <SectionHeading eyebrow="Shared expertise" title="Software and security perspectives." description="The team brings together software development and cybersecurity expertise. Individual areas, skills and qualifications will be added when member information is confirmed." />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-brand-border bg-brand-off-white p-6"><h3 className="font-semibold">Software development</h3><p className="mt-2 text-sm leading-6 text-brand-grey">Product interfaces, applications, software, APIs and data solutions.</p></div>
            <div className="rounded-2xl border border-brand-border bg-brand-off-white p-6"><h3 className="font-semibold">Cybersecurity</h3><p className="mt-2 text-sm leading-6 text-brand-grey">Authorized assessment, security review and practical guidance.</p></div>
          </div>
        </Section>
        <ServiceCTA title="Let&apos;s work together." description="Tell us about the technology challenge your business is working through." />
      </main>
      <Footer />
    </>
  );
}
