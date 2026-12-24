import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { saveAttendance } from "./actions";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const STATUSES = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
] as const;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default async function AttendanceEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ term?: string; date?: string; error?: string }>;
}) {
  const { id } = await params;
  const { term: requestedTermId, date: requestedDate, error } =
    await searchParams;

  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("staff_assignments")
    .select(
      "id, school_id, division_id, class_id, academic_session_id, classes(name)",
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

  const { data: terms } = await supabase
    .from("terms")
    .select("id, term_name, is_current")
    .eq("academic_session_id", assignment.academic_session_id)
    .order("term_name");

  const activeTermId =
    requestedTermId ?? terms?.find((t) => t.is_current)?.id ?? terms?.[0]?.id;
  const activeDate = requestedDate ?? todayIso();

  const [{ data: roster }, { data: records }] = activeTermId
    ? await Promise.all([
        supabase
          .from("student_class_enrollments")
          .select("id, profiles(full_name)")
          .eq("class_id", assignment.class_id)
          .eq("academic_session_id", assignment.academic_session_id),
        supabase
          .from("attendance_records")
          .select("student_class_enrollment_id, status")
          .eq("term_id", activeTermId)
          .eq("date", activeDate),
      ])
    : [{ data: [] }, { data: [] }];

  const statusByEnrollment = new Map(
    (records ?? []).map((r) => [r.student_class_enrollment_id, r.status]),
  );

  return (
    <RevealGroup className="space-y-6 p-8">
      <RevealItem>
        <h2 className="font-display text-lg tracking-tight text-foreground">
          {assignment.classes?.name} — attendance
        </h2>
        {terms?.length ? (
          <nav className="mt-2 flex flex-wrap gap-3 text-sm">
            {terms.map((t) => (
              <a
                key={t.id}
                href={`/teacher/attendance/${id}?term=${t.id}`}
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

        {activeTermId && (
          <form
            method="get"
            className="mt-3 flex items-end gap-2 text-sm text-foreground"
          >
            <input type="hidden" name="term" value={activeTermId} />
            <div className="space-y-1.5">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                name="date"
                defaultValue={activeDate}
                className="w-auto"
              />
            </div>
            <Button type="submit" variant="outline" size="sm">
              View
            </Button>
          </form>
        )}
      </RevealItem>

      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      {activeTermId && roster?.length ? (
        <RevealItem>
          <GlassCard className="overflow-x-auto">
            <CardContent>
              <form action={saveAttendance} className="space-y-4">
                <input
                  type="hidden"
                  name="school_id"
                  value={assignment.school_id}
                />
                <input
                  type="hidden"
                  name="division_id"
                  value={assignment.division_id}
                />
                <input type="hidden" name="term_id" value={activeTermId} />
                <input type="hidden" name="date" value={activeDate} />
                <input type="hidden" name="staff_assignment_id" value={id} />
                {roster.map((r) => (
                  <input
                    key={r.id}
                    type="hidden"
                    name="enrollment_ids"
                    value={r.id}
                  />
                ))}

                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground">
                      <th className="pb-2">Student</th>
                      {STATUSES.map((s) => (
                        <th key={s.value} className="pb-2 px-2 text-center">
                          {s.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {roster.map((r) => {
                      const existing = statusByEnrollment.get(r.id) ?? "present";
                      return (
                        <tr key={r.id}>
                          <td className="py-2 text-foreground">
                            {r.profiles?.full_name}
                          </td>
                          {STATUSES.map((s) => (
                            <td key={s.value} className="py-2 px-2 text-center">
                              <input
                                type="radio"
                                name={`status_${r.id}`}
                                value={s.value}
                                defaultChecked={existing === s.value}
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <Button type="submit">Save attendance</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      ) : activeTermId ? (
        <RevealItem>
          <p className="text-sm text-muted-foreground">
            No students enrolled in this class for this academic session yet.
          </p>
        </RevealItem>
      ) : null}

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
