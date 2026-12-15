"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PATH = "/payment-settings";
const SPLIT_FLAG_KEY = "paystack_split_payments";

export async function enableSplitPayments(formData: FormData) {
  const supabase = await createClient();
  const schoolId = String(formData.get("schoolId"));

  const { error } = await supabase
    .from("school_feature_flags")
    .upsert(
      { school_id: schoolId, flag_key: SPLIT_FLAG_KEY, enabled: true },
      { onConflict: "school_id,flag_key" },
    );

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function disableSplitPayments(formData: FormData) {
  const supabase = await createClient();
  const schoolId = String(formData.get("schoolId"));

  const { error } = await supabase
    .from("school_feature_flags")
    .upsert(
      { school_id: schoolId, flag_key: SPLIT_FLAG_KEY, enabled: false },
      { onConflict: "school_id,flag_key" },
    );

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function saveSplitConfig(formData: FormData) {
  const supabase = await createClient();
  const schoolId = String(formData.get("schoolId"));

  const { error } = await supabase.from("paystack_split_configs").upsert(
    {
      school_id: schoolId,
      subaccount_code: String(formData.get("subaccountCode")),
      split_percentage: Number(formData.get("splitPercentage")),
    },
    { onConflict: "school_id" },
  );

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}
