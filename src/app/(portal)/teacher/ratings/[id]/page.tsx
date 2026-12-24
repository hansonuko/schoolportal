import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { ListRow } from "@/components/portal/list-row";
import { RowActions } from "@/components/portal/row-actions";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export default async function RatingsRosterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ term?: string }>;
}) {
  const { id } = await params;
  const { term: requestedTermId } = await searchParams;

  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("staff_assignments")
    .select(
      "id, class_id, academic_session_id, classes(name, divisions(division_type))",
    )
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

  if (assignment.classes?.divisions?.division_type !== "nursery_primary") {
    return (
      <p className="p-8 text-sm text-muted-foreground">
        Affective/psychomotor ratings only apply to Nursery &amp; Primary
        classes.
      </p>
    );
  }

  const { data: terms } = await supabase
    .from("terms")
    .select("id, term_name, is_current")
    .eq("academic_session_id", assignment.academic_session_id)
    .order("term_name");

  const activeTermId =
    requestedTermId ?? terms?.find((t) => t.is_current)?.id ?? terms?.[0]?.id;

  const { data: roster } = await supabase
    .from("student_class_enrollments")
    .select("id, profiles(full_name)")
    .eq("class_id", assignment.class_id)
    .eq("academic_session_id", assignment.academic_session_id);

  return (
    <RevealGroup className="space-y-6 p-8">
      <RevealItem>
        <h2 className="font-display text-lg tracking-tight text-foreground">
          {assignment.classes?.name} — affective/psychomotor ratings
        </h2>
        {terms?.length ? (
          <nav className="mt-2 flex flex-wrap gap-3 text-sm">
            {terms.map((t) => (
              <a
                key={t.id}
                href={`/teacher/ratings/${id}?term=${t.id}`}
                className={
                  t.id === activeTermId
                    ? "font-medium text-brand-primary"
                    : "text-muted-foreground hover:text-brand-primary"
                }
              >
                {t.term_name}
                {t.is_current ? " (current)" : ""}
              </a>
            ))}
          </nav>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            No terms set up for this academic session yet.
          </p>
        )}
      </RevealItem>

      <RevealItem>
        <GlassCard>
          <CardContent>
            <ul className="divide-y divide-border">
              {roster?.length ? (
                roster.map((r) => (
                  <ListRow key={r.id} className="text-foreground">
                    <span>{r.profiles?.full_name}</span>
                    {activeTermId && (
                      <RowActions
                        actions={[
                          {
                            href: `/teacher/ratings/${id}/${r.id}?term=${activeTermId}`,
                            label: "Rate",
                          },
                        ]}
                      />
                    )}
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No students enrolled in this class for this academic session
                  yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>

      <RevealItem>
        <a
          href="/teacher"
          className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
        >
          ← Back to my classes
        </a>
      </RevealItem>
    </RevealGroup>
  );
}
