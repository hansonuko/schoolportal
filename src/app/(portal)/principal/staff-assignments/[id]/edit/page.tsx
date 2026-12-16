import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { updateStaffAssignment } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default async function EditStaffAssignmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("staff_assignments")
    .select(
      "id, division_id, profile_id, class_id, subject_id, academic_session_id",
    )
    .eq("id", id)
    .single();

  if (!assignment) {
    return (
      <p className="p-8 text-sm text-muted-foreground">
        Staff assignment not found.
      </p>
    );
  }

  const [{ data: teacherRoles }, { data: classes }, { data: subjects }, { data: sessions }] =
    await Promise.all([
      supabase
        .from("user_roles")
        .select("profile_id, profiles(id, full_name)")
        .eq("role", "teacher")
        .eq("division_id", assignment.division_id),
      supabase
        .from("classes")
        .select("id, name")
        .eq("division_id", assignment.division_id)
        .order("class_level"),
      supabase
        .from("subjects")
        .select("id, name")
        .eq("division_id", assignment.division_id)
        .order("name"),
      supabase
        .from("academic_sessions")
        .select("id, name, is_current")
        .eq("school_id", user.schoolId)
        .order("is_current", { ascending: false }),
    ]);

  return (
    <RevealGroup className="space-y-6 p-8">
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
            <CardTitle>Edit staff assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={updateStaffAssignment} className="space-y-4">
              <input type="hidden" name="id" value={assignment.id} />

              <div className="space-y-1.5">
                <Label htmlFor="profile_id">Teacher</Label>
                <select
                  id="profile_id"
                  name="profile_id"
                  required
                  defaultValue={assignment.profile_id}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                >
                  {(teacherRoles ?? []).map((t) => (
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
                  defaultValue={assignment.class_id}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                >
                  {(classes ?? []).map((c) => (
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
                  defaultValue={assignment.subject_id}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                >
                  {(subjects ?? []).map((s) => (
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
                  defaultValue={assignment.academic_session_id}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                >
                  {(sessions ?? []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.is_current ? " (current)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" asChild>
                  <a href="/principal/staff-assignments">Cancel</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
