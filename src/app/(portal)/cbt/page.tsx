import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { startAttempt } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { ListRow } from "@/components/portal/list-row";
import { RowActions } from "@/components/portal/row-actions";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

export default async function CbtHomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { error } = await searchParams;

  const supabase = await createClient();

  // Explicit self-filter (same convention as /fees, /report-card) rather
  // than relying only on RLS breadth — this keeps the page correctly
  // "mine" even for a non-student account that happens to visit it
  // (staff have no enrollments of their own, so both queries below come
  // back empty for them).
  const { data: enrollments } = await supabase
    .from("student_class_enrollments")
    .select("id, class_id, academic_session_id")
    .eq("profile_id", user.id);

  const enrollmentPairs = new Set(
    (enrollments ?? []).map((e) => `${e.class_id}:${e.academic_session_id}`),
  );
  const enrollmentIds = (enrollments ?? []).map((e) => e.id);

  const { data: exams } = enrollmentIds.length
    ? await supabase
        .from("cbt_exams")
        .select(
          "id, title, duration_minutes, objective_count, theory_count, class_id, classes(name), subjects(name), terms(academic_session_id)",
        )
        .eq("is_published", true)
    : { data: null };

  const { data: attempts } = enrollmentIds.length
    ? await supabase
        .from("cbt_attempts")
        .select(
          "id, exam_id, status, objective_score, total_score, total_marks_possible, started_at, cbt_exams(title)",
        )
        .in("student_class_enrollment_id", enrollmentIds)
        .order("started_at", { ascending: false })
    : { data: null };

  const attemptedExamIds = new Set((attempts ?? []).map((a) => a.exam_id));

  const available = (exams ?? []).filter(
    (e) =>
      enrollmentPairs.has(`${e.class_id}:${e.terms?.academic_session_id}`) &&
      !attemptedExamIds.has(e.id),
  );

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
            <CardTitle>Available CBT exams</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {available.length ? (
                available.map((e) => (
                  <ListRow key={e.id} className="text-foreground">
                    <span>
                      {e.title}{" "}
                      <span className="text-muted-foreground">
                        ({e.classes?.name} — {e.subjects?.name},{" "}
                        {e.duration_minutes} min)
                      </span>
                    </span>
                    <form action={startAttempt} className="contents">
                      <input type="hidden" name="examId" value={e.id} />
                      <Button type="submit" size="sm" className="shrink-0">
                        Start
                      </Button>
                    </form>
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No exams available right now.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Your attempts</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {attempts?.length ? (
                attempts.map((a) => (
                  <ListRow key={a.id} className="text-foreground">
                    <span>
                      {a.cbt_exams?.title}{" "}
                      <span className="text-muted-foreground">
                        ({a.status}
                        {a.status === "graded"
                          ? ` — ${a.total_score}/${a.total_marks_possible}`
                          : ""}
                        )
                      </span>
                    </span>
                    <RowActions
                      actions={[
                        {
                          href: `/cbt/attempts/${a.id}`,
                          label: a.status === "in_progress" ? "Continue" : "View",
                        },
                      ]}
                    />
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No attempts yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
