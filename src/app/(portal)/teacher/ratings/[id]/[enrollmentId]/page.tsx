import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { TRAITS, traitFieldName } from "../../traits";
import { saveRatings } from "./actions";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

const RATING_OPTIONS = ["excellent", "good", "fair", "poor"] as const;

export default async function StudentRatingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; enrollmentId: string }>;
  searchParams: Promise<{ term?: string; error?: string }>;
}) {
  const { id, enrollmentId } = await params;
  const { term: termId, error } = await searchParams;

  const user = await getCurrentUser();
  if (!user) return null;

  if (!termId) {
    return (
      <p className="p-8 text-sm text-muted-foreground">
        No term selected.{" "}
        <a href={`/teacher/ratings/${id}`} className="text-brand-primary hover:underline">
          Pick one
        </a>
        .
      </p>
    );
  }

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("staff_assignments")
    .select("id, school_id, division_id, class_id")
    .eq("id", id)
    .eq("profile_id", user.id)
    .single();

  if (!assignment) {
    return (
      <p className="p-8 text-sm text-muted-foreground">
        Assignment not found, or it isn&apos;t yours.
      </p>
    );
  }

  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select("id, profiles(full_name)")
    .eq("id", enrollmentId)
    .eq("class_id", assignment.class_id)
    .single();

  if (!enrollment) {
    return (
      <p className="p-8 text-sm text-muted-foreground">
        Student not found in this class.
      </p>
    );
  }

  const { data: existingRatings } = await supabase
    .from("affective_psychomotor_ratings")
    .select("trait_category, trait_name, rating")
    .eq("student_class_enrollment_id", enrollmentId)
    .eq("term_id", termId);

  const ratingByTrait = new Map(
    (existingRatings ?? []).map((r) => [
      `${r.trait_category}__${r.trait_name}`,
      r.rating,
    ]),
  );

  return (
    <RevealGroup className="space-y-6 p-8">
      <RevealItem>
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Rate {enrollment.profiles?.full_name}
        </h2>
      </RevealItem>

      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <GlassCard>
          <CardContent>
            <form action={saveRatings} className="space-y-4">
              <input type="hidden" name="school_id" value={assignment.school_id} />
              <input type="hidden" name="division_id" value={assignment.division_id} />
              <input
                type="hidden"
                name="student_class_enrollment_id"
                value={enrollmentId}
              />
              <input type="hidden" name="term_id" value={termId} />
              <input type="hidden" name="staff_assignment_id" value={id} />

              {(["affective", "psychomotor"] as const).map((category) => (
                <div key={category}>
                  <h3 className="text-sm font-medium capitalize text-muted-foreground">
                    {category}
                  </h3>
                  <div className="mt-2 space-y-2">
                    {TRAITS.filter((t) => t.category === category).map((t) => (
                      <div
                        key={t.name}
                        className="flex items-center justify-between gap-4"
                      >
                        <label className="text-sm text-foreground">{t.name}</label>
                        <select
                          name={traitFieldName(t.category, t.name)}
                          defaultValue={
                            ratingByTrait.get(`${t.category}__${t.name}`) ?? ""
                          }
                          className="rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground outline-none focus:border-brand-primary"
                        >
                          <option value="">— not rated —</option>
                          {RATING_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt[0].toUpperCase() + opt.slice(1)}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <Button type="submit">Save ratings</Button>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>

      <RevealItem>
        <a
          href={`/teacher/ratings/${id}?term=${termId}`}
          className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
        >
          ← Back to roster
        </a>
      </RevealItem>
    </RevealGroup>
  );
}
