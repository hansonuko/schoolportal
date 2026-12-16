import { createClient } from "@/lib/supabase/server";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

// Lists attempts with status='submitted' (objective auto-scored, theory
// still pending) visible to the signed-in staff member — RLS
// (is_staff_in_division, see the schema migration) already scopes this to
// their own division(s) or everything for super_admin, so no extra
// division filter is needed here.
export default async function CbtGradingPage() {
  const supabase = await createClient();
  const { data: attempts } = await supabase
    .from("cbt_attempts")
    .select(
      "id, student_class_enrollment_id, cbt_exams(title), student_class_enrollments(profiles(full_name))",
    )
    .eq("status", "submitted")
    .order("submitted_at", { ascending: true });

  return (
    <RevealGroup className="p-8">
      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>CBT attempts awaiting theory grading</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {attempts?.length ? (
                attempts.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between py-2 text-sm text-foreground"
                  >
                    <span>
                      {a.cbt_exams?.title}{" "}
                      <span className="text-muted-foreground">
                        (
                        {a.student_class_enrollments?.profiles?.full_name ??
                          "Student"}
                        )
                      </span>
                    </span>
                    <a
                      href={`/cbt/grading/${a.id}`}
                      className="text-brand-primary hover:underline"
                    >
                      Grade
                    </a>
                  </li>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  Nothing awaiting theory grading.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
