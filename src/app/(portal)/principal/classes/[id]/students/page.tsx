import { createClient } from "@/lib/supabase/server";
import { createEnrollment, notifyResultRelease } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { ListRow } from "@/components/portal/list-row";
import { rowActionClassName } from "@/components/portal/row-actions";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const STREAMS = [
  { value: "", label: "— none —" },
  { value: "science", label: "Science" },
  { value: "art", label: "Art" },
  { value: "commercial", label: "Commercial" },
];

export default async function ClassStudentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { id } = await params;
  const { error, sent } = await searchParams;

  const supabase = await createClient();
  const { data: klass } = await supabase
    .from("classes")
    .select("id, name, school_id, division_id, divisions(division_type)")
    .eq("id", id)
    .single();

  if (!klass) {
    return <p className="p-8 text-sm text-muted-foreground">Class not found.</p>;
  }

  const isSecondary = klass.divisions?.division_type === "secondary";

  const [{ data: roster }, { data: sessions }, { data: studentRoles }] =
    await Promise.all([
      supabase
        .from("student_class_enrollments")
        .select("id, stream, profiles(full_name), academic_sessions(name)")
        .eq("class_id", id),
      supabase
        .from("academic_sessions")
        .select("id, name, is_current")
        .eq("school_id", klass.school_id)
        .order("is_current", { ascending: false }),
      supabase
        .from("user_roles")
        .select("profile_id, profiles(id, full_name)")
        .eq("role", "student")
        .eq("division_id", klass.division_id),
    ]);

  const currentSessionId = sessions?.find((s) => s.is_current)?.id ?? sessions?.[0]?.id;

  const { data: alreadyEnrolledThisSession } = currentSessionId
    ? await supabase
        .from("student_class_enrollments")
        .select("profile_id")
        .eq("academic_session_id", currentSessionId)
    : { data: [] as { profile_id: string }[] };

  const enrolledIds = new Set(
    (alreadyEnrolledThisSession ?? []).map((e) => e.profile_id),
  );
  const availableStudents = (studentRoles ?? []).filter(
    (s) => !enrolledIds.has(s.profile_id),
  );

  const canEnroll = sessions?.length && availableStudents.length > 0;

  return (
    <RevealGroup className="space-y-6 p-8">
      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      {sent === "result_release" && (
        <RevealItem>
          <p className="rounded-md border border-brand-primary bg-brand-primary/10 px-3 py-2 text-sm text-brand-primary">
            Result-release email sent.
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Students in {klass.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {roster?.length ? (
                roster.map((r) => (
                  <ListRow key={r.id} className="text-foreground">
                    <span>
                      {r.profiles?.full_name}{" "}
                      <span className="text-muted-foreground">
                        ({r.academic_sessions?.name}
                        {r.stream ? `, ${r.stream}` : ""})
                      </span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={`/report-card/${r.id}`}
                        className={rowActionClassName()}
                      >
                        Report card
                      </a>
                      <a
                        href={`/id-card/${r.id}`}
                        className={rowActionClassName()}
                      >
                        ID Card
                      </a>
                      <a
                        href={`/principal/classes/${id}/students/${r.id}/testimonial`}
                        className={rowActionClassName()}
                      >
                        Testimonial
                      </a>
                      <form action={notifyResultRelease} className="contents">
                        <input type="hidden" name="enrollmentId" value={r.id} />
                        <input type="hidden" name="classId" value={id} />
                        <button type="submit" className={rowActionClassName()}>
                          Notify result released
                        </button>
                      </form>
                      <a
                        href={`/principal/classes/${id}/students/${r.id}/edit`}
                        className={rowActionClassName()}
                      >
                        Edit
                      </a>
                      <a
                        href={`/principal/classes/${id}/students/${r.id}/delete`}
                        className={rowActionClassName("destructive")}
                      >
                        Remove
                      </a>
                    </div>
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No students enrolled yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {sessions?.length && !canEnroll && (
        <RevealItem>
          <p className="text-sm text-muted-foreground">
            No students in this division are available to enroll this session
            (either none exist yet, or all are already enrolled somewhere this
            session).
          </p>
        </RevealItem>
      )}

      {canEnroll ? (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Enroll a student</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createEnrollment} className="space-y-4">
                <input type="hidden" name="schoolId" value={klass.school_id} />
                <input
                  type="hidden"
                  name="divisionId"
                  value={klass.division_id}
                />
                <input type="hidden" name="classId" value={id} />

                <div className="space-y-1.5">
                  <Label htmlFor="profile_id">Student</Label>
                  <select
                    id="profile_id"
                    name="profile_id"
                    required
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    {availableStudents.map((s) => (
                      <option key={s.profile_id} value={s.profile_id}>
                        {s.profiles?.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="academic_session_id">Academic session</Label>
                  <select
                    id="academic_session_id"
                    name="academic_session_id"
                    required
                    defaultValue={currentSessionId}
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    {(sessions ?? []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                        {s.is_current ? " (current)" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {isSecondary && (
                  <div className="space-y-1.5">
                    <Label htmlFor="stream">Stream (Senior Secondary only)</Label>
                    <select
                      id="stream"
                      name="stream"
                      className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                    >
                      {STREAMS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <Button type="submit">Enroll</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      ) : null}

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
