import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createFeeStructure } from "./actions";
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

export default async function FeeStructuresPage({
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

  const [{ data: classes }, { data: terms }, { data: feeStructures }] =
    activeDivisionId
      ? await Promise.all([
          supabase
            .from("classes")
            .select("id, name")
            .eq("division_id", activeDivisionId)
            .order("class_level"),
          supabase
            .from("terms")
            .select("id, term_name, is_current, academic_sessions(name)")
            .order("is_current", { ascending: false }),
          supabase
            .from("fee_structures")
            .select(
              "id, name, classes(name), terms(term_name, academic_sessions(name)), fee_structure_items(amount)",
            )
            .eq("division_id", activeDivisionId),
        ])
      : [{ data: null }, { data: null }, { data: null }];

  const canCreate = classes?.length && terms?.length;

  return (
    <RevealGroup className="space-y-6 p-8">
      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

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

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Fee structures</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {feeStructures?.length ? (
                feeStructures.map((fs) => {
                  const total = (fs.fee_structure_items ?? []).reduce(
                    (sum, item) => sum + Number(item.amount),
                    0,
                  );
                  return (
                    <li
                      key={fs.id}
                      className="flex items-center justify-between py-2 text-sm text-foreground"
                    >
                      <span>
                        {fs.name}{" "}
                        <span className="text-muted-foreground">
                          ({fs.classes?.name} —{" "}
                          {fs.terms?.academic_sessions?.name}{" "}
                          {fs.terms?.term_name}, ₦{total.toLocaleString()})
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        <a
                          href={`/bursar/fee-structures/${fs.id}/items`}
                          className="text-brand-primary hover:underline"
                        >
                          Items
                        </a>
                        <a
                          href={`/bursar/fee-structures/${fs.id}/overrides`}
                          className="text-brand-primary hover:underline"
                        >
                          Overrides
                        </a>
                        <a
                          href={`/bursar/fee-structures/${fs.id}/edit`}
                          className="text-muted-foreground hover:text-brand-primary hover:underline"
                        >
                          Edit
                        </a>
                        <a
                          href={`/bursar/fee-structures/${fs.id}/delete`}
                          className="text-destructive hover:underline"
                        >
                          Delete
                        </a>
                      </span>
                    </li>
                  );
                })
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No fee structures yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {canCreate ? (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Add a fee structure</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createFeeStructure} className="space-y-4">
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
                    placeholder="Primary 1 First Term Fees"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="classId">Class</Label>
                  <select
                    id="classId"
                    name="classId"
                    required
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    {(classes ?? []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="termId">Term</Label>
                  <select
                    id="termId"
                    name="termId"
                    required
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    {(terms ?? []).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.academic_sessions?.name} — {t.term_name}
                        {t.is_current ? " (current)" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <Button type="submit">Add</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      ) : (
        <RevealItem>
          <p className="text-sm text-muted-foreground">
            {activeDivisionId
              ? "Add at least one class and term before creating a fee structure."
              : "No division available."}
          </p>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
