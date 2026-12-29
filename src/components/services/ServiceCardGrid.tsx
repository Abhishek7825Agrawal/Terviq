import { ServiceCard } from "@/components/ui/card";
import type { ServiceSummary } from "@/config/services";

export function ServiceCardGrid({ services, columns = 3 }: { services: ServiceSummary[]; columns?: 2 | 3 | 4 }) {
  const columnClass = columns === 2 ? "lg:grid-cols-2" : columns === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 xl:grid-cols-3";
  return (
    <div className={`grid gap-4 ${columnClass}`}>
      {services.map((service) => (
        <ServiceCard
          key={service.slug}
          title={service.title}
          description={service.description}
          icon={service.icon}
          href={`/services/${service.slug}`}
          className="shadow-none transition-transform duration-200 hover:-translate-y-1"
        />
      ))}
    </div>
  );
}
