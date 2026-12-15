"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Thin action, same shape as fees/actions.ts's initiatePayment: the Edge
// Function does the real work (computing what's owed, templating, calling
// Resend, rate-limit check, logging to email_notifications) under the
// caller's own session — see docs/BUILD_PHASES.md Phase 5.
export async function sendFeeReminder(formData: FormData) {
  const supabase = await createClient();
  const enrollmentId = String(formData.get("enrollmentId"));
  const feeStructureId = String(formData.get("feeStructureId"));
  const division = formData.get("division");
  const path = division ? `/bursar?division=${division}` : "/bursar";
  const sep = division ? "&" : "?";

  const { error } = await supabase.functions.invoke("resend-dispatch", {
    body: {
      studentClassEnrollmentId: enrollmentId,
      notificationType: "fee_reminder",
      feeStructureId,
    },
  });

  if (error) {
    let message = error.message;
    try {
      const body = await (error as { context?: Response }).context?.json?.();
      if (body?.error) message = body.error;
    } catch {
      // Fall back to error.message below.
    }
    redirect(`${path}${sep}error=${encodeURIComponent(message)}`);
  }

  redirect(`${path}${sep}sent=fee_reminder`);
}
