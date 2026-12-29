import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { allServiceSummaries } from "@/config/services";

export const metadata: Metadata = {
  title: "Contact Terviq Technologies | Start a Project Enquiry",
  description: "Tell Terviq Technologies about your software development, IT solutions, or cybersecurity enquiry.",
  openGraph: {
    title: "Contact Terviq Technologies",
    description: "Share your project or security requirements with Terviq Technologies.",
    type: "website",
  },
};

const serviceOptions = allServiceSummaries.map(({ slug, title }) => ({ value: slug, label: title }));

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="bg-brand-black py-14 text-white sm:py-20">
          <Container>
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"><ArrowLeft aria-hidden="true" className="size-4" /> Back to home</Link>
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Contact</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Let&apos;s talk about your project.</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/70">Share your goals, constraints, and questions. We&apos;ll use your details to understand the enquiry and respond.</p>
          </Container>
        </section>
        <section className="bg-brand-off-white py-12 sm:py-16 lg:py-20">
          <Container>
            <div className="mx-auto max-w-4xl rounded-2xl border border-brand-border bg-white p-5 shadow-sm sm:p-8 lg:p-10">
              <EnquiryForm serviceOptions={serviceOptions} />
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
