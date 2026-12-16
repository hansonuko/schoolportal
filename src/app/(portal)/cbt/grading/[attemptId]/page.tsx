import { createClient } from "@/lib/supabase/server";
import { submitTheoryGrades } from "./actions";
import {
  GlassCard,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    return <p className="p-8 text-sm text-muted-foreground">Attempt not found.</p>;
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
    <RevealGroup className="space-y-6 p-8">
      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <h1 className="font-display text-2xl tracking-tight text-foreground">
          Grade: {attempt.cbt_exams?.title} —{" "}
          {attempt.student_class_enrollments?.profiles?.full_name ?? "Student"}
        </h1>
      </RevealItem>

      <form action={submitTheoryGrades} className="space-y-4">
        <input type="hidden" name="attemptId" value={attempt.id} />
        {(theoryQuestions ?? []).map((q) => (
          <RevealItem key={q.id}>
            <GlassCard>
              <CardContent className="space-y-2">
                <p className="font-medium text-foreground">
                  {q.order_index}. {q.question_text}
                </p>
                <p className="text-sm text-muted-foreground">
                  Student answer:{" "}
                  {answerMap.get(q.id)?.theory_answer_text ?? "(not answered)"}
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor={`marks_${q.id}`}>
                    Marks awarded (out of {q.marks})
                  </Label>
                  <Input
                    id={`marks_${q.id}`}
                    type="number"
                    name={`marks_${q.id}`}
                    min={0}
                    max={Number(q.marks)}
                    step="0.5"
                    defaultValue={gradeMap.get(q.id)?.marks_awarded}
                    className="w-32"
                  />
                </div>
              </CardContent>
            </GlassCard>
          </RevealItem>
        ))}

        <RevealItem>
          <Button type="submit">Save grades</Button>
        </RevealItem>
      </form>
    </RevealGroup>
  );
}
