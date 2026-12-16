import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createStaffAssignment } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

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
    <RevealGroup className="space-y-6 p-8">
      {user.isSuperAdmin && (
        <RevealItem>
          <GlassCard className="flex-row items-center gap-3 px-6 py-4">
            <span className="text-sm text-muted-foreground">Division:</span>
            <DivisionSwitcher
              divisions={divisions ?? []}
              activeDivisionId={activeDivisionId}
            />
          </GlassCard>
        </RevealItem>
      )}

      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Staff Assignments</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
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
          </CardContent>
        </GlassCard>
      </RevealItem>

      {activeDivisionId && !canCreate && (
        <RevealItem>
          <p className="text-sm text-muted-foreground">
            Add at least one teacher, class, subject, and academic session to
            this division before assigning staff.
          </p>
        </RevealItem>
      )}

      {canCreate && (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Assign a teacher</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createStaffAssignment} className="space-y-4">
                <input type="hidden" name="schoolId" value={user.schoolId} />
                <input
                  type="hidden"
                  name="divisionId"
                  value={activeDivisionId}
                />

                <div className="space-y-1.5">
                  <Label htmlFor="profile_id">Teacher</Label>
                  <select
                    id="profile_id"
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

                <div className="space-y-1.5">
                  <Label htmlFor="class_id">Class</Label>
                  <select
                    id="class_id"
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

                <div className="space-y-1.5">
                  <Label htmlFor="subject_id">Subject</Label>
                  <select
                    id="subject_id"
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

                <div className="space-y-1.5">
                  <Label htmlFor="academic_session_id">Academic session</Label>
                  <select
                    id="academic_session_id"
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

                <Button type="submit">Assign</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
