import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ServicesLanding } from "@/components/services/ServicesLanding";

export const metadata: Metadata = {
  title: "Software Development & Cybersecurity Services | Terviq Technologies",
  description: "Explore Terviq Technologies software development, IT and cybersecurity services, from websites and applications to authorized security assessments.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Software Development & Cybersecurity Services | Terviq Technologies",
    description: "Explore Terviq Technologies software development, IT and cybersecurity services, from websites and applications to authorized security assessments.",
    siteName: "Terviq Technologies",
    type: "website",
  },
};

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main><ServicesLanding /></main>
      <Footer />
    </>
  );
}
