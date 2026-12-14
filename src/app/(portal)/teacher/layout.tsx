import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

// UX gate only — RLS is the real boundary (docs/SECURITY.md §2/§5). A
// teacher's writes are further scoped per-assignment by is_assigned_teacher(),
// not just by holding the role.
export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) return null; // (portal) layout already redirects to /login

  const isTeacher = user.roles.some((r) => r.role === "teacher");
  if (!isTeacher) redirect("/dashboard");

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <h1 className="font-display text-3xl tracking-tight text-foreground">
        My Classes
      </h1>
      {children}
    </main>
  );
}
