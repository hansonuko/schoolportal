import { createClient } from "@/lib/supabase/server";
import { createEnrollment, notifyResultRelease } from "./actions";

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
    return <p className="text-sm text-muted-foreground">Class not found.</p>;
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
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {sent === "result_release" && (
        <p className="rounded-md border border-brand-primary bg-brand-primary/10 px-3 py-2 text-sm text-brand-primary">
          Result-release email sent.
        </p>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Students in {klass.name}
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {roster?.length ? (
            roster.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between py-2 text-sm text-foreground"
              >
                <span>
                  {r.profiles?.full_name}{" "}
                  <span className="text-muted-foreground">
                    ({r.academic_sessions?.name}
                    {r.stream ? `, ${r.stream}` : ""})
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <a
                    href={`/report-card/${r.id}`}
                    className="text-brand-primary hover:underline"
                  >
                    Report card
                  </a>
                  <form action={notifyResultRelease} className="inline">
                    <input type="hidden" name="enrollmentId" value={r.id} />
                    <input type="hidden" name="classId" value={id} />
                    <button
                      type="submit"
                      className="text-muted-foreground hover:text-brand-primary hover:underline"
                    >
                      Notify result released
                    </button>
                  </form>
                  <a
                    href={`/principal/classes/${id}/students/${r.id}/edit`}
                    className="text-muted-foreground hover:text-brand-primary hover:underline"
                  >
                    Edit
                  </a>
                  <a
                    href={`/principal/classes/${id}/students/${r.id}/delete`}
                    className="text-destructive hover:underline"
                  >
                    Remove
                  </a>
                </span>
              </li>
            ))
          ) : (
            <li className="py-2 text-sm text-muted-foreground">
              No students enrolled yet.
            </li>
          )}
        </ul>
      </div>

      {sessions?.length && !canEnroll && (
        <p className="text-sm text-muted-foreground">
          No students in this division are available to enroll this session
          (either none exist yet, or all are already enrolled somewhere this
          session).
        </p>
      )}

      {canEnroll ? (
        <form
          action={createEnrollment}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Enroll a student
          </h2>
          <input type="hidden" name="schoolId" value={klass.school_id} />
          <input type="hidden" name="divisionId" value={klass.division_id} />
          <input type="hidden" name="classId" value={id} />

          <div>
            <label className="block text-sm text-muted-foreground">
              Student
            </label>
            <select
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

          <div>
            <label className="block text-sm text-muted-foreground">
              Academic session
            </label>
            <select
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
            <div>
              <label className="block text-sm text-muted-foreground">
                Stream (Senior Secondary only)
              </label>
              <select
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

          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Enroll
          </button>
        </form>
      ) : null}

      <a
        href="/principal/classes"
        className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
      >
        ← Back to classes
      </a>
    </div>
  );
}
