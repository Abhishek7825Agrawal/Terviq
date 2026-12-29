import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export const metadata: Metadata = {
  title: "Privacy Policy | Terviq Technologies",
  description: "Learn what information Terviq Technologies collects through its enquiry form and how it is used to respond to requests.",
  openGraph: {
    title: "Privacy Policy | Terviq Technologies",
    description: "Information about enquiry form data and how Terviq Technologies uses it to communicate with you.",
    type: "website",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main className="bg-brand-off-white py-14 sm:py-20">
        <Container>
          <article className="mx-auto max-w-3xl rounded-2xl border border-brand-border bg-white px-6 py-8 sm:px-10 sm:py-12">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Privacy</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">Privacy policy</h1>
            <p className="mt-3 text-sm text-brand-grey">Enquiry information and communication</p>

            <div className="mt-8 space-y-7 text-sm leading-7 text-brand-grey">
              <section>
                <h2 className="text-lg font-semibold text-brand-black">Information collected</h2>
                <p className="mt-2">When you send an enquiry, we collect the required name, email address, phone number, selected service, project description, and privacy consent. You may also choose to provide a company name, estimated budget, expected timeline, reference website, and additional requirements.</p>
              </section>
              <section>
                <h2 className="text-lg font-semibold text-brand-black">Why we collect it</h2>
                <p className="mt-2">We use the information to understand your request, contact you about it, and coordinate an appropriate response. We do not ask for attachments in this form.</p>
              </section>
              <section>
                <h2 className="text-lg font-semibold text-brand-black">How we use it</h2>
                <p className="mt-2">Enquiry details are available to Terviq Technologies for responding to and managing that enquiry. If email notifications are configured, the form may also send the submitted details to our configured business notification address and send a receipt to the address you provided.</p>
              </section>
              <section>
                <h2 className="text-lg font-semibold text-brand-black">Correction or deletion requests</h2>
                <p className="mt-2">To request correction or deletion of information you submitted, contact us through the <Link href="/contact" className="font-medium text-brand-blue underline underline-offset-2">contact page</Link> and include the enquiry reference number if available. We will use the information you provide to locate and respond to your request.</p>
              </section>
            </div>
          </article>
        </Container>
      </main>
      <Footer />
    </>
  );
}
