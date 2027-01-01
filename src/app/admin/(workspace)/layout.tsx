import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminWorkspaceLayout({ children }: { children: React.ReactNode }) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) redirect("/admin/login");
    throw error;
  }
  return <AdminWorkspaceShell admin={admin}>{children}</AdminWorkspaceShell>;
}
