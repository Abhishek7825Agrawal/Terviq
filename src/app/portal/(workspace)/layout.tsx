import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalWorkspaceShell } from "@/components/portal/PortalWorkspaceShell";
import { PortalUnauthorizedError, requirePortalClient } from "@/lib/portal/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PortalWorkspaceLayout({ children }: { children: React.ReactNode }) {
  let client;
  try {
    client = await requirePortalClient();
  } catch (error) {
    if (error instanceof PortalUnauthorizedError) redirect("/portal/login");
    throw error;
  }
  return <PortalWorkspaceShell client={client}>{children}</PortalWorkspaceShell>;
}
