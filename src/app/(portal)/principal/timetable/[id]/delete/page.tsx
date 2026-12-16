import { createClient } from "@/lib/supabase/server";
import { deleteTimetableEntry } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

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
      <p className="p-8 text-sm text-muted-foreground">
        Timetable entry not found.
      </p>
    );
  }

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
            <CardTitle className="text-destructive">
              Delete this slot ({entry.start_time}–{entry.end_time} —{" "}
              {entry.classes?.name} / {entry.subjects?.name})?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Nothing else depends on a timetable slot.
            </p>

            <form action={deleteTimetableEntry} className="flex gap-3">
              <input type="hidden" name="id" value={entry.id} />
              <Button type="button" variant="outline" asChild>
                <a href="/principal/timetable">Cancel</a>
              </Button>
              <Button type="submit" variant="destructive">
                Delete anyway
              </Button>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
