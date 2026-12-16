import { createClient } from "@/lib/supabase/server";
import { deleteStaffAssignment } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

export default async function DeleteStaffAssignmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("staff_assignments")
    .select("id, profiles(full_name), classes(name), subjects(name)")
    .eq("id", id)
    .single();

  if (!assignment) {
    return (
      <p className="p-8 text-sm text-muted-foreground">
        Staff assignment not found.
      </p>
    );
  }

  const { count: timetableCount } = await supabase
    .from("timetables")
    .select("*", { count: "exact", head: true })
    .eq("staff_assignment_id", id);

  const impact = [
    { label: "timetable slots", count: timetableCount ?? 0 },
  ].filter((item) => item.count > 0);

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
              Delete assignment: {assignment.profiles?.full_name} —{" "}
              {assignment.classes?.name} / {assignment.subjects?.name}?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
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
                Nothing else depends on this assignment.
              </p>
            )}

            <form action={deleteStaffAssignment} className="flex gap-3">
              <input type="hidden" name="id" value={assignment.id} />
              <Button type="button" variant="outline" asChild>
                <a href="/principal/staff-assignments">Cancel</a>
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
