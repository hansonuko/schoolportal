import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export default async function MyReportCardsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: enrollments } = await supabase
    .from("student_class_enrollments")
    .select("id, classes(name), academic_sessions(name, is_current)")
    .eq("profile_id", user.id);

  const sorted = (enrollments ?? []).slice().sort((a, b) =>
    (b.academic_sessions?.is_current ? 1 : 0) -
    (a.academic_sessions?.is_current ? 1 : 0),
  );

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealGroup className="space-y-6">
        <RevealItem>
          <h1 className="font-display text-3xl tracking-tight text-foreground">
            My Report Cards
          </h1>
        </RevealItem>

        <RevealItem>
          <GlassCard>
            <CardContent>
              <ul className="divide-y divide-border">
                {sorted.length ? (
                  sorted.map((e) => (
                    <li
                      key={e.id}
                      className="flex items-center justify-between py-2 text-sm text-foreground"
                    >
                      <span>
                        {e.classes?.name}{" "}
                        <span className="text-muted-foreground">
                          ({e.academic_sessions?.name}
                          {e.academic_sessions?.is_current ? ", current" : ""})
                        </span>
                      </span>
                      <a
                        href={`/report-card/${e.id}`}
                        className="text-brand-primary hover:underline"
                      >
                        View
                      </a>
                    </li>
                  ))
                ) : (
                  <li className="py-2 text-sm text-muted-foreground">
                    No class enrollments yet.
                  </li>
                )}
              </ul>
            </CardContent>
          </GlassCard>
        </RevealItem>
      </RevealGroup>
    </main>
  );
}
