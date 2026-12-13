import { createClient } from "@/lib/supabase/server";
import { deleteStaffAssignment } from "../../actions";

export default async function DeleteStaffAssignmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("staff_assignments")
    .select("id, profiles(full_name), classes(name), subjects(name)")
    .eq("id", id)
    .single();

  if (!assignment) {
    return (
      <p className="text-sm text-muted-foreground">
        Staff assignment not found.
      </p>
    );
  }

  const { count: timetableCount } = await supabase
    .from("timetables")
    .select("*", { count: "exact", head: true })
    .eq("staff_assignment_id", id);

  const impact = [
    { label: "timetable slots", count: timetableCount ?? 0 },
  ].filter((item) => item.count > 0);

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-4 rounded-xl border border-destructive/50 bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Delete assignment: {assignment.profiles?.full_name} —{" "}
          {assignment.classes?.name} / {assignment.subjects?.name}?
        </h2>

        {impact.length > 0 ? (
          <div className="text-sm text-foreground">
            <p>This will also permanently remove:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
              {impact.map((item) => (
                <li key={item.label}>
                  {item.count} {item.label}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nothing else depends on this assignment.
          </p>
        )}

        <form action={deleteStaffAssignment} className="flex gap-3">
          <input type="hidden" name="id" value={assignment.id} />
          <a
            href="/principal/staff-assignments"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
          <button
            type="submit"
            className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-50"
          >
            Delete anyway
          </button>
        </form>
      </div>
    </div>
  );
}
