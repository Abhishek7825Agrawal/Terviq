import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AboutSection } from "@/components/home/AboutSection";
import { EnquirySection } from "@/components/home/EnquirySection";
import { FeaturedProjectsSection } from "@/components/home/FeaturedProjectsSection";
import { FinalCTASection } from "@/components/home/FinalCTASection";
import { HeroSection } from "@/components/home/HeroSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { TeamPreviewSection } from "@/components/home/TeamPreviewSection";
import { TechnologiesSection } from "@/components/home/TechnologiesSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { WorkingProcessSection } from "@/components/home/WorkingProcessSection";

export const metadata: Metadata = {
  title: "Terviq Technologies | Software Development & Cybersecurity",
  description: "Terviq Technologies provides software development, web applications, IT solutions and cybersecurity services for modern businesses.",
};

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <TechnologiesSection />
        <FeaturedProjectsSection />
        <WhyChooseUsSection />
        <WorkingProcessSection />
        <TeamPreviewSection />
        <FinalCTASection />
        <EnquirySection />
      </main>
      <Footer />
    </>
  );
}
