import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

// Super Admin only — creating/editing/suspending/deleting accounts is a
// school-wide capability, not a division concern. RLS backs this up:
// profiles_update_super_admin and the user_roles write policies are all
// is_super_admin()-only.
export default async function SuperAdminUsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) return null; // (portal) layout already redirects to /login
  if (!user.isSuperAdmin) redirect("/dashboard");

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-8">
      <h1 className="font-display text-3xl tracking-tight text-foreground">
        Manage Users
      </h1>
      {children}
    </main>
  );
}
