"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Needs the service role (invites a real login) — admission-approve is the
// Edge Function that does it, same shape as fees/actions.ts's
// initiatePayment thin-forward. Authorization is the function's own
// forwarded-auth re-read of the application, not anything checked here.
export async function approveApplication(formData: FormData) {
  const supabase = await createClient();
  const applicationId = String(formData.get("applicationId"));
  const path = "/principal/admissions";

  const { error } = await supabase.functions.invoke("admission-approve", {
    body: {
      applicationId,
      targetClassId: String(formData.get("targetClassId")),
      academicSessionId: String(formData.get("academicSessionId")),
      stream: String(formData.get("stream") ?? ""),
    },
  });

  if (error) {
    let message = error.message;
    try {
      const body = await (error as { context?: Response }).context?.json?.();
      if (body?.error) message = body.error;
    } catch {
      // Fall back to error.message above.
    }
    redirect(`${path}/${applicationId}?error=${encodeURIComponent(message)}`);
  }

  revalidatePath(path);
  redirect(`${path}?approved=${applicationId}`);
}

// No service role needed — a plain RLS-scoped update, same shape as
// updateEnrollment.
export async function rejectApplication(formData: FormData) {
  const supabase = await createClient();
  const applicationId = String(formData.get("applicationId"));
  const path = "/principal/admissions";

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("admission_applications")
    .update({
      status: "rejected",
      rejection_reason: String(formData.get("rejectionReason") ?? ""),
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", applicationId);

  if (error) {
    redirect(`${path}/${applicationId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(path);
  redirect(`${path}?rejected=${applicationId}`);
}
