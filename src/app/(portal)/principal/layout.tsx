import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

const NAV_ITEMS = [
  { href: "/principal/classes", label: "Classes" },
  { href: "/principal/subjects", label: "Subjects" },
  { href: "/principal/staff-assignments", label: "Staff Assignments" },
  { href: "/principal/timetable", label: "Timetable" },
];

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

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="font-display text-3xl tracking-tight text-foreground">
          Academics
        </h1>
        <nav className="mt-3 flex flex-wrap gap-4 text-sm">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-brand-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
      {children}
    </main>
  );
}
