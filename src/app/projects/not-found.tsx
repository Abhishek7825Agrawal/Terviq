import Link from "next/link";
import { ArrowLeft, CircleHelp } from "lucide-react";
import { Button } from "@/components/common/button";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function ProjectNotFound() {
  return (
    <>
      <Navbar />
      <main className="grid min-h-[60vh] place-items-center bg-brand-off-white px-5 py-16">
        <div className="max-w-xl text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-blue/10 text-brand-blue"><CircleHelp aria-hidden="true" className="size-7" /></span>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Project not found</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">This project page is unavailable.</h1>
          <p className="mt-4 text-base leading-7 text-brand-grey">It may not have been published, or the address may be incorrect.</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><Button href="/projects">Browse projects</Button><Link href="/" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-border bg-white px-5 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"><ArrowLeft aria-hidden="true" className="size-4" /> Return home</Link></div>
        </div>
      </main>
      <Footer />
    </>
  );
}
