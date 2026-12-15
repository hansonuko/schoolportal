import { createClient } from "@/lib/supabase/server";
import { grantFeeOverride, revokeFeeOverride } from "./actions";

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
      <p className="text-sm text-muted-foreground">Fee structure not found.</p>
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
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Per-student overrides — {feeStructure.name}
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {overrides?.length ? (
            overrides.map((o) => (
              <li
                key={o.id}
                className="flex items-center justify-between py-2 text-sm text-foreground"
              >
                <span>
                  {o.student_class_enrollments?.profiles?.full_name} — ₦
                  {Number(o.adjusted_total).toLocaleString()}
                  {o.reason ? (
                    <span className="text-muted-foreground"> ({o.reason})</span>
                  ) : null}
                </span>
                <form action={revokeFeeOverride}>
                  <input type="hidden" name="feeStructureId" value={id} />
                  <input type="hidden" name="overrideId" value={o.id} />
                  <button
                    type="submit"
                    className="text-destructive hover:underline"
                  >
                    Revoke
                  </button>
                </form>
              </li>
            ))
          ) : (
            <li className="py-2 text-sm text-muted-foreground">
              No overrides yet.
            </li>
          )}
        </ul>
      </div>

      {availableEnrollments.length > 0 ? (
        <form
          action={grantFeeOverride}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Grant an override
          </h2>
          <input type="hidden" name="schoolId" value={feeStructure.school_id} />
          <input type="hidden" name="divisionId" value={feeStructure.division_id} />
          <input type="hidden" name="feeStructureId" value={id} />

          <div>
            <label className="block text-sm text-muted-foreground">
              Student
            </label>
            <select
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

          <div>
            <label className="block text-sm text-muted-foreground">
              Adjusted total owed (₦)
            </label>
            <input
              name="adjustedTotal"
              type="number"
              min="0"
              step="0.01"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Reason (optional)
            </label>
            <input
              name="reason"
              placeholder="Staff ward discount"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>

          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Grant
          </button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          No students available for an override (either none enrolled this
          session, or all already have one).
        </p>
      )}

      <a
        href="/bursar/fee-structures"
        className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
      >
        ← Back to fee structures
      </a>
    </div>
  );
}
