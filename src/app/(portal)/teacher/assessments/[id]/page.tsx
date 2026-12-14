import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { saveScores } from "./actions";

export default async function AssessmentEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ term?: string; error?: string }>;
}) {
  const { id } = await params;
  const { term: requestedTermId, error } = await searchParams;

  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("staff_assignments")
    .select(
      "id, school_id, division_id, class_id, subject_id, academic_session_id, classes(name), subjects(name)",
    )
    .eq("id", id)
    .eq("profile_id", user.id)
    .single();

  if (!assignment) {
    return (
      <p className="text-sm text-muted-foreground">
        Assignment not found, or it isn&apos;t yours.
      </p>
    );
  }

  const { data: terms } = await supabase
    .from("terms")
    .select("id, term_name, is_current")
    .eq("academic_session_id", assignment.academic_session_id)
    .order("term_name");

  const activeTermId =
    requestedTermId ?? terms?.find((t) => t.is_current)?.id ?? terms?.[0]?.id;

  const [{ data: roster }, { data: scores }] = activeTermId
    ? await Promise.all([
        supabase
          .from("student_class_enrollments")
          .select("id, profiles(full_name)")
          .eq("class_id", assignment.class_id)
          .eq("academic_session_id", assignment.academic_session_id),
        supabase
          .from("assessment_scores")
          .select("student_class_enrollment_id, ca1, ca2, exam")
          .eq("subject_id", assignment.subject_id)
          .eq("term_id", activeTermId),
      ])
    : [{ data: [] }, { data: [] }];

  const scoresByEnrollment = new Map(
    (scores ?? []).map((s) => [s.student_class_enrollment_id, s]),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-lg tracking-tight text-foreground">
          {assignment.classes?.name} — {assignment.subjects?.name}
        </h2>
        {terms?.length ? (
          <nav className="mt-2 flex flex-wrap gap-3 text-sm">
            {terms.map((t) => (
              <a
                key={t.id}
                href={`/teacher/assessments/${id}?term=${t.id}`}
                className={
                  t.id === activeTermId
                    ? "font-medium text-brand-primary"
                    : "text-muted-foreground hover:text-brand-primary"
                }
              >
                {t.term_name}
                {t.is_current ? " (current)" : ""}
              </a>
            ))}
          </nav>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            No terms set up for this academic session yet.
          </p>
        )}
      </div>

      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {activeTermId && roster?.length ? (
        <form
          action={saveScores}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <input type="hidden" name="school_id" value={assignment.school_id} />
          <input
            type="hidden"
            name="division_id"
            value={assignment.division_id}
          />
          <input
            type="hidden"
            name="subject_id"
            value={assignment.subject_id}
          />
          <input type="hidden" name="term_id" value={activeTermId} />
          <input
            type="hidden"
            name="staff_assignment_id"
            value={id}
          />
          {roster.map((r) => (
            <input
              key={r.id}
              type="hidden"
              name="enrollment_ids"
              value={r.id}
            />
          ))}

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="pb-2">Student</th>
                <th className="pb-2">CA1</th>
                <th className="pb-2">CA2</th>
                <th className="pb-2">Exam</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {roster.map((r) => {
                const existing = scoresByEnrollment.get(r.id);
                return (
                  <tr key={r.id}>
                    <td className="py-2 text-foreground">
                      {r.profiles?.full_name}
                    </td>
                    {(["ca1", "ca2", "exam"] as const).map((field) => (
                      <td key={field} className="py-2 pr-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.01"
                          name={`${field}_${r.id}`}
                          defaultValue={existing?.[field] ?? ""}
                          className="w-20 rounded-md border border-border bg-background px-2 py-1 text-foreground outline-none focus:border-brand-primary"
                        />
                      </td>
                    ))}
                    <td className="py-2 pl-2">
                      <a
                        href={`/report-card/${r.id}?term=${activeTermId}`}
                        className="text-brand-primary hover:underline"
                      >
                        Report card
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Save scores
          </button>
        </form>
      ) : activeTermId ? (
        <p className="text-sm text-muted-foreground">
          No students enrolled in this class for this academic session yet.
        </p>
      ) : null}

      <a
        href="/teacher"
        className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
      >
        ← Back to my classes
      </a>
    </div>
  );
}
