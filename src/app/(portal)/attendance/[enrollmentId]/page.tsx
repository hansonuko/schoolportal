import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export default async function AttendanceLogPage({
  params,
  searchParams,
}: {
  params: Promise<{ enrollmentId: string }>;
  searchParams: Promise<{ term?: string }>;
}) {
  const { enrollmentId } = await params;
  const { term: requestedTermId } = await searchParams;

  const supabase = await createClient();
  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select("id, academic_session_id, classes(name), profiles(full_name)")
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return (
      <main className="mx-auto max-w-2xl space-y-6 p-8">
        <p className="text-sm text-muted-foreground">
          Attendance log not found, or you don&apos;t have access to it.
        </p>
      </main>
    );
  }

  const { data: terms } = await supabase
    .from("terms")
    .select("id, term_name, is_current")
    .eq("academic_session_id", enrollment.academic_session_id)
    .order("term_name");

  const activeTermId =
    requestedTermId ?? terms?.find((t) => t.is_current)?.id ?? terms?.[0]?.id;

  const { data: records } = activeTermId
    ? await supabase
        .from("attendance_records")
        .select("date, status")
        .eq("student_class_enrollment_id", enrollmentId)
        .eq("term_id", activeTermId)
        .order("date")
    : { data: [] };

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealGroup className="space-y-6">
        <RevealItem>
          <h1 className="font-display text-3xl tracking-tight text-foreground">
            Attendance Log
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {enrollment.profiles?.full_name} — {enrollment.classes?.name}
          </p>
        </RevealItem>

        <RevealItem>
          {terms?.length ? (
            <nav className="flex flex-wrap gap-3 text-sm">
              {terms.map((t) => (
                <a
                  key={t.id}
                  href={`/attendance/${enrollmentId}?term=${t.id}`}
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
            <p className="text-sm text-muted-foreground">
              No terms set up for this academic session yet.
            </p>
          )}
        </RevealItem>

        <RevealItem>
          <GlassCard>
            <CardContent>
              <ul className="divide-y divide-border">
                {records?.length ? (
                  records.map((r) => (
                    <li
                      key={r.date}
                      className="flex items-center justify-between py-2 text-sm text-foreground"
                    >
                      <span>{r.date}</span>
                      <span className="capitalize text-muted-foreground">
                        {r.status}
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="py-2 text-sm text-muted-foreground">
                    No attendance recorded for this term yet.
                  </li>
                )}
              </ul>
            </CardContent>
          </GlassCard>
        </RevealItem>

        <RevealItem>
          <Link
            href="/attendance"
            className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
          >
            ← Back to my attendance
          </Link>
        </RevealItem>
      </RevealGroup>
    </main>
  );
}
