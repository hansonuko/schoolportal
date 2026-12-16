import { createClient } from "@/lib/supabase/server";
import { updateTimetableEntry } from "../../actions";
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
      <p className="p-8 text-sm text-muted-foreground">
        Timetable entry not found.
      </p>
    );
  }

  const { data: staffAssignments } = await supabase
    .from("staff_assignments")
    .select("id, profiles(full_name), classes(name), subjects(name)")
    .eq("division_id", entry.division_id);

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
            <CardTitle>Edit timetable slot</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={updateTimetableEntry} className="space-y-4">
              <input type="hidden" name="id" value={entry.id} />

              <div className="space-y-1.5">
                <Label htmlFor="staff_assignment_id">
                  Teacher — Class — Subject
                </Label>
                <select
                  id="staff_assignment_id"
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

              <div className="space-y-1.5">
                <Label htmlFor="day_of_week">Day</Label>
                <select
                  id="day_of_week"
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
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="start_time">Start time</Label>
                  <Input
                    id="start_time"
                    type="time"
                    name="start_time"
                    required
                    defaultValue={entry.start_time.slice(0, 5)}
                  />
                </div>
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="end_time">End time</Label>
                  <Input
                    id="end_time"
                    type="time"
                    name="end_time"
                    required
                    defaultValue={entry.end_time.slice(0, 5)}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" asChild>
                  <a href="/principal/timetable">Cancel</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
