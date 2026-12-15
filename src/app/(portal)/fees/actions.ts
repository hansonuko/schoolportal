"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Thin action: the Edge Function (service-role-free, caller's own JWT
// forwarded) does all the real work — computing what's owed, creating the
// 'pending' payment row, calling Paystack. This never touches the DB
// directly and never sees a secret key (root CLAUDE.md #4 / docs/SECURITY.md
// §3) — it only redirects to whatever checkout URL comes back.
export async function initiatePayment(formData: FormData) {
  const supabase = await createClient();
  const enrollmentId = String(formData.get("enrollmentId"));
  const feeStructureId = String(formData.get("feeStructureId"));
  const path = `/fees/${enrollmentId}`;

  const { data, error } = await supabase.functions.invoke("paystack-initiate", {
    body: { studentClassEnrollmentId: enrollmentId, feeStructureId },
  });

  if (error) {
    let message = error.message;
    try {
      const body = await (error as { context?: Response }).context?.json?.();
      if (body?.error) message = body.error;
    } catch {
      // Fall back to error.message below.
    }
    redirect(`${path}?error=${encodeURIComponent(message)}`);
  }

  if (!data?.authorizationUrl) {
    redirect(`${path}?error=${encodeURIComponent("Payment could not be started")}`);
  }

  redirect(data.authorizationUrl);
}
