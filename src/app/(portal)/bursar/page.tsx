import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { ReceiptDownload } from "./ReceiptDownloadLoader";
import { sendFeeReminder } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

export default async function BursarDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string; error?: string; sent?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { division: requestedDivisionId, error, sent } = await searchParams;

  const supabase = await createClient();
  const { data: divisions } = await supabase
    .from("divisions")
    .select("id, name, division_type");

  const activeDivisionId = resolveActiveDivisionId(
    user,
    divisions ?? [],
    requestedDivisionId,
  );

  // Scoped through the current session, not just terms.is_current alone —
  // a term can be left marked current from a now-superseded session (seen
  // live: a prior session's demo-data fixup left two terms both
  // is_current=true), and `.maybeSingle()` errors on more than one row.
  const { data: currentTerm } = await supabase
    .from("terms")
    .select("id, term_name, academic_sessions!inner(name, is_current)")
    .eq("is_current", true)
    .eq("academic_sessions.is_current", true)
    .maybeSingle();

  const { data: feeStructures } = activeDivisionId && currentTerm
    ? await supabase
        .from("fee_structures")
        .select(
          "id, name, class_id, classes(name), fee_structure_items(amount)",
        )
        .eq("division_id", activeDivisionId)
        .eq("term_id", currentTerm.id)
    : { data: null };

  const feeStructureIds = (feeStructures ?? []).map((fs) => fs.id);

  const [{ data: enrollments }, { data: overrides }, { data: payments }] =
    feeStructureIds.length
      ? await Promise.all([
          supabase
            .from("student_class_enrollments")
            .select("id, class_id, profiles(full_name)")
            .in(
              "class_id",
              (feeStructures ?? []).map((fs) => fs.class_id),
            ),
          supabase
            .from("fee_overrides")
            .select("student_class_enrollment_id, fee_structure_id, adjusted_total")
            .in("fee_structure_id", feeStructureIds),
          supabase
            .from("payments")
            .select(
              "id, student_class_enrollment_id, fee_structure_id, amount, status, paid_at, created_at, paystack_reference",
            )
            .in("fee_structure_id", feeStructureIds)
            .order("created_at", { ascending: false }),
        ])
      : [{ data: null }, { data: null }, { data: null }];

  const overrideMap = new Map(
    (overrides ?? []).map((o) => [
      `${o.student_class_enrollment_id}:${o.fee_structure_id}`,
      Number(o.adjusted_total),
    ]),
  );

  const successfulPaidMap = new Map<string, number>();
  for (const p of payments ?? []) {
    if (p.status !== "success") continue;
    const key = `${p.student_class_enrollment_id}:${p.fee_structure_id}`;
    successfulPaidMap.set(key, (successfulPaidMap.get(key) ?? 0) + Number(p.amount));
  }

  const outstanding: {
    enrollmentId: string;
    feeStructureId: string;
    studentName: string;
    feeStructureName: string;
    owed: number;
    paid: number;
    balance: number;
  }[] = [];

  for (const fs of feeStructures ?? []) {
    const itemsTotal = (fs.fee_structure_items ?? []).reduce(
      (sum, item) => sum + Number(item.amount),
      0,
    );
    const classEnrollments = (enrollments ?? []).filter(
      (e) => e.class_id === fs.class_id,
    );
    for (const e of classEnrollments) {
      const key = `${e.id}:${fs.id}`;
      const owed = overrideMap.get(key) ?? itemsTotal;
      const paid = successfulPaidMap.get(key) ?? 0;
      const balance = owed - paid;
      if (balance > 0) {
        outstanding.push({
          enrollmentId: e.id,
          feeStructureId: fs.id,
          studentName: e.profiles?.full_name ?? "",
          feeStructureName: `${fs.name} (${fs.classes?.name})`,
          owed,
          paid,
          balance,
        });
      }
    }
  }

  const totalOutstanding = outstanding.reduce((sum, o) => sum + o.balance, 0);
  const totalCollected = Array.from(successfulPaidMap.values()).reduce(
    (sum, v) => sum + v,
    0,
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

      {sent === "fee_reminder" && (
        <RevealItem>
          <p className="rounded-md border border-brand-primary bg-brand-primary/10 px-3 py-2 text-sm text-brand-primary">
            Fee reminder email sent.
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

      {!currentTerm ? (
        <RevealItem>
          <p className="text-sm text-muted-foreground">
            No current term is set — mark one in Academics before fee
            reconciliation can run.
          </p>
        </RevealItem>
      ) : (
        <>
          <RevealItem className="grid grid-cols-2 gap-4">
            <GlassCard>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Collected this term ({currentTerm.academic_sessions?.name} —{" "}
                  {currentTerm.term_name})
                </p>
                <p className="mt-1 text-2xl font-semibold text-foreground">
                  ₦{totalCollected.toLocaleString()}
                </p>
              </CardContent>
            </GlassCard>
            <GlassCard>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Outstanding this term
                </p>
                <p className="mt-1 text-2xl font-semibold text-destructive">
                  ₦{totalOutstanding.toLocaleString()}
                </p>
              </CardContent>
            </GlassCard>
          </RevealItem>

          <RevealItem>
            <GlassCard>
              <CardHeader>
                <CardTitle>Outstanding balances</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border">
                  {outstanding.length ? (
                    outstanding.map((o, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between py-2 text-sm text-foreground"
                      >
                        <span>
                          {o.studentName}{" "}
                          <span className="text-muted-foreground">
                            ({o.feeStructureName})
                          </span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="text-destructive">
                            ₦{o.balance.toLocaleString()} owed
                          </span>
                          <form action={sendFeeReminder}>
                            <input
                              type="hidden"
                              name="enrollmentId"
                              value={o.enrollmentId}
                            />
                            <input
                              type="hidden"
                              name="feeStructureId"
                              value={o.feeStructureId}
                            />
                            {activeDivisionId && (
                              <input
                                type="hidden"
                                name="division"
                                value={activeDivisionId}
                              />
                            )}
                            <Button type="submit" variant="ghost" size="sm">
                              Send reminder
                            </Button>
                          </form>
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="py-2 text-sm text-muted-foreground">
                      No outstanding balances this term.
                    </li>
                  )}
                </ul>
              </CardContent>
            </GlassCard>
          </RevealItem>

          <RevealItem>
            <GlassCard>
              <CardHeader>
                <CardTitle>Recent payments</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border">
                  {payments?.length ? (
                    payments.slice(0, 50).map((p) => (
                      <li
                        key={p.id}
                        className="flex items-center justify-between py-2 text-sm text-foreground"
                      >
                        <span>
                          ₦{Number(p.amount).toLocaleString()}{" "}
                          <span className="text-muted-foreground">
                            ({p.paystack_reference}) —{" "}
                            <span
                              className={
                                p.status === "success"
                                  ? "text-brand-primary"
                                  : p.status === "failed"
                                    ? "text-destructive"
                                    : "text-muted-foreground"
                              }
                            >
                              {p.status}
                            </span>
                          </span>
                        </span>
                        {p.status === "success" && (
                          <ReceiptDownload paymentId={p.id} />
                        )}
                      </li>
                    ))
                  ) : (
                    <li className="py-2 text-sm text-muted-foreground">
                      No payments recorded yet.
                    </li>
                  )}
                </ul>
              </CardContent>
            </GlassCard>
          </RevealItem>
        </>
      )}
    </RevealGroup>
  );
}
