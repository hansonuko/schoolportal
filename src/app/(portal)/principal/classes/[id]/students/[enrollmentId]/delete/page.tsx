import { createClient } from "@/lib/supabase/server";
import { deleteEnrollment } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

export default async function DeleteEnrollmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; enrollmentId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id, enrollmentId } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select("id, profiles(full_name), academic_sessions(name)")
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return (
      <p className="p-8 text-sm text-muted-foreground">Enrollment not found.</p>
    );
  }

  const [scores, ratings] = await Promise.all([
    supabase
      .from("assessment_scores")
      .select("*", { count: "exact", head: true })
      .eq("student_class_enrollment_id", enrollmentId),
    supabase
      .from("affective_psychomotor_ratings")
      .select("*", { count: "exact", head: true })
      .eq("student_class_enrollment_id", enrollmentId),
  ]);

  const impact = [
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
              Remove {enrollment.profiles?.full_name} from{" "}
              {enrollment.academic_sessions?.name}?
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
                No grades or ratings have been recorded for this enrollment
                yet.
              </p>
            )}

            <p className="text-sm text-muted-foreground">
              If this enrollment was used in a Primary6→JSS1 promotion, the
              removal will be blocked instead of breaking that audit record.
            </p>

            <form action={deleteEnrollment} className="flex gap-3">
              <input type="hidden" name="enrollmentId" value={enrollment.id} />
              <input type="hidden" name="classId" value={id} />
              <Button type="button" variant="outline" asChild>
                <a href={`/principal/classes/${id}/students`}>Cancel</a>
              </Button>
              <Button type="submit" variant="destructive">
                Remove anyway
              </Button>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
