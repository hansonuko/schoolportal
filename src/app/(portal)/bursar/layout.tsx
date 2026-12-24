import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

// UX gate only — RLS is the real boundary (docs/SECURITY.md §2/§5).
export default async function BursarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) return null; // (portal) layout already redirects to /login

  const isBursar = user.isSuperAdmin || user.roles.some((r) => r.role === "bursar");
  if (!isBursar) redirect("/dashboard");

  // No in-page nav row here anymore — the sidebar's "Fees & Payments"
  // group covers Bursar Dashboard/Fee Structures/Payment Settings.
  return <main className="mx-auto max-w-2xl space-y-6 p-8">{children}</main>;
}
