import { createClient } from "@/lib/supabase/server";
import { updateEnrollment } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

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
      <p className="p-8 text-sm text-muted-foreground">Enrollment not found.</p>
    );
  }

  const { data: classes } = await supabase
    .from("classes")
    .select("id, name")
    .eq("division_id", enrollment.division_id)
    .order("class_level");

  const isSecondary = enrollment.divisions?.division_type === "secondary";

  return (
    <RevealGroup className="space-y-6 p-8">
      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>
              Edit enrollment — {enrollment.profiles?.full_name}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {enrollment.academic_sessions?.name}
            </p>
          </CardHeader>
          <CardContent>
            <form action={updateEnrollment} className="space-y-4">
              <input type="hidden" name="enrollmentId" value={enrollment.id} />
              <input type="hidden" name="originClassId" value={id} />

              <div className="space-y-1.5">
                <Label htmlFor="classId">Class</Label>
                <select
                  id="classId"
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
                <div className="space-y-1.5">
                  <Label htmlFor="stream">Stream (Senior Secondary only)</Label>
                  <select
                    id="stream"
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
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" asChild>
                  <a href={`/principal/classes/${id}/students`}>Cancel</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
