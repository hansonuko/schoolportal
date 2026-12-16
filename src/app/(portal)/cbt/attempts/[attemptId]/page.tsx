import { createClient } from "@/lib/supabase/server";
import { CbtCountdown } from "../CbtCountdown";
import { submitAttempt } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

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
    return <p className="p-8 text-sm text-muted-foreground">Attempt not found.</p>;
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
      <RevealGroup className="space-y-6 p-8">
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>
                {attempt.cbt_exams?.title} — {attempt.status}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground">
                Objective score: {attempt.objective_score ?? "—"} /{" "}
                {attempt.total_marks_possible}
              </p>
              <p className="text-sm text-foreground">
                Total score:{" "}
                {attempt.status === "graded"
                  ? `${attempt.total_score} / ${attempt.total_marks_possible}`
                  : "pending theory grading"}
              </p>
            </CardContent>
          </GlassCard>
        </RevealItem>

        {(questions ?? []).some((q) => q.question_type === "theory") && (
          <RevealItem>
            <GlassCard>
              <CardHeader>
                <CardTitle>Theory answers</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border">
                  {(questions ?? [])
                    .filter((q) => q.question_type === "theory")
                    .map((q) => (
                      <li key={q.id} className="py-2 text-sm text-foreground">
                        <p className="font-medium">{q.question_text}</p>
                        <p className="mt-1 text-muted-foreground">
                          Your answer:{" "}
                          {answerMap.get(q.id)?.theory_answer_text ??
                            "(not answered)"}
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
              </CardContent>
            </GlassCard>
          </RevealItem>
        )}
      </RevealGroup>
    );
  }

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
        <CbtCountdown
          startedAt={attempt.started_at}
          durationMinutes={attempt.cbt_exams?.duration_minutes ?? 30}
          formId="cbt-attempt-form"
        />
      </RevealItem>

      <form
        id="cbt-attempt-form"
        action={submitAttempt}
        className="space-y-6"
      >
        <input type="hidden" name="attemptId" value={attempt.id} />

        {(questions ?? []).map((q) => {
          const existing = answerMap.get(q.id);
          return (
            <RevealItem key={q.id}>
              <GlassCard>
                <CardContent className="space-y-3">
                  <input
                    type="hidden"
                    name={`type_${q.id}`}
                    value={q.question_type}
                  />
                  <p className="font-medium text-foreground">
                    {q.order_index}. {q.question_text}{" "}
                    <span className="text-sm text-muted-foreground">
                      ({q.marks} mark{Number(q.marks) === 1 ? "" : "s"})
                    </span>
                  </p>

                  {q.question_type === "objective" ? (
                    <div className="space-y-2">
                      {(
                        q.options as { key: string; text: string }[] | null
                      )?.map((opt) => (
                        <label
                          key={opt.key}
                          className="flex items-center gap-2 text-sm text-foreground"
                        >
                          <input
                            type="radio"
                            name={`answer_${q.id}`}
                            value={opt.key}
                            defaultChecked={
                              existing?.selected_option_key === opt.key
                            }
                            className="border-border"
                          />
                          {opt.key}. {opt.text}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <Textarea
                      name={`answer_${q.id}`}
                      rows={4}
                      defaultValue={existing?.theory_answer_text ?? ""}
                    />
                  )}
                </CardContent>
              </GlassCard>
            </RevealItem>
          );
        })}

        <RevealItem>
          <Button type="submit" size="lg">
            Submit exam
          </Button>
        </RevealItem>
      </form>
    </RevealGroup>
  );
}
