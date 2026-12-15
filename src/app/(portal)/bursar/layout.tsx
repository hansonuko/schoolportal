import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

const NAV_ITEMS = [
  { href: "/bursar", label: "Dashboard" },
  { href: "/bursar/fee-structures", label: "Fee Structures" },
];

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

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="font-display text-3xl tracking-tight text-foreground">
          Fees &amp; Payments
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
