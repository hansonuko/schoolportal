import { createClient } from "@/lib/supabase/server";
import { grantFeeOverride, revokeFeeOverride } from "./actions";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function FeeOverridesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: feeStructure } = await supabase
    .from("fee_structures")
    .select("id, name, school_id, division_id, class_id, terms(academic_session_id)")
    .eq("id", id)
    .single();

  if (!feeStructure) {
    return (
      <p className="p-8 text-sm text-muted-foreground">Fee structure not found.</p>
    );
  }

  const [{ data: overrides }, { data: enrollments }] = await Promise.all([
    supabase
      .from("fee_overrides")
      .select(
        "id, student_class_enrollment_id, adjusted_total, reason, student_class_enrollments(profiles(full_name))",
      )
      .eq("fee_structure_id", id),
    supabase
      .from("student_class_enrollments")
      .select("id, profiles(full_name)")
      .eq("class_id", feeStructure.class_id)
      .eq("academic_session_id", feeStructure.terms?.academic_session_id ?? ""),
  ]);

  const overriddenEnrollmentIds = new Set(
    (overrides ?? []).map((o) => o.student_class_enrollment_id),
  );
  const availableEnrollments = (enrollments ?? []).filter(
    (e) => !overriddenEnrollmentIds.has(e.id),
  );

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
            <CardTitle>Per-student overrides — {feeStructure.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {overrides?.length ? (
                overrides.map((o) => (
                  <ListRow key={o.id} className="text-foreground">
                    <span>
                      {o.student_class_enrollments?.profiles?.full_name} — ₦
                      {Number(o.adjusted_total).toLocaleString()}
                      {o.reason ? (
                        <span className="text-muted-foreground"> ({o.reason})</span>
                      ) : null}
                    </span>
                    <form action={revokeFeeOverride} className="contents">
                      <input type="hidden" name="feeStructureId" value={id} />
                      <input type="hidden" name="overrideId" value={o.id} />
                      <button
                        type="submit"
                        className={rowActionClassName("destructive")}
                      >
                        Revoke
                      </button>
                    </form>
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No overrides yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {availableEnrollments.length > 0 ? (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Grant an override</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={grantFeeOverride} className="space-y-4">
                <input type="hidden" name="schoolId" value={feeStructure.school_id} />
                <input
                  type="hidden"
                  name="divisionId"
                  value={feeStructure.division_id}
                />
                <input type="hidden" name="feeStructureId" value={id} />

                <div className="space-y-1.5">
                  <Label htmlFor="enrollmentId">Student</Label>
                  <select
                    id="enrollmentId"
                    name="enrollmentId"
                    required
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    {availableEnrollments.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.profiles?.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="adjustedTotal">Adjusted total owed (₦)</Label>
                  <Input
                    id="adjustedTotal"
                    name="adjustedTotal"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reason">Reason (optional)</Label>
                  <Input
                    id="reason"
                    name="reason"
                    placeholder="Staff ward discount"
                  />
                </div>

                <Button type="submit">Grant</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      ) : (
        <RevealItem>
          <p className="text-sm text-muted-foreground">
            No students available for an override (either none enrolled this
            session, or all already have one).
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <a
          href="/bursar/fee-structures"
          className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
        >
          ← Back to fee structures
        </a>
      </RevealItem>
    </RevealGroup>
  );
}
