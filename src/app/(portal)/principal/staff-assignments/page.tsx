import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createStaffAssignment } from "./actions";

export default async function StaffAssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { division: requestedDivisionId, error } = await searchParams;

  const supabase = await createClient();
  const { data: divisions } = await supabase
    .from("divisions")
    .select("id, name, division_type");

  const activeDivisionId = resolveActiveDivisionId(
    user,
    divisions ?? [],
    requestedDivisionId,
  );

  const [{ data: assignments }, { data: teacherRoles }, { data: classes }, { data: subjects }, { data: sessions }] =
    activeDivisionId
      ? await Promise.all([
          supabase
            .from("staff_assignments")
            .select(
              "id, profiles(full_name), classes(name), subjects(name), academic_sessions(name)",
            )
            .eq("division_id", activeDivisionId),
          supabase
            .from("user_roles")
            .select("profile_id, profiles(id, full_name)")
            .eq("role", "teacher")
            .eq("division_id", activeDivisionId),
          supabase
            .from("classes")
            .select("id, name")
            .eq("division_id", activeDivisionId)
            .order("class_level"),
          supabase
            .from("subjects")
            .select("id, name")
            .eq("division_id", activeDivisionId)
            .order("name"),
          supabase
            .from("academic_sessions")
            .select("id, name, is_current")
            .eq("school_id", user.schoolId)
            .order("is_current", { ascending: false }),
        ])
      : [{ data: null }, { data: null }, { data: null }, { data: null }, { data: null }];

  const canCreate =
    activeDivisionId &&
    teacherRoles?.length &&
    classes?.length &&
    subjects?.length &&
    sessions?.length;

  return (
    <div className="space-y-6">
      {user.isSuperAdmin && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 p-4 shadow-lg backdrop-blur-lg">
          <span className="text-sm text-muted-foreground">Division:</span>
          <DivisionSwitcher
            divisions={divisions ?? []}
            activeDivisionId={activeDivisionId}
          />
        </div>
      )}

      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Staff Assignments
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {assignments?.length ? (
            assignments.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between py-2 text-sm text-foreground"
              >
                <span>
                  {a.profiles?.full_name} — {a.classes?.name} /{" "}
                  {a.subjects?.name}{" "}
                  <span className="text-muted-foreground">
                    ({a.academic_sessions?.name})
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <a
                    href={`/principal/staff-assignments/${a.id}/edit`}
                    className="text-brand-primary hover:underline"
                  >
                    Edit
                  </a>
                  <a
                    href={`/principal/staff-assignments/${a.id}/delete`}
                    className="text-destructive hover:underline"
                  >
                    Delete
                  </a>
                </span>
              </li>
            ))
          ) : (
            <li className="py-2 text-sm text-muted-foreground">
              No staff assignments yet.
            </li>
          )}
        </ul>
      </div>

      {activeDivisionId && !canCreate && (
        <p className="text-sm text-muted-foreground">
          Add at least one teacher, class, subject, and academic session to
          this division before assigning staff.
        </p>
      )}

      {canCreate && (
        <form
          action={createStaffAssignment}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Assign a teacher
          </h2>
          <input type="hidden" name="schoolId" value={user.schoolId} />
          <input type="hidden" name="divisionId" value={activeDivisionId} />

          <div>
            <label className="block text-sm text-muted-foreground">
              Teacher
            </label>
            <select
              name="profile_id"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              {teacherRoles!.map((t) => (
                <option key={t.profile_id} value={t.profile_id}>
                  {t.profiles?.full_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Class
            </label>
            <select
              name="class_id"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              {classes!.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Subject
            </label>
            <select
              name="subject_id"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              {subjects!.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Academic session
            </label>
            <select
              name="academic_session_id"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              {sessions!.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.is_current ? " (current)" : ""}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Assign
          </button>
        </form>
      )}
    </div>
  );
}
