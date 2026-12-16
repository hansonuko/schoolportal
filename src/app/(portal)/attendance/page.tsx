import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import {
  GlassCard,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export default async function MyAttendancePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: enrollments } = await supabase
    .from("student_class_enrollments")
    .select("id, classes(name), academic_sessions(name, is_current)")
    .eq("profile_id", user.id);

  const enrollmentIds = (enrollments ?? []).map((e) => e.id);

  const { data: records } = enrollmentIds.length
    ? await supabase
        .from("attendance_records")
        .select("student_class_enrollment_id, status")
        .in("student_class_enrollment_id", enrollmentIds)
    : { data: [] };

  const tallyByEnrollment = new Map<string, Record<string, number>>();
  for (const r of records ?? []) {
    const tally = tallyByEnrollment.get(r.student_class_enrollment_id) ?? {};
    tally[r.status] = (tally[r.status] ?? 0) + 1;
    tallyByEnrollment.set(r.student_class_enrollment_id, tally);
  }

  const sorted = (enrollments ?? []).slice().sort((a, b) =>
    (b.academic_sessions?.is_current ? 1 : 0) -
    (a.academic_sessions?.is_current ? 1 : 0),
  );

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealGroup className="space-y-6">
        <RevealItem>
          <h1 className="font-display text-3xl tracking-tight text-foreground">
            My Attendance
          </h1>
        </RevealItem>

        <RevealItem>
          <GlassCard>
            <CardContent>
              <ul className="divide-y divide-border">
                {sorted.length ? (
                  sorted.map((e) => {
                    const tally = tallyByEnrollment.get(e.id) ?? {};
                    const total = Object.values(tally).reduce(
                      (a, b) => a + b,
                      0,
                    );
                    return (
                      <li
                        key={e.id}
                        className="flex items-center justify-between py-2 text-sm text-foreground"
                      >
                        <span>
                          {e.classes?.name}{" "}
                          <span className="text-muted-foreground">
                            ({e.academic_sessions?.name}
                            {e.academic_sessions?.is_current
                              ? ", current"
                              : ""}
                            )
                          </span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="text-muted-foreground">
                            {total
                              ? `Present ${tally.present ?? 0} · Absent ${
                                  tally.absent ?? 0
                                } · Late ${tally.late ?? 0} · Excused ${
                                  tally.excused ?? 0
                                }`
                              : "No records yet"}
                          </span>
                          <a
                            href={`/attendance/${e.id}`}
                            className="text-brand-primary hover:underline"
                          >
                            View
                          </a>
                        </span>
                      </li>
                    );
                  })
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
