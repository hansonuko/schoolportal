import { createClient } from "@/lib/supabase/server";
import { updateEnrollment } from "../../actions";

const STREAMS = [
  { value: "", label: "— none —" },
  { value: "science", label: "Science" },
  { value: "art", label: "Art" },
  { value: "commercial", label: "Commercial" },
];

export default async function EditEnrollmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; enrollmentId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id, enrollmentId } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select(
      "id, class_id, stream, division_id, profiles(full_name), academic_sessions(name), divisions(division_type)",
    )
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return (
      <p className="text-sm text-muted-foreground">Enrollment not found.</p>
    );
  }

  const { data: classes } = await supabase
    .from("classes")
    .select("id, name")
    .eq("division_id", enrollment.division_id)
    .order("class_level");

  const isSecondary = enrollment.divisions?.division_type === "secondary";

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <form
        action={updateEnrollment}
        className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
      >
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Edit enrollment — {enrollment.profiles?.full_name}
        </h2>
        <p className="text-sm text-muted-foreground">
          {enrollment.academic_sessions?.name}
        </p>
        <input type="hidden" name="enrollmentId" value={enrollment.id} />
        <input type="hidden" name="originClassId" value={id} />

        <div>
          <label className="block text-sm text-muted-foreground">
            Class
          </label>
          <select
            name="classId"
            required
            defaultValue={enrollment.class_id}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          >
            {(classes ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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
              defaultValue={enrollment.stream ?? ""}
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

        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Save
          </button>
          <a
            href={`/principal/classes/${id}/students`}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
        </div>
      </form>
    </div>
  );
}
