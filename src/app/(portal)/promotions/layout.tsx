import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

// Super Admin only — not a division role at all. The Primary6->JSS1 handoff
// is the one documented cross-division exception (docs/BLUEPRINT.md §3); a
// Principal in either division must never reach this, even via direct URL
// (RLS backs this up — promotions' policies are is_super_admin()-only).
export default async function PromotionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) return null; // (portal) layout already redirects to /login
  if (!user.isSuperAdmin) redirect("/dashboard");

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <h1 className="font-display text-3xl tracking-tight text-foreground">
        Primary 6 → JSS1 Promotion
      </h1>
      {children}
    </main>
  );
}
