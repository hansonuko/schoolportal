import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";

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

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="font-display text-3xl tracking-tight text-foreground">
          Welcome, {user.fullName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Roles: {user.roles.map((r) => r.role).join(", ") || "none assigned"}
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <span className="text-sm text-muted-foreground">Viewing division:</span>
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
      </div>

      {canManageAcademics && (
        <a
          href="/principal"
          className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
        >
          Manage academics (classes, subjects, staff, timetable) →
        </a>
      )}

      {isTeacher && (
        <a
          href="/teacher"
          className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
        >
          Enter assessments and ratings →
        </a>
      )}

      {user.isSuperAdmin && (
        <a
          href="/promotions"
          className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
        >
          Primary 6 → JSS1 promotion →
        </a>
      )}

      {isStudent && (
        <Link
          href="/report-card"
          className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
        >
          My report cards →
        </Link>
      )}

      {isStudent && (
        <Link
          href="/attendance"
          className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
        >
          My attendance →
        </Link>
      )}

      {(canManageAcademics || isTeacher) && (
        <>
          <Link
            href="/cbt/questions"
            className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
          >
            CBT question bank →
          </Link>
          <Link
            href="/cbt/exams"
            className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
          >
            CBT exams →
          </Link>
          <Link
            href="/cbt/grading"
            className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
          >
            Grade CBT theory answers →
          </Link>
        </>
      )}

      {isStudent && (
        <Link
          href="/cbt"
          className="inline-block text-sm font-medium text-brand-primary underline-offset-4 hover:underline"
        >
          CBT practice exams →
        </Link>
      )}
    </main>
  );
}
