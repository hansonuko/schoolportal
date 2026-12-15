import { createClient } from "@/lib/supabase/server";
import { CbtCountdown } from "../CbtCountdown";
import { submitAttempt } from "./actions";

export default async function CbtAttemptPage({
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
      "id, status, objective_score, total_score, total_marks_possible, started_at, cbt_exams(title, duration_minutes)",
    )
    .eq("id", attemptId)
    .single();

  if (!attempt) {
    return <p className="text-sm text-muted-foreground">Attempt not found.</p>;
  }

  const { data: questions } = await supabase
    .from("cbt_attempt_questions")
    .select("id, order_index, question_type, question_text, options, marks")
    .eq("attempt_id", attemptId)
    .order("order_index");

  const questionIds = (questions ?? []).map((q) => q.id);

  const [{ data: answers }, { data: theoryGrades }] = questionIds.length
    ? await Promise.all([
        supabase
          .from("cbt_attempt_answers")
          .select("attempt_question_id, selected_option_key, theory_answer_text")
          .in("attempt_question_id", questionIds),
        supabase
          .from("cbt_attempt_theory_grades")
          .select("attempt_question_id, marks_awarded")
          .in("attempt_question_id", questionIds),
      ])
    : [{ data: null }, { data: null }];

  const answerMap = new Map((answers ?? []).map((a) => [a.attempt_question_id, a]));
  const gradeMap = new Map((theoryGrades ?? []).map((g) => [g.attempt_question_id, g]));

  if (attempt.status !== "in_progress") {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
          <h2 className="font-display text-lg tracking-tight text-foreground">
            {attempt.cbt_exams?.title} — {attempt.status}
          </h2>
          <p className="mt-2 text-sm text-foreground">
            Objective score: {attempt.objective_score ?? "—"} / {attempt.total_marks_possible}
          </p>
          <p className="text-sm text-foreground">
            Total score:{" "}
            {attempt.status === "graded"
              ? `${attempt.total_score} / ${attempt.total_marks_possible}`
              : "pending theory grading"}
          </p>
        </div>

        {(questions ?? []).some((q) => q.question_type === "theory") && (
          <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
            <h2 className="font-display text-lg tracking-tight text-foreground">
              Theory answers
            </h2>
            <ul className="mt-3 divide-y divide-border">
              {(questions ?? [])
                .filter((q) => q.question_type === "theory")
                .map((q) => (
                  <li key={q.id} className="py-2 text-sm text-foreground">
                    <p className="font-medium">{q.question_text}</p>
                    <p className="mt-1 text-muted-foreground">
                      Your answer: {answerMap.get(q.id)?.theory_answer_text ?? "(not answered)"}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      Marks:{" "}
                      {gradeMap.has(q.id)
                        ? `${gradeMap.get(q.id)?.marks_awarded} / ${q.marks}`
                        : "not yet graded"}
                    </p>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <CbtCountdown
        startedAt={attempt.started_at}
        durationMinutes={attempt.cbt_exams?.duration_minutes ?? 30}
        formId="cbt-attempt-form"
      />

      <form
        id="cbt-attempt-form"
        action={submitAttempt}
        className="space-y-6"
      >
        <input type="hidden" name="attemptId" value={attempt.id} />

        {(questions ?? []).map((q) => {
          const existing = answerMap.get(q.id);
          return (
            <div
              key={q.id}
              className="space-y-3 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
            >
              <input type="hidden" name={`type_${q.id}`} value={q.question_type} />
              <p className="font-medium text-foreground">
                {q.order_index}. {q.question_text}{" "}
                <span className="text-sm text-muted-foreground">
                  ({q.marks} mark{Number(q.marks) === 1 ? "" : "s"})
                </span>
              </p>

              {q.question_type === "objective" ? (
                <div className="space-y-2">
                  {(q.options as { key: string; text: string }[] | null)?.map(
                    (opt) => (
                      <label
                        key={opt.key}
                        className="flex items-center gap-2 text-sm text-foreground"
                      >
                        <input
                          type="radio"
                          name={`answer_${q.id}`}
                          value={opt.key}
                          defaultChecked={existing?.selected_option_key === opt.key}
                          className="border-border"
                        />
                        {opt.key}. {opt.text}
                      </label>
                    ),
                  )}
                </div>
              ) : (
                <textarea
                  name={`answer_${q.id}`}
                  rows={4}
                  defaultValue={existing?.theory_answer_text ?? ""}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                />
              )}
            </div>
          );
        })}

        <button
          type="submit"
          className="rounded-md bg-brand-primary px-6 py-2.5 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
        >
          Submit exam
        </button>
      </form>
    </div>
  );
}
