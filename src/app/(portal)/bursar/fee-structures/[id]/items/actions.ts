"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addFeeItem(formData: FormData) {
  const supabase = await createClient();
  const feeStructureId = String(formData.get("feeStructureId"));
  const path = `/bursar/fee-structures/${feeStructureId}/items`;

  const { error } = await supabase.from("fee_structure_items").insert({
    school_id: String(formData.get("schoolId")),
    division_id: String(formData.get("divisionId")),
    fee_structure_id: feeStructureId,
    name: String(formData.get("name")),
    amount: Number(formData.get("amount")),
  });

  if (error) {
    redirect(`${path}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(path);
  redirect(path);
}

export async function removeFeeItem(formData: FormData) {
  const supabase = await createClient();
  const feeStructureId = String(formData.get("feeStructureId"));
  const path = `/bursar/fee-structures/${feeStructureId}/items`;

  const { error } = await supabase
    .from("fee_structure_items")
    .delete()
    .eq("id", String(formData.get("itemId")));

  if (error) {
    redirect(`${path}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(path);
  redirect(path);
}
