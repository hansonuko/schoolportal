import { createClient } from "@/lib/supabase/server";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

const STATUS_ABBREV: Record<string, string> = {
  present: "P",
  absent: "A",
  late: "L",
  excused: "E",
};

export default async function ClassAttendanceRegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ term?: string }>;
}) {
  const { id } = await params;
  const { term: requestedTermId } = await searchParams;

  const supabase = await createClient();
  const { data: klass } = await supabase
    .from("classes")
    .select("id, name, school_id")
    .eq("id", id)
    .single();

  if (!klass) {
    return <p className="p-8 text-sm text-muted-foreground">Class not found.</p>;
  }

  const { data: sessions } = await supabase
    .from("academic_sessions")
    .select("id, is_current")
    .eq("school_id", klass.school_id)
    .order("is_current", { ascending: false });

  const currentSessionId = sessions?.find((s) => s.is_current)?.id ?? sessions?.[0]?.id;

  const { data: terms } = currentSessionId
    ? await supabase
        .from("terms")
        .select("id, term_name, is_current")
        .eq("academic_session_id", currentSessionId)
        .order("term_name")
    : { data: [] };

  const activeTermId =
    requestedTermId ?? terms?.find((t) => t.is_current)?.id ?? terms?.[0]?.id;

  const { data: roster } = currentSessionId
    ? await supabase
        .from("student_class_enrollments")
        .select("id, profiles(full_name)")
        .eq("class_id", id)
        .eq("academic_session_id", currentSessionId)
    : { data: [] };

  const rosterIds = (roster ?? []).map((r) => r.id);

  const { data: records } =
    activeTermId && rosterIds.length
      ? await supabase
          .from("attendance_records")
          .select("student_class_enrollment_id, date, status")
          .eq("term_id", activeTermId)
          .in("student_class_enrollment_id", rosterIds)
      : { data: [] };

  const dates = Array.from(
    new Set((records ?? []).map((r) => r.date)),
  ).sort();

  const statusByEnrollmentAndDate = new Map<string, string>(
    (records ?? []).map((r) => [
      `${r.student_class_enrollment_id}:${r.date}`,
      r.status,
    ]),
  );

  return (
    <RevealGroup className="space-y-6 p-8">
      <RevealItem>
        <h2 className="font-display text-lg tracking-tight text-foreground">
          {klass.name} — attendance register
        </h2>
        {terms?.length ? (
          <nav className="mt-2 flex flex-wrap gap-3 text-sm">
            {terms.map((t) => (
              <a
                key={t.id}
                href={`/principal/classes/${id}/attendance?term=${t.id}`}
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
        <GlassCard className="overflow-x-auto">
          <CardContent>
            {roster?.length && dates.length ? (
              <table className="text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground">
                    <th className="pb-2 pr-4">Student</th>
                    {dates.map((d) => (
                      <th key={d} className="pb-2 px-2 text-center">
                        {d}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {roster.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 pr-4 text-foreground">
                        {r.profiles?.full_name}
                      </td>
                      {dates.map((d) => {
                        const status = statusByEnrollmentAndDate.get(
                          `${r.id}:${d}`,
                        );
                        return (
                          <td
                            key={d}
                            className="py-2 px-2 text-center text-foreground"
                          >
                            {status ? STATUS_ABBREV[status] : "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-muted-foreground">
                No attendance has been recorded for this class in this term
                yet.
              </p>
            )}
          </CardContent>
        </GlassCard>
      </RevealItem>

      <RevealItem>
        <a
          href="/principal/classes"
          className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
        >
          ← Back to classes
        </a>
      </RevealItem>
    </RevealGroup>
  );
}
