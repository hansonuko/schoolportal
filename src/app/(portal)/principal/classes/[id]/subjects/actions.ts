"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addClassSubject(formData: FormData) {
  const supabase = await createClient();
  const classId = String(formData.get("classId"));
  const path = `/principal/classes/${classId}/subjects`;

  const { error } = await supabase.from("class_subjects").insert({
    school_id: String(formData.get("schoolId")),
    division_id: String(formData.get("divisionId")),
    class_id: classId,
    subject_id: String(formData.get("subject_id")),
  });

  if (error) {
    redirect(`${path}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(path);
  redirect(path);
}

export async function removeClassSubject(formData: FormData) {
  const supabase = await createClient();
  const classId = String(formData.get("classId"));
  const id = String(formData.get("id"));
  const path = `/principal/classes/${classId}/subjects`;

  const { error } = await supabase
    .from("class_subjects")
    .delete()
    .eq("id", id);

  if (error) {
    redirect(`${path}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(path);
  redirect(path);
}
