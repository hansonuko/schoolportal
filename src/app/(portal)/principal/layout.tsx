import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

// UX gate only — RLS is the real boundary (docs/SECURITY.md §2/§5), so this
// just keeps non-principal/super_admin users from landing on a page whose
// forms would all be rejected by Postgres anyway.
export default async function PrincipalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) return null; // (portal) layout already redirects to /login

  const canManageAcademics =
    user.isSuperAdmin || user.roles.some((r) => r.role === "principal");
  if (!canManageAcademics) redirect("/dashboard");

  // No in-page nav row here anymore — the sidebar's "Academics" group
  // covers Classes/Subjects/Staff Assignments/Timetable (and Admissions
  // lives as its own sidebar item, so it no longer gets mislabeled under
  // an "Academics" heading it never belonged under).
  return <main className="mx-auto max-w-2xl space-y-6 p-8">{children}</main>;
}
