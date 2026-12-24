import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createQuestion, deleteQuestion } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { ListRow } from "@/components/portal/list-row";
import { rowActionClassName } from "@/components/portal/row-actions";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default async function CbtQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { division: requestedDivisionId, error } = await searchParams;

  const supabase = await createClient();
  const { data: divisions } = await supabase
    .from("divisions")
    .select("id, name, division_type");

  const activeDivisionId = resolveActiveDivisionId(
    user,
    divisions ?? [],
    requestedDivisionId,
  );

  const [{ data: subjects }, { data: questions }] = activeDivisionId
    ? await Promise.all([
        supabase
          .from("subjects")
          .select("id, name")
          .eq("division_id", activeDivisionId)
          .order("name"),
        supabase
          .from("cbt_questions")
          .select("id, question_type, question_text, marks, subjects(name)")
          .eq("division_id", activeDivisionId)
          .order("created_at", { ascending: false }),
      ])
    : [{ data: null }, { data: null }];

  return (
    <RevealGroup className="space-y-6 p-8">
      {user.isSuperAdmin && (
        <RevealItem>
          <GlassCard className="flex-row items-center gap-3 px-6 py-4">
            <span className="text-sm text-muted-foreground">Division:</span>
            <DivisionSwitcher
              divisions={divisions ?? []}
              activeDivisionId={activeDivisionId}
            />
          </GlassCard>
        </RevealItem>
      )}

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
            <CardTitle>CBT question bank</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {questions?.length ? (
                questions.map((q) => (
                  <ListRow key={q.id} className="items-start sm:items-center">
                    <span className="text-foreground">
                      {q.question_text}{" "}
                      <span className="text-muted-foreground">
                        ({q.subjects?.name}, {q.question_type}, {q.marks} mark
                        {Number(q.marks) === 1 ? "" : "s"})
                      </span>
                    </span>
                    <form action={deleteQuestion} className="contents">
                      <input type="hidden" name="id" value={q.id} />
                      <input
                        type="hidden"
                        name="divisionId"
                        value={activeDivisionId}
                      />
                      <button
                        type="submit"
                        className={rowActionClassName("destructive")}
                      >
                        Delete
                      </button>
                    </form>
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No questions in the bank yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {activeDivisionId && (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Add a question</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createQuestion} className="space-y-4">
                <input type="hidden" name="schoolId" value={user.schoolId} />
                <input
                  type="hidden"
                  name="divisionId"
                  value={activeDivisionId}
                />

                <div className="space-y-1.5">
                  <Label htmlFor="subject_id">Subject</Label>
                  <select
                    id="subject_id"
                    name="subject_id"
                    required
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    {(subjects ?? []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="question_type">Type</Label>
                  <select
                    id="question_type"
                    name="question_type"
                    required
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    <option value="objective">Objective (multiple choice)</option>
                    <option value="theory">Theory</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="question_text">Question text</Label>
                  <Textarea
                    id="question_text"
                    name="question_text"
                    required
                    rows={3}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="marks">Marks</Label>
                  <Input
                    id="marks"
                    type="number"
                    name="marks"
                    defaultValue={1}
                    min={1}
                    step="0.5"
                    required
                    className="w-32"
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  Options A-D below are only used for objective questions —
                  leave them blank for a theory question.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {(["a", "b", "c", "d"] as const).map((letter) => (
                    <div key={letter} className="space-y-1.5">
                      <Label htmlFor={`option_${letter}`}>
                        Option {letter.toUpperCase()}
                      </Label>
                      <Input id={`option_${letter}`} name={`option_${letter}`} />
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="correct_option_key">
                    Correct option (objective only)
                  </Label>
                  <select
                    id="correct_option_key"
                    name="correct_option_key"
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>

                <Button type="submit">Add question</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
