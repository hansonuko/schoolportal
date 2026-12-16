import { createClient } from "@/lib/supabase/server";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

// Purely informational — never a write path. The actual status comes from
// re-reading `payments.status`, never from Paystack's redirect query
// params (those are client-suppliable and never trusted for anything,
// docs/SECURITY.md §3): only the webhook Edge Function, under the service
// role, ever flips a payment to 'success'/'failed'.
export default async function PaymentCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const { reference, trxref } = await searchParams;
  const paystackReference = reference ?? trxref;

  const supabase = await createClient();
  const { data: payment } = paystackReference
    ? await supabase
        .from("payments")
        .select("status, amount, student_class_enrollment_id")
        .eq("paystack_reference", paystackReference)
        .maybeSingle()
    : { data: null };

  let message: string;
  if (!payment) {
    message = "We couldn't find that payment. If you were charged, contact the school office.";
  } else if (payment.status === "success") {
    message = `Payment of ₦${Number(payment.amount).toLocaleString()} received. Thank you!`;
  } else if (payment.status === "failed") {
    message = "This payment didn't go through. Please try again.";
  } else {
    message = "Still processing — check back in a moment, or refresh this page.";
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealGroup className="space-y-6">
        <RevealItem>
          <h1 className="font-display text-3xl tracking-tight text-foreground">
            Payment status
          </h1>
        </RevealItem>
        <RevealItem>
          <GlassCard>
            <CardContent>
              <p className="text-sm text-foreground">{message}</p>
            </CardContent>
          </GlassCard>
        </RevealItem>
        {payment?.student_class_enrollment_id && (
          <RevealItem>
            <a
              href={`/fees/${payment.student_class_enrollment_id}`}
              className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
            >
              ← Back to fees
            </a>
          </RevealItem>
        )}
      </RevealGroup>
    </main>
  );
}
