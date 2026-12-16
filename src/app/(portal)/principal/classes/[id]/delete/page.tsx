import { createClient } from "@/lib/supabase/server";
import { deleteClass } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

export default async function DeleteClassPage({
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
    .select("id, name")
    .eq("id", id)
    .single();

  if (!klass) {
    return <p className="p-8 text-sm text-muted-foreground">Class not found.</p>;
  }

  const { data: enrollments } = await supabase
    .from("student_class_enrollments")
    .select("id")
    .eq("class_id", id);
  const enrollmentIds = (enrollments ?? []).map((e) => e.id);

  const [classSubjects, staffAssignments, timetables, scores, ratings] =
    await Promise.all([
      supabase
        .from("class_subjects")
        .select("*", { count: "exact", head: true })
        .eq("class_id", id),
      supabase
        .from("staff_assignments")
        .select("*", { count: "exact", head: true })
        .eq("class_id", id),
      supabase
        .from("timetables")
        .select("*", { count: "exact", head: true })
        .eq("class_id", id),
      enrollmentIds.length
        ? supabase
            .from("assessment_scores")
            .select("*", { count: "exact", head: true })
            .in("student_class_enrollment_id", enrollmentIds)
        : Promise.resolve({ count: 0 }),
      enrollmentIds.length
        ? supabase
            .from("affective_psychomotor_ratings")
            .select("*", { count: "exact", head: true })
            .in("student_class_enrollment_id", enrollmentIds)
        : Promise.resolve({ count: 0 }),
    ]);

  const impact = [
    { label: "class-subject links", count: classSubjects.count ?? 0 },
    { label: "staff assignments", count: staffAssignments.count ?? 0 },
    { label: "timetable slots", count: timetables.count ?? 0 },
    { label: "student enrollments", count: enrollmentIds.length },
    { label: "recorded assessment scores", count: scores.count ?? 0 },
    {
      label: "affective/psychomotor ratings",
      count: ratings.count ?? 0,
    },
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
              Delete &quot;{klass.name}&quot;?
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
                Nothing else depends on this class.
              </p>
            )}

            <form action={deleteClass} className="flex gap-3">
              <input type="hidden" name="id" value={klass.id} />
              <Button type="button" variant="outline" asChild>
                <a href="/principal/classes">Cancel</a>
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
