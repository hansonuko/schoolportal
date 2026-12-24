import { createClient } from "@/lib/supabase/server";
import { addClassSubject, removeClassSubject } from "./actions";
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

export default async function ClassSubjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: klass } = await supabase
    .from("classes")
    .select("id, name, school_id, division_id")
    .eq("id", id)
    .single();

  if (!klass) {
    return <p className="p-8 text-sm text-muted-foreground">Class not found.</p>;
  }

  const [{ data: linked }, { data: allSubjects }] = await Promise.all([
    supabase
      .from("class_subjects")
      .select("id, subjects(id, name, code)")
      .eq("class_id", id),
    supabase
      .from("subjects")
      .select("id, name, code")
      .eq("division_id", klass.division_id)
      .order("name"),
  ]);

  const linkedSubjectIds = new Set(
    (linked ?? []).map((l) => l.subjects?.id).filter(Boolean),
  );
  const available = (allSubjects ?? []).filter(
    (s) => !linkedSubjectIds.has(s.id),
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
            <CardTitle>Subjects offered by {klass.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {linked?.length ? (
                linked.map((l) => (
                  <ListRow key={l.id}>
                    <span className="text-foreground">
                      {l.subjects?.name}
                      {l.subjects?.code ? ` (${l.subjects.code})` : ""}
                    </span>
                    <form action={removeClassSubject} className="contents">
                      <input type="hidden" name="id" value={l.id} />
                      <input type="hidden" name="classId" value={id} />
                      <button
                        type="submit"
                        className={rowActionClassName("destructive")}
                      >
                        Remove
                      </button>
                    </form>
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No subjects linked yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {available.length > 0 && (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Add a subject</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={addClassSubject} className="space-y-4">
                <input type="hidden" name="schoolId" value={klass.school_id} />
                <input
                  type="hidden"
                  name="divisionId"
                  value={klass.division_id}
                />
                <input type="hidden" name="classId" value={id} />
                <select
                  name="subject_id"
                  required
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                >
                  {available.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.code ? ` (${s.code})` : ""}
                    </option>
                  ))}
                </select>
                <Button type="submit">Add</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}

      <RevealItem>
        <a
          href="/principal/classes"
          className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
        >
          ← Back to classes
        </a>
      </RevealItem>
    </RevealGroup>
  );
}
