import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createClass } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function ClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { division: requestedDivisionId, error } = await searchParams;

  const supabase = await createClient();
  const { data: divisions } = await supabase
    .from("divisions")
    .select("id, name, division_type");

  const activeDivisionId = resolveActiveDivisionId(
    user,
    divisions ?? [],
    requestedDivisionId,
  );

  const { data: classes } = activeDivisionId
    ? await supabase
        .from("classes")
        .select("id, name, class_level")
        .eq("division_id", activeDivisionId)
        .order("class_level")
    : { data: null };

  return (
    <RevealGroup className="space-y-6 p-8">
      {user.isSuperAdmin && (
        <RevealItem>
          <GlassCard className="flex-row items-center gap-3 px-6 py-4">
            <span className="text-sm text-muted-foreground">Division:</span>
            <DivisionSwitcher
              divisions={divisions ?? []}
              activeDivisionId={activeDivisionId}
            />
          </GlassCard>
        </RevealItem>
      )}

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
            <CardTitle>Classes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {classes?.length ? (
                classes.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <span className="text-foreground">{c.name}</span>
                    <span className="flex items-center gap-3">
                      <span className="text-muted-foreground">
                        Level {c.class_level}
                      </span>
                      <a
                        href={`/principal/classes/${c.id}/subjects`}
                        className="text-brand-primary hover:underline"
                      >
                        Subjects
                      </a>
                      <a
                        href={`/principal/classes/${c.id}/students`}
                        className="text-brand-primary hover:underline"
                      >
                        Students
                      </a>
                      <a
                        href={`/principal/classes/${c.id}/attendance`}
                        className="text-brand-primary hover:underline"
                      >
                        Attendance
                      </a>
                      <a
                        href={`/principal/classes/${c.id}/edit`}
                        className="text-brand-primary hover:underline"
                      >
                        Edit
                      </a>
                      <a
                        href={`/principal/classes/${c.id}/delete`}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </a>
                    </span>
                  </li>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No classes yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {activeDivisionId && (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Add a class</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createClass} className="space-y-4">
                <input type="hidden" name="schoolId" value={user.schoolId} />
                <input
                  type="hidden"
                  name="divisionId"
                  value={activeDivisionId}
                />
                <div className="space-y-1.5">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    required
                    placeholder="Primary 2"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="class_level">Class level (ordering)</Label>
                  <Input id="class_level" name="class_level" type="number" required />
                </div>
                <Button type="submit">Add class</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
