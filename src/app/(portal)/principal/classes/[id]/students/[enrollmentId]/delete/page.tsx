import { createClient } from "@/lib/supabase/server";
import { deleteEnrollment } from "../../actions";

export default async function DeleteEnrollmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; enrollmentId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id, enrollmentId } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select("id, profiles(full_name), academic_sessions(name)")
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return (
      <p className="text-sm text-muted-foreground">Enrollment not found.</p>
    );
  }

  const [scores, ratings] = await Promise.all([
    supabase
      .from("assessment_scores")
      .select("*", { count: "exact", head: true })
      .eq("student_class_enrollment_id", enrollmentId),
    supabase
      .from("affective_psychomotor_ratings")
      .select("*", { count: "exact", head: true })
      .eq("student_class_enrollment_id", enrollmentId),
  ]);

  const impact = [
    { label: "recorded assessment scores", count: scores.count ?? 0 },
    {
      label: "affective/psychomotor ratings",
      count: ratings.count ?? 0,
    },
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
          Remove {enrollment.profiles?.full_name} from{" "}
          {enrollment.academic_sessions?.name}?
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
            No grades or ratings have been recorded for this enrollment yet.
          </p>
        )}

        <p className="text-sm text-muted-foreground">
          If this enrollment was used in a Primary6→JSS1 promotion, the
          removal will be blocked instead of breaking that audit record.
        </p>

        <form action={deleteEnrollment} className="flex gap-3">
          <input type="hidden" name="enrollmentId" value={enrollment.id} />
          <input type="hidden" name="classId" value={id} />
          <a
            href={`/principal/classes/${id}/students`}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
          <button
            type="submit"
            className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-50"
          >
            Remove anyway
          </button>
        </form>
      </div>
    </div>
  );
}
