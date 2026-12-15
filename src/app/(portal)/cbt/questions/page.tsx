import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createQuestion, deleteQuestion } from "./actions";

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
    <div className="space-y-6">
      {user.isSuperAdmin && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 p-4 shadow-lg backdrop-blur-lg">
          <span className="text-sm text-muted-foreground">Division:</span>
          <DivisionSwitcher
            divisions={divisions ?? []}
            activeDivisionId={activeDivisionId}
          />
        </div>
      )}

      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          CBT question bank
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {questions?.length ? (
            questions.map((q) => (
              <li
                key={q.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <span className="text-foreground">
                  {q.question_text}{" "}
                  <span className="text-muted-foreground">
                    ({q.subjects?.name}, {q.question_type}, {q.marks} mark
                    {Number(q.marks) === 1 ? "" : "s"})
                  </span>
                </span>
                <form action={deleteQuestion}>
                  <input type="hidden" name="id" value={q.id} />
                  <input
                    type="hidden"
                    name="divisionId"
                    value={activeDivisionId}
                  />
                  <button
                    type="submit"
                    className="text-destructive hover:underline"
                  >
                    Delete
                  </button>
                </form>
              </li>
            ))
          ) : (
            <li className="py-2 text-sm text-muted-foreground">
              No questions in the bank yet.
            </li>
          )}
        </ul>
      </div>

      {activeDivisionId && (
        <form
          action={createQuestion}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Add a question
          </h2>
          <input type="hidden" name="schoolId" value={user.schoolId} />
          <input type="hidden" name="divisionId" value={activeDivisionId} />

          <div>
            <label className="block text-sm text-muted-foreground">
              Subject
            </label>
            <select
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

          <div>
            <label className="block text-sm text-muted-foreground">
              Type
            </label>
            <select
              name="question_type"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              <option value="objective">Objective (multiple choice)</option>
              <option value="theory">Theory</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Question text
            </label>
            <textarea
              name="question_text"
              required
              rows={3}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Marks
            </label>
            <input
              type="number"
              name="marks"
              defaultValue={1}
              min={1}
              step="0.5"
              required
              className="mt-1 w-32 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Options A-D below are only used for objective questions — leave
            them blank for a theory question.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {(["a", "b", "c", "d"] as const).map((letter) => (
              <div key={letter}>
                <label className="block text-sm text-muted-foreground">
                  Option {letter.toUpperCase()}
                </label>
                <input
                  name={`option_${letter}`}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Correct option (objective only)
            </label>
            <select
              name="correct_option_key"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>

          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Add question
          </button>
        </form>
      )}
    </div>
  );
}
