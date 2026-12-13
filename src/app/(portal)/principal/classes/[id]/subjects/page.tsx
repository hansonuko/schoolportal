import { createClient } from "@/lib/supabase/server";
import { addClassSubject, removeClassSubject } from "./actions";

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
    return <p className="text-sm text-muted-foreground">Class not found.</p>;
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
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Subjects offered by {klass.name}
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {linked?.length ? (
            linked.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <span className="text-foreground">
                  {l.subjects?.name}
                  {l.subjects?.code ? ` (${l.subjects.code})` : ""}
                </span>
                <form action={removeClassSubject}>
                  <input type="hidden" name="id" value={l.id} />
                  <input type="hidden" name="classId" value={id} />
                  <button
                    type="submit"
                    className="text-destructive hover:underline"
                  >
                    Remove
                  </button>
                </form>
              </li>
            ))
          ) : (
            <li className="py-2 text-sm text-muted-foreground">
              No subjects linked yet.
            </li>
          )}
        </ul>
      </div>

      {available.length > 0 && (
        <form
          action={addClassSubject}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Add a subject
          </h2>
          <input type="hidden" name="schoolId" value={klass.school_id} />
          <input type="hidden" name="divisionId" value={klass.division_id} />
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
          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Add
          </button>
        </form>
      )}

      <a
        href="/principal/classes"
        className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
      >
        ← Back to classes
      </a>
    </div>
  );
}
