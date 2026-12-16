import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createSubject } from "./actions";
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

export default async function SubjectsPage({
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

  const { data: subjects } = activeDivisionId
    ? await supabase
        .from("subjects")
        .select("id, name, code, is_core")
        .eq("division_id", activeDivisionId)
        .order("name")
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
            <CardTitle>Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {subjects?.length ? (
                subjects.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <span className="text-foreground">
                      {s.name}
                      {s.code ? ` (${s.code})` : ""}
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="text-muted-foreground">
                        {s.is_core ? "Core" : "Elective"}
                      </span>
                      <a
                        href={`/principal/subjects/${s.id}/edit`}
                        className="text-brand-primary hover:underline"
                      >
                        Edit
                      </a>
                      <a
                        href={`/principal/subjects/${s.id}/delete`}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </a>
                    </span>
                  </li>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No subjects yet.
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
              <CardTitle>Add a subject</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createSubject} className="space-y-4">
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
                    placeholder="Mathematics"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="code">Code (optional)</Label>
                  <Input id="code" name="code" placeholder="MTH" />
                </div>
                <label className="flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="is_core"
                    defaultChecked
                    className="rounded border-border"
                  />
                  Core subject
                </label>
                <Button type="submit">Add subject</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
