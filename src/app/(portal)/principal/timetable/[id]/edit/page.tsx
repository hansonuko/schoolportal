import { createClient } from "@/lib/supabase/server";
import { updateTimetableEntry } from "../../actions";

const DAYS = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
];

export default async function EditTimetableEntryPage({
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
    .select("id, division_id, staff_assignment_id, day_of_week, start_time, end_time")
    .eq("id", id)
    .single();

  if (!entry) {
    return (
      <p className="text-sm text-muted-foreground">
        Timetable entry not found.
      </p>
    );
  }

  const { data: staffAssignments } = await supabase
    .from("staff_assignments")
    .select("id, profiles(full_name), classes(name), subjects(name)")
    .eq("division_id", entry.division_id);

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <form
        action={updateTimetableEntry}
        className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
      >
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Edit timetable slot
        </h2>
        <input type="hidden" name="id" value={entry.id} />

        <div>
          <label className="block text-sm text-muted-foreground">
            Teacher — Class — Subject
          </label>
          <select
            name="staff_assignment_id"
            required
            defaultValue={entry.staff_assignment_id}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          >
            {(staffAssignments ?? []).map((a) => (
              <option key={a.id} value={a.id}>
                {a.profiles?.full_name} — {a.classes?.name} /{" "}
                {a.subjects?.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-muted-foreground">Day</label>
          <select
            name="day_of_week"
            required
            defaultValue={entry.day_of_week}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          >
            {DAYS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm text-muted-foreground">
              Start time
            </label>
            <input
              type="time"
              name="start_time"
              required
              defaultValue={entry.start_time.slice(0, 5)}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm text-muted-foreground">
              End time
            </label>
            <input
              type="time"
              name="end_time"
              required
              defaultValue={entry.end_time.slice(0, 5)}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Save
          </button>
          <a
            href="/principal/timetable"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
        </div>
      </form>
    </div>
  );
}
