import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { GlassCard } from "@/components/portal/glass-card";
import { ActionTile } from "@/components/portal/action-tile";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { brandingConfig } from "@/lib/branding.config";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null; // (portal) layout already redirects to /login

  const supabase = await createClient();
  const { data: divisions } = await supabase
    .from("divisions")
    .select("id, name, division_type");

  const { division: requestedDivisionId } = await searchParams;

  const activeDivisionId = resolveActiveDivisionId(
    user,
    divisions ?? [],
    requestedDivisionId,
  );

  const activeDivision = divisions?.find((d) => d.id === activeDivisionId);
  const canManageAcademics =
    user.isSuperAdmin || user.roles.some((r) => r.role === "principal");
  const isTeacher = user.roles.some((r) => r.role === "teacher");
  const isStudent = user.roles.some((r) => r.role === "student");

  const actions: { href: string; label: string }[] = [];
  if (canManageAcademics) {
    actions.push({
      href: "/principal",
      label: "Manage academics (classes, subjects, staff, timetable)",
    });
  }
  if (isTeacher) {
    actions.push({
      href: "/teacher",
      label: "Enter assessments and ratings",
    });
  }
  if (user.isSuperAdmin) {
    actions.push({ href: "/promotions", label: "Primary 6 → JSS1 promotion" });
  }
  if (canManageAcademics && brandingConfig.featureFlags.admissionsModule) {
    actions.push({ href: "/principal/admissions", label: "Admission applications" });
  }
  if (isStudent) {
    actions.push({ href: "/report-card", label: "My report cards" });
    actions.push({ href: "/attendance", label: "My attendance" });
    actions.push({ href: "/id-card", label: "My ID card" });

    const { data: ownApplication } = await supabase
      .from("admission_applications")
      .select("id")
      .eq("resulting_profile_id", user.id)
      .eq("status", "approved")
      .maybeSingle();
    if (ownApplication) {
      actions.push({ href: "/my-admission", label: "My admission documents" });
    }
  }
  if (brandingConfig.featureFlags.cbtModule) {
    if (canManageAcademics || isTeacher) {
      actions.push({ href: "/cbt/questions", label: "CBT question bank" });
      actions.push({ href: "/cbt/exams", label: "CBT exams" });
      actions.push({ href: "/cbt/grading", label: "Grade CBT theory answers" });
    }
    if (isStudent) {
      actions.push({ href: "/cbt", label: "CBT practice exams" });
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealGroup className="space-y-6">
        <RevealItem>
          <h1 className="font-display text-3xl tracking-tight text-foreground">
            Welcome, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Roles:{" "}
            {user.roles.map((r) => r.role).join(", ") || "none assigned"}
          </p>
        </RevealItem>

        <RevealItem>
          <GlassCard className="flex-row items-center gap-3 px-6 py-4">
            <span className="text-sm text-muted-foreground">
              Viewing division:
            </span>
            {user.isSuperAdmin ? (
              <DivisionSwitcher
                divisions={divisions ?? []}
                activeDivisionId={activeDivisionId}
              />
            ) : (
              <span className="text-sm font-medium text-brand-primary">
                {activeDivision?.name ?? "No division assigned"}
              </span>
            )}
          </GlassCard>
        </RevealItem>

        {actions.map((action) => (
          <RevealItem key={action.href}>
            <ActionTile href={action.href} label={action.label} />
          </RevealItem>
        ))}
      </RevealGroup>
    </main>
  );
}
