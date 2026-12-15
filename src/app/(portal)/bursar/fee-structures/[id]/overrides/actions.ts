"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function grantFeeOverride(formData: FormData) {
  const supabase = await createClient();
  const feeStructureId = String(formData.get("feeStructureId"));
  const path = `/bursar/fee-structures/${feeStructureId}/overrides`;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("fee_overrides").insert({
    school_id: String(formData.get("schoolId")),
    division_id: String(formData.get("divisionId")),
    student_class_enrollment_id: String(formData.get("enrollmentId")),
    fee_structure_id: feeStructureId,
    adjusted_total: Number(formData.get("adjustedTotal")),
    reason: String(formData.get("reason") ?? "").trim() || null,
    created_by: user?.id,
  });

  if (error) {
    redirect(`${path}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(path);
  redirect(path);
}

export async function revokeFeeOverride(formData: FormData) {
  const supabase = await createClient();
  const feeStructureId = String(formData.get("feeStructureId"));
  const path = `/bursar/fee-structures/${feeStructureId}/overrides`;

  const { error } = await supabase
    .from("fee_overrides")
    .delete()
    .eq("id", String(formData.get("overrideId")));

  if (error) {
    redirect(`${path}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(path);
  redirect(path);
}
