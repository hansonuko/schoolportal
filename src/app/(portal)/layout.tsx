import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

// Reusable core product — see docs/BLUEPRINT.md §7. Every route under here
// requires an authenticated profile; division scoping itself is enforced by
// RLS (docs/SECURITY.md §2), not by this layout.
export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <>{children}</>;
}
