import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ServiceCategoryPage, ServiceDetailPage } from "@/components/services/ServicePageContent";
import { serviceCategories, serviceDetailBySlug, serviceDetails } from "@/config/services";
import type { ServiceCategory, ServiceCategoryId, ServiceDetail } from "@/config/services";

type ServiceRouteProps = {
  params: Promise<{ slug: string }>;
};

function getServicePage(slug: string): ServiceCategory | ServiceDetail | undefined {
  const category = serviceCategories[slug as ServiceCategoryId];
  return category ?? serviceDetailBySlug[slug];
}

export function generateStaticParams() {
  return [
    ...Object.keys(serviceCategories).map((slug) => ({ slug })),
    ...serviceDetails.map((service) => ({ slug: service.slug })),
  ];
}

export async function generateMetadata({ params }: ServiceRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) return {};

  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: {
      title: page.seo.title,
      description: page.seo.description,
      siteName: "Terviq Technologies",
      type: "website",
    },
  };
}

export default async function ServiceRoute({ params }: ServiceRouteProps) {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) notFound();

  return (
    <>
      <Navbar />
      <main>
        {page.kind === "category" ? <ServiceCategoryPage category={page} /> : <ServiceDetailPage service={page} />}
      </main>
      <Footer />
    </>
  );
}
