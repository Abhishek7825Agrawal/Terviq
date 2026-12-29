"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/common/button";
import { Container } from "@/components/common/container";
import { Logo } from "@/components/common/logo";

const mainLinks = [
  { label: "Home", href: "/#top" },
  { label: "About", href: "/about" },
  { label: "Technologies", href: "/technologies" },
  { label: "Projects", href: "/projects" },
  { label: "Our Team", href: "/team" },
  { label: "Contact", href: "/contact" },
];

const serviceGroups = [
  {
    title: "Software Development",
    href: "/services/software-development",
    links: [
      { label: "Website Development", href: "/services/website-development" },
      { label: "Web Application Development", href: "/services/web-application-development" },
      { label: "E-commerce Development", href: "/services/ecommerce-development" },
      { label: "Mobile Application Development", href: "/services/mobile-app-development" },
      { label: "Custom Software Development", href: "/services/custom-software-development" },
      { label: "Backend & API Development", href: "/services/backend-api-development" },
      { label: "Database Development", href: "/services/database-development" },
      { label: "Website Maintenance", href: "/services/website-maintenance" },
    ],
  },
  {
    title: "Cybersecurity & IT Solutions",
    href: "/services/cybersecurity",
    links: [
      { label: "Vulnerability Assessment", href: "/services/vulnerability-assessment" },
      { label: "Authorized VAPT", href: "/services/vapt" },
      { label: "Website Security Assessment", href: "/services/website-security" },
      { label: "Web Application Security Testing", href: "/services/web-application-security" },
      { label: "API Security Testing", href: "/services/api-security" },
      { label: "Security Auditing", href: "/services/security-auditing" },
      { label: "Secure Code Review", href: "/services/secure-code-review" },
      { label: "Security Consultation", href: "/services/security-consultation" },
      { label: "Cybersecurity Awareness Training", href: "/services/cybersecurity-training" },
    ],
  },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const servicesButtonRef = useRef<HTMLButtonElement>(null);
  const servicesMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!servicesOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setServicesOpen(false);
        servicesButtonRef.current?.focus();
      }
    }
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !servicesMenuRef.current?.contains(event.target)) {
        setServicesOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [servicesOpen]);

  function closeMenus() {
    setMobileOpen(false);
    setServicesOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-brand-border bg-white/95 backdrop-blur-sm">
      <Container className="flex min-h-20 items-center justify-between gap-6">
        <Link href="/#top" onClick={closeMenus} aria-label="Terviq Technologies home">
          <Logo priority className="w-36 sm:w-44" />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-4 xl:flex">
          <Link href={mainLinks[0].href} className="py-3 text-sm font-medium text-brand-black transition-colors hover:text-brand-blue">Home</Link>
          <div ref={servicesMenuRef} className="relative">
            <button
              ref={servicesButtonRef}
              type="button"
              className="inline-flex items-center gap-1.5 py-3 text-sm font-medium text-brand-black transition-colors hover:text-brand-blue"
              aria-expanded={servicesOpen}
              aria-controls="services-menu"
              onClick={() => setServicesOpen((open) => !open)}
            >
              Services <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${servicesOpen ? "rotate-180" : ""}`} />
            </button>
            <div id="services-menu" hidden={!servicesOpen} className="absolute left-1/2 top-full grid max-h-[75vh] w-[min(58rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] -translate-x-1/2 grid-cols-2 gap-6 overflow-y-auto rounded-2xl border border-brand-border bg-white p-5 shadow-xl">
              {serviceGroups.map((group) => (
                <section key={group.href} aria-labelledby={`${group.href.replaceAll("/", "-")}-heading`}>
                  <Link id={`${group.href.replaceAll("/", "-")}-heading`} href={group.href} onClick={closeMenus} className="text-sm font-semibold text-brand-black hover:text-brand-blue">{group.title} <span aria-hidden="true">→</span></Link>
                  <ul className="mt-3 grid gap-1">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} onClick={closeMenus} className="block rounded-lg px-2.5 py-2 text-xs text-brand-grey hover:bg-brand-off-white hover:text-brand-blue">{link.label}</Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
          {mainLinks.slice(1).map((link) => (
            <Link key={link.href} href={link.href} className="py-3 text-sm font-medium text-brand-black transition-colors hover:text-brand-blue">{link.label}</Link>
          ))}
          <Button href="/#contact" size="sm">Get a Quote</Button>
        </nav>

        <div className="flex items-center gap-3 xl:hidden">
          <Button href="/#contact" size="sm" className="hidden sm:inline-flex">Get a Quote</Button>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-lg border border-brand-border text-brand-black hover:bg-brand-off-white"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </Container>

      <nav id="mobile-navigation" aria-label="Mobile navigation" hidden={!mobileOpen} className="border-t border-brand-border bg-white xl:hidden">
        <Container className="flex max-h-[calc(100vh-5rem)] flex-col gap-1 overflow-y-auto py-4">
          <Link href="/services" onClick={closeMenus} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-blue hover:bg-brand-off-white">All Services</Link>
          {serviceGroups.map((group) => (
            <details key={group.href} className="rounded-lg px-3 py-1">
              <summary className="cursor-pointer py-2.5 text-sm font-semibold text-brand-black">{group.title}</summary>
              <Link href={group.href} onClick={closeMenus} className="block rounded-lg px-3 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-off-white">View all {group.title}</Link>
              {group.links.map((link) => (
                <Link key={link.href} href={link.href} onClick={closeMenus} className="block rounded-lg px-3 py-2 text-sm text-brand-grey hover:bg-brand-off-white hover:text-brand-blue">{link.label}</Link>
              ))}
            </details>
          ))}
          {mainLinks.map((link) => (
            <Link key={link.href} href={link.href} onClick={closeMenus} className="rounded-lg px-3 py-2.5 text-sm font-medium text-brand-black hover:bg-brand-off-white">{link.label}</Link>
          ))}
          <Button href="/#contact" onClick={closeMenus} className="mt-2 sm:hidden">Get a Quote</Button>
        </Container>
      </nav>
    </header>
  );
}
