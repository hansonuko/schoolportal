import { createClient } from "@/lib/supabase/server";
import { deleteTimetableEntry } from "../../actions";

export default async function DeleteTimetableEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: entry } = await supabase
    .from("timetables")
    .select(
      "id, day_of_week, start_time, end_time, classes(name), subjects(name)",
    )
    .eq("id", id)
    .single();

  if (!entry) {
    return (
      <p className="text-sm text-muted-foreground">
        Timetable entry not found.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-4 rounded-xl border border-destructive/50 bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Delete this slot ({entry.start_time}–{entry.end_time} —{" "}
          {entry.classes?.name} / {entry.subjects?.name})?
        </h2>

        <p className="text-sm text-muted-foreground">
          Nothing else depends on a timetable slot.
        </p>

        <form action={deleteTimetableEntry} className="flex gap-3">
          <input type="hidden" name="id" value={entry.id} />
          <a
            href="/principal/timetable"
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
