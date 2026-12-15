"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PATH = "/bursar/fee-structures";

export async function createFeeStructure(formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase.from("fee_structures").insert({
    school_id: String(formData.get("schoolId")),
    division_id: String(formData.get("divisionId")),
    class_id: String(formData.get("classId")),
    term_id: String(formData.get("termId")),
    name: String(formData.get("name")),
  });

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function updateFeeStructure(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const editPath = `${PATH}/${id}/edit`;

  const { error } = await supabase
    .from("fee_structures")
    .update({ name: String(formData.get("name")) })
    .eq("id", id);

  if (error) {
    redirect(`${editPath}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function deleteFeeStructure(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));

  const { error } = await supabase.from("fee_structures").delete().eq("id", id);

  if (error) {
    redirect(`${PATH}/${id}/delete?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}
