import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

// Super Admin only — school-wide revenue config, not a division concern
// (docs/BLUEPRINT.md §6). RLS backs this up: paystack_split_configs'
// policies are is_super_admin()-only.
export default async function PaymentSettingsLayout({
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
        Payment Settings
      </h1>
      {children}
    </main>
  );
}
