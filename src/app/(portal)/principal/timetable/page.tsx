import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createTimetableEntry } from "./actions";

const DAYS = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
];

function dayLabel(value: number) {
  return DAYS.find((d) => d.value === value)?.label ?? `Day ${value}`;
}

export default async function TimetablePage({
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

  const [{ data: entries }, { data: staffAssignments }] = activeDivisionId
    ? await Promise.all([
        supabase
          .from("timetables")
          .select(
            "id, day_of_week, start_time, end_time, classes(name), subjects(name), staff_assignments(profiles(full_name))",
          )
          .eq("division_id", activeDivisionId)
          .order("day_of_week")
          .order("start_time"),
        supabase
          .from("staff_assignments")
          .select("id, profiles(full_name), classes(name), subjects(name)")
          .eq("division_id", activeDivisionId),
      ])
    : [{ data: null }, { data: null }];

  const canCreate = activeDivisionId && staffAssignments?.length;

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
          Timetable
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {entries?.length ? (
            entries.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between py-2 text-sm text-foreground"
              >
                <span>
                  <span className="font-medium">
                    {dayLabel(e.day_of_week)}
                  </span>{" "}
                  {e.start_time}–{e.end_time} — {e.classes?.name} /{" "}
                  {e.subjects?.name}{" "}
                  <span className="text-muted-foreground">
                    ({e.staff_assignments?.profiles?.full_name})
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <a
                    href={`/principal/timetable/${e.id}/edit`}
                    className="text-brand-primary hover:underline"
                  >
                    Edit
                  </a>
                  <a
                    href={`/principal/timetable/${e.id}/delete`}
                    className="text-destructive hover:underline"
                  >
                    Delete
                  </a>
                </span>
              </li>
            ))
          ) : (
            <li className="py-2 text-sm text-muted-foreground">
              No timetable entries yet.
            </li>
          )}
        </ul>
      </div>

      {activeDivisionId && !canCreate && (
        <p className="text-sm text-muted-foreground">
          Assign a teacher to a class and subject first (Staff Assignments)
          before building the timetable.
        </p>
      )}

      {canCreate && (
        <form
          action={createTimetableEntry}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Add a timetable slot
          </h2>

          <div>
            <label className="block text-sm text-muted-foreground">
              Teacher — Class — Subject
            </label>
            <select
              name="staff_assignment_id"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              {staffAssignments!.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.profiles?.full_name} — {a.classes?.name} /{" "}
                  {a.subjects?.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Day
            </label>
            <select
              name="day_of_week"
              required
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
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Add slot
          </button>
        </form>
      )}
    </div>
  );
}
