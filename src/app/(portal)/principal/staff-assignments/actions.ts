"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PATH = "/principal/staff-assignments";

export async function createStaffAssignment(formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase.from("staff_assignments").insert({
    school_id: String(formData.get("schoolId")),
    division_id: String(formData.get("divisionId")),
    profile_id: String(formData.get("profile_id")),
    class_id: String(formData.get("class_id")),
    subject_id: String(formData.get("subject_id")),
    academic_session_id: String(formData.get("academic_session_id")),
  });

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function updateStaffAssignment(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const editPath = `${PATH}/${id}/edit`;

  const { error } = await supabase
    .from("staff_assignments")
    .update({
      profile_id: String(formData.get("profile_id")),
      class_id: String(formData.get("class_id")),
      subject_id: String(formData.get("subject_id")),
      academic_session_id: String(formData.get("academic_session_id")),
    })
    .eq("id", id);

  if (error) {
    redirect(`${editPath}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function deleteStaffAssignment(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));

  const { error } = await supabase
    .from("staff_assignments")
    .delete()
    .eq("id", id);

  if (error) {
    redirect(
      `${PATH}/${id}/delete?error=${encodeURIComponent(error.message)}`,
    );
  }

  revalidatePath(PATH);
  redirect(PATH);
}
