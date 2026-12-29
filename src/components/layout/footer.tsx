import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { Logo } from "@/components/common/logo";
import { Divider } from "@/components/layout/section";

const developmentServices = [
  { label: "Web application development", href: "/services/web-application-development" },
  { label: "Mobile application development", href: "/services/mobile-app-development" },
  { label: "Custom software development", href: "/services/custom-software-development" },
];

const securityServices = [
  { label: "Vulnerability assessment", href: "/services/vulnerability-assessment" },
  { label: "Authorized VAPT", href: "/services/vapt" },
  { label: "Security consultation", href: "/services/security-consultation" },
];

const companyLinks = [
  { label: "About", href: "/about" },
  { label: "Technologies", href: "/technologies" },
  { label: "Projects", href: "/projects" },
  { label: "Our Team", href: "/team" },
  { label: "Contact", href: "/contact" },
];

function FooterList({ title, items }: { title: string; items: Array<{ label: string; href: string }> }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.label}>
            <Link href={item.href} className="text-sm text-white/65 transition-colors hover:text-white">{item.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-brand-dark-surface text-white">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-2">
            <Logo variant="dark" className="w-40" />
            <p className="mt-5 max-w-sm text-sm font-medium text-white">Innovating Technology. Securing Tomorrow.</p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">
              Thoughtful software, dependable IT solutions, and security focused on helping organizations move forward with confidence.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/65">
              <span>LinkedIn · profile to be added</span>
              <span>GitHub · profile to be added</span>
            </div>
          </div>

          <FooterList title="Development" items={developmentServices} />
          <FooterList title="Cybersecurity" items={securityServices} />

          <div>
            <h3 className="text-sm font-semibold text-white">Company</h3>
            <ul className="mt-4 space-y-3">
              {companyLinks.map((item) => (
                <li key={item.label}><Link href={item.href} className="text-sm text-white/65 hover:text-white">{item.label}</Link></li>
              ))}
            </ul>
            <h3 className="mt-7 text-sm font-semibold text-white">Contact</h3>
            <p className="mt-3 text-sm leading-6 text-white/65">Contact details to be added</p>
          </div>
        </div>

        <Divider className="my-8 border-white/15" />
        <div className="flex flex-col gap-3 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Terviq Technologies. All rights reserved.</p>
          <Link href="/#top" className="inline-flex items-center gap-1.5 hover:text-white">
            Back to top <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </Container>
    </footer>
  );
}
