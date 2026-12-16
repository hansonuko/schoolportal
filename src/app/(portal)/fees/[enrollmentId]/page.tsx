import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { initiatePayment } from "../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

export default async function EnrollmentFeesPage({
  params,
  searchParams,
}: {
  params: Promise<{ enrollmentId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { enrollmentId } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select(
      "id, class_id, academic_session_id, profiles(full_name), classes(name), academic_sessions(name)",
    )
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return (
      <main className="mx-auto max-w-2xl space-y-6 p-8">
        <p className="text-sm text-muted-foreground">
          Enrollment not found, or you don&apos;t have access to it.
        </p>
      </main>
    );
  }

  const { data: terms } = await supabase
    .from("terms")
    .select("id, term_name")
    .eq("academic_session_id", enrollment.academic_session_id);

  const termIds = (terms ?? []).map((t) => t.id);

  const { data: feeStructures } = termIds.length
    ? await supabase
        .from("fee_structures")
        .select(
          "id, name, term_id, terms(term_name), fee_structure_items(amount)",
        )
        .eq("class_id", enrollment.class_id)
        .in("term_id", termIds)
    : { data: null };

  const feeStructureIds = (feeStructures ?? []).map((fs) => fs.id);

  const [{ data: overrides }, { data: payments }] = feeStructureIds.length
    ? await Promise.all([
        supabase
          .from("fee_overrides")
          .select("fee_structure_id, adjusted_total")
          .eq("student_class_enrollment_id", enrollmentId)
          .in("fee_structure_id", feeStructureIds),
        supabase
          .from("payments")
          .select("id, fee_structure_id, amount, status, paystack_reference, created_at")
          .eq("student_class_enrollment_id", enrollmentId)
          .in("fee_structure_id", feeStructureIds)
          .order("created_at", { ascending: false }),
      ])
    : [{ data: null }, { data: null }];

  const overrideMap = new Map(
    (overrides ?? []).map((o) => [o.fee_structure_id, Number(o.adjusted_total)]),
  );
  const paidMap = new Map<string, number>();
  for (const p of payments ?? []) {
    if (p.status !== "success") continue;
    paidMap.set(p.fee_structure_id, (paidMap.get(p.fee_structure_id) ?? 0) + Number(p.amount));
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealGroup className="space-y-6">
        <RevealItem>
          <h1 className="font-display text-3xl tracking-tight text-foreground">
            Fees — {enrollment.profiles?.full_name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {enrollment.classes?.name} — {enrollment.academic_sessions?.name}
          </p>
        </RevealItem>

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
              <CardTitle>Fee structures</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {feeStructures?.length ? (
                  feeStructures.map((fs) => {
                    const itemsTotal = (fs.fee_structure_items ?? []).reduce(
                      (sum, item) => sum + Number(item.amount),
                      0,
                    );
                    const owed = overrideMap.get(fs.id) ?? itemsTotal;
                    const paid = paidMap.get(fs.id) ?? 0;
                    const balance = owed - paid;

                    return (
                      <li key={fs.id} className="space-y-2 py-3">
                        <div className="flex items-center justify-between text-sm text-foreground">
                          <span>
                            {fs.name}{" "}
                            <span className="text-muted-foreground">
                              ({fs.terms?.term_name})
                            </span>
                          </span>
                          <span>
                            ₦{owed.toLocaleString()} owed, ₦
                            {paid.toLocaleString()} paid
                          </span>
                        </div>
                        {balance > 0 ? (
                          <form action={initiatePayment}>
                            <input
                              type="hidden"
                              name="enrollmentId"
                              value={enrollmentId}
                            />
                            <input
                              type="hidden"
                              name="feeStructureId"
                              value={fs.id}
                            />
                            <Button type="submit">
                              Pay ₦{balance.toLocaleString()} now
                            </Button>
                          </form>
                        ) : (
                          <p className="text-sm text-brand-primary">Fully paid</p>
                        )}
                      </li>
                    );
                  })
                ) : (
                  <li className="py-2 text-sm text-muted-foreground">
                    No fee structures set for this class/session yet.
                  </li>
                )}
              </ul>
            </CardContent>
          </GlassCard>
        </RevealItem>

        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Payment history</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {payments?.length ? (
                  payments.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between py-2 text-sm text-foreground"
                    >
                      <span>
                        ₦{Number(p.amount).toLocaleString()}{" "}
                        <span className="text-muted-foreground">
                          ({p.paystack_reference})
                        </span>
                      </span>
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
                    </li>
                  ))
                ) : (
                  <li className="py-2 text-sm text-muted-foreground">
                    No payment attempts yet.
                  </li>
                )}
              </ul>
            </CardContent>
          </GlassCard>
        </RevealItem>

        <RevealItem>
          <Link
            href="/fees"
            className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
          >
            ← Back to my fees
          </Link>
        </RevealItem>
      </RevealGroup>
    </main>
  );
}
