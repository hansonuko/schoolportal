import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { updateStaffAssignment } from "../../actions";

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
      <p className="text-sm text-muted-foreground">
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
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <form
        action={updateStaffAssignment}
        className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
      >
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Edit staff assignment
        </h2>
        <input type="hidden" name="id" value={assignment.id} />

        <div>
          <label className="block text-sm text-muted-foreground">
            Teacher
          </label>
          <select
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

        <div>
          <label className="block text-sm text-muted-foreground">
            Class
          </label>
          <select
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

        <div>
          <label className="block text-sm text-muted-foreground">
            Subject
          </label>
          <select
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

        <div>
          <label className="block text-sm text-muted-foreground">
            Academic session
          </label>
          <select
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
          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Save
          </button>
          <a
            href="/principal/staff-assignments"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
        </div>
      </form>
    </div>
  );
}
