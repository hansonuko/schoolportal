import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { ListRow } from "@/components/portal/list-row";
import { RowActions } from "@/components/portal/row-actions";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export default async function TeacherHomePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: assignments } = await supabase
    .from("staff_assignments")
    .select(
      "id, classes(name, divisions(division_type)), subjects(name), academic_sessions(name, is_current)",
    )
    .eq("profile_id", user.id);

  const sorted = (assignments ?? []).slice().sort((a, b) =>
    (b.academic_sessions?.is_current ? 1 : 0) -
    (a.academic_sessions?.is_current ? 1 : 0),
  );

  return (
    <RevealGroup className="mx-auto max-w-2xl p-8">
      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Your assignments</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {sorted.length ? (
                sorted.map((a) => {
                  const isPrimary =
                    a.classes?.divisions?.division_type === "nursery_primary";
                  return (
                    <ListRow key={a.id} className="text-foreground">
                      <span>
                        {a.classes?.name} — {a.subjects?.name}{" "}
                        <span className="text-muted-foreground">
                          ({a.academic_sessions?.name}
                          {a.academic_sessions?.is_current ? ", current" : ""})
                        </span>
                      </span>
                      <RowActions
                        actions={[
                          { href: `/teacher/assessments/${a.id}`, label: "Enter scores" },
                          { href: `/teacher/attendance/${a.id}`, label: "Take attendance" },
                          ...(isPrimary
                            ? [{ href: `/teacher/ratings/${a.id}`, label: "Rate affective/psychomotor" }]
                            : []),
                        ]}
                      />
                    </ListRow>
                  );
                })
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No class assignments yet — ask your principal to assign you
                  to a class and subject.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
