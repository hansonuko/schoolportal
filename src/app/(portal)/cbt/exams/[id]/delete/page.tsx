import { createClient } from "@/lib/supabase/server";
import { deleteExam } from "../../actions";

export default async function DeleteCbtExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: exam } = await supabase
    .from("cbt_exams")
    .select("id, title")
    .eq("id", id)
    .single();

  if (!exam) {
    return <p className="text-sm text-muted-foreground">Exam not found.</p>;
  }

  const { count: attempts } = await supabase
    .from("cbt_attempts")
    .select("*", { count: "exact", head: true })
    .eq("exam_id", id);

  const impact = [
    { label: "student attempts (including scores)", count: attempts ?? 0 },
  ].filter((item) => item.count > 0);

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-4 rounded-xl border border-destructive/50 bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Delete &quot;{exam.title}&quot;?
        </h2>

        {impact.length > 0 ? (
          <div className="text-sm text-foreground">
            <p>This will also permanently remove:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
              {impact.map((item) => (
                <li key={item.label}>
                  {item.count} {item.label}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No student has attempted this exam yet.
          </p>
        )}

        <form action={deleteExam} className="flex gap-3">
          <input type="hidden" name="id" value={exam.id} />
          <a
            href="/cbt/exams"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
          <button
            type="submit"
            className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-50"
          >
            Delete anyway
          </button>
        </form>
      </div>
    </div>
  );
}
