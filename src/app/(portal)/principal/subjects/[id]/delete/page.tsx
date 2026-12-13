import { createClient } from "@/lib/supabase/server";
import { deleteSubject } from "../../actions";

export default async function DeleteSubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: subject } = await supabase
    .from("subjects")
    .select("id, name")
    .eq("id", id)
    .single();

  if (!subject) {
    return (
      <p className="text-sm text-muted-foreground">Subject not found.</p>
    );
  }

  const [classSubjects, staffAssignments, timetables, scores] =
    await Promise.all([
      supabase
        .from("class_subjects")
        .select("*", { count: "exact", head: true })
        .eq("subject_id", id),
      supabase
        .from("staff_assignments")
        .select("*", { count: "exact", head: true })
        .eq("subject_id", id),
      supabase
        .from("timetables")
        .select("*", { count: "exact", head: true })
        .eq("subject_id", id),
      supabase
        .from("assessment_scores")
        .select("*", { count: "exact", head: true })
        .eq("subject_id", id),
    ]);

  const impact = [
    { label: "class-subject links", count: classSubjects.count ?? 0 },
    { label: "staff assignments", count: staffAssignments.count ?? 0 },
    { label: "timetable slots", count: timetables.count ?? 0 },
    { label: "recorded assessment scores", count: scores.count ?? 0 },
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
          Delete &quot;{subject.name}&quot;?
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
            Nothing else depends on this subject.
          </p>
        )}

        <form action={deleteSubject} className="flex gap-3">
          <input type="hidden" name="id" value={subject.id} />
          <a
            href="/principal/subjects"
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
