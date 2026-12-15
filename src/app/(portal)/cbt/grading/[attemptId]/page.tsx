import { createClient } from "@/lib/supabase/server";
import { submitTheoryGrades } from "./actions";

export default async function CbtGradeAttemptPage({
  params,
  searchParams,
}: {
  params: Promise<{ attemptId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { attemptId } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: attempt } = await supabase
    .from("cbt_attempts")
    .select(
      "id, status, cbt_exams(title), student_class_enrollments(profiles(full_name))",
    )
    .eq("id", attemptId)
    .single();

  if (!attempt) {
    return <p className="text-sm text-muted-foreground">Attempt not found.</p>;
  }

  const { data: theoryQuestions } = await supabase
    .from("cbt_attempt_questions")
    .select("id, order_index, question_text, marks")
    .eq("attempt_id", attemptId)
    .eq("question_type", "theory")
    .order("order_index");

  const questionIds = (theoryQuestions ?? []).map((q) => q.id);

  const [{ data: answers }, { data: grades }] = questionIds.length
    ? await Promise.all([
        supabase
          .from("cbt_attempt_answers")
          .select("attempt_question_id, theory_answer_text")
          .in("attempt_question_id", questionIds),
        supabase
          .from("cbt_attempt_theory_grades")
          .select("attempt_question_id, marks_awarded")
          .in("attempt_question_id", questionIds),
      ])
    : [{ data: null }, { data: null }];

  const answerMap = new Map((answers ?? []).map((a) => [a.attempt_question_id, a]));
  const gradeMap = new Map((grades ?? []).map((g) => [g.attempt_question_id, g]));

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <h1 className="font-display text-2xl tracking-tight text-foreground">
        Grade: {attempt.cbt_exams?.title} —{" "}
        {attempt.student_class_enrollments?.profiles?.full_name ?? "Student"}
      </h1>

      <form action={submitTheoryGrades} className="space-y-4">
        <input type="hidden" name="attemptId" value={attempt.id} />
        {(theoryQuestions ?? []).map((q) => (
          <div
            key={q.id}
            className="space-y-2 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
          >
            <p className="font-medium text-foreground">
              {q.order_index}. {q.question_text}
            </p>
            <p className="text-sm text-muted-foreground">
              Student answer: {answerMap.get(q.id)?.theory_answer_text ?? "(not answered)"}
            </p>
            <div>
              <label className="block text-sm text-muted-foreground">
                Marks awarded (out of {q.marks})
              </label>
              <input
                type="number"
                name={`marks_${q.id}`}
                min={0}
                max={Number(q.marks)}
                step="0.5"
                defaultValue={gradeMap.get(q.id)?.marks_awarded}
                className="mt-1 w-32 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
              />
            </div>
          </div>
        ))}

        <button
          type="submit"
          className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
        >
          Save grades
        </button>
      </form>
    </div>
  );
}
