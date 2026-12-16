import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createTimetableEntry } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
            <CardTitle>Timetable</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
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
          </CardContent>
        </GlassCard>
      </RevealItem>

      {activeDivisionId && !canCreate && (
        <RevealItem>
          <p className="text-sm text-muted-foreground">
            Assign a teacher to a class and subject first (Staff Assignments)
            before building the timetable.
          </p>
        </RevealItem>
      )}

      {canCreate && (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Add a timetable slot</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createTimetableEntry} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="staff_assignment_id">
                    Teacher — Class — Subject
                  </Label>
                  <select
                    id="staff_assignment_id"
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

                <div className="space-y-1.5">
                  <Label htmlFor="day_of_week">Day</Label>
                  <select
                    id="day_of_week"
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
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="start_time">Start time</Label>
                    <Input
                      id="start_time"
                      type="time"
                      name="start_time"
                      required
                    />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="end_time">End time</Label>
                    <Input id="end_time" type="time" name="end_time" required />
                  </div>
                </div>

                <Button type="submit">Add slot</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
