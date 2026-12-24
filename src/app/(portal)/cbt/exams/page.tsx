import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createExam, togglePublishExam } from "./actions";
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

export default async function CbtExamsPage({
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

  const [{ data: exams }, { data: classes }, { data: subjects }, { data: terms }] =
    activeDivisionId
      ? await Promise.all([
          supabase
            .from("cbt_exams")
            .select(
              "id, title, duration_minutes, objective_count, theory_count, is_published, classes(name), subjects(name), terms(term_name, academic_sessions(name))",
            )
            .eq("division_id", activeDivisionId)
            .order("created_at", { ascending: false }),
          supabase
            .from("classes")
            .select("id, name")
            .eq("division_id", activeDivisionId)
            .order("name"),
          supabase
            .from("subjects")
            .select("id, name")
            .eq("division_id", activeDivisionId)
            .order("name"),
          supabase
            .from("terms")
            .select("id, term_name, academic_sessions!inner(name, school_id)")
            .eq("academic_sessions.school_id", user.schoolId),
        ])
      : [{ data: null }, { data: null }, { data: null }, { data: null }];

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
            <CardTitle>CBT exams</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {exams?.length ? (
                exams.map((e) => (
                  <ListRow key={e.id} className="items-start sm:items-center">
                    <span className="text-foreground">
                      {e.title}{" "}
                      <span className="text-muted-foreground">
                        ({e.classes?.name} — {e.subjects?.name},{" "}
                        {e.terms?.academic_sessions?.name} {e.terms?.term_name},{" "}
                        {e.duration_minutes} min, {e.objective_count} objective +{" "}
                        {e.theory_count} theory)
                      </span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={
                          "rounded-md px-2 py-1 text-sm font-medium " +
                          (e.is_published
                            ? "text-brand-primary"
                            : "text-muted-foreground")
                        }
                      >
                        {e.is_published ? "Published" : "Draft"}
                      </span>
                      <form action={togglePublishExam} className="contents">
                        <input type="hidden" name="id" value={e.id} />
                        <input
                          type="hidden"
                          name="divisionId"
                          value={activeDivisionId}
                        />
                        <input
                          type="hidden"
                          name="is_published"
                          value={String(e.is_published)}
                        />
                        <button type="submit" className={rowActionClassName()}>
                          {e.is_published ? "Unpublish" : "Publish"}
                        </button>
                      </form>
                      <a
                        href={`/cbt/exams/${e.id}/delete`}
                        className={rowActionClassName("destructive")}
                      >
                        Delete
                      </a>
                    </div>
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No exams created yet.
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
              <CardTitle>Create an exam</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createExam} className="space-y-4">
                <input type="hidden" name="schoolId" value={user.schoolId} />
                <input
                  type="hidden"
                  name="divisionId"
                  value={activeDivisionId}
                />

                <div className="space-y-1.5">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    name="title"
                    required
                    placeholder="JSS1 Mathematics Mock"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="class_id">Class</Label>
                  <select
                    id="class_id"
                    name="class_id"
                    required
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    {(classes ?? []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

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
                  <Label htmlFor="term_id">Term</Label>
                  <select
                    id="term_id"
                    name="term_id"
                    required
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    {(terms ?? []).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.academic_sessions?.name} — {t.term_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="duration_minutes">Duration (min)</Label>
                    <Input
                      id="duration_minutes"
                      type="number"
                      name="duration_minutes"
                      defaultValue={30}
                      min={1}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="objective_count">Objective count</Label>
                    <Input
                      id="objective_count"
                      type="number"
                      name="objective_count"
                      defaultValue={0}
                      min={0}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="theory_count">Theory count</Label>
                    <Input
                      id="theory_count"
                      type="number"
                      name="theory_count"
                      defaultValue={0}
                      min={0}
                    />
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Make sure the question bank for this subject/division has at
                  least this many objective and theory questions — a student
                  starting the exam draws at most what exists, so an
                  under-stocked bank silently produces a shorter paper rather
                  than an error.
                </p>

                <Button type="submit">Create exam (draft)</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
