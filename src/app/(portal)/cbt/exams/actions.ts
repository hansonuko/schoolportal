"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PATH = "/cbt/exams";

export async function createExam(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const divisionId = String(formData.get("divisionId"));

  const { error } = await supabase.from("cbt_exams").insert({
    school_id: String(formData.get("schoolId")),
    division_id: divisionId,
    class_id: String(formData.get("class_id")),
    subject_id: String(formData.get("subject_id")),
    term_id: String(formData.get("term_id")),
    title: String(formData.get("title")),
    duration_minutes: Number(formData.get("duration_minutes")),
    objective_count: Number(formData.get("objective_count") || 0),
    theory_count: Number(formData.get("theory_count") || 0),
    created_by: user.id,
  });

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(`${PATH}?division=${divisionId}`);
}

export async function togglePublishExam(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const divisionId = String(formData.get("divisionId"));
  const isPublished = formData.get("is_published") === "true";

  const { error } = await supabase
    .from("cbt_exams")
    .update({ is_published: !isPublished })
    .eq("id", id);

  if (error) {
    redirect(`${PATH}?division=${divisionId}&error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(`${PATH}?division=${divisionId}`);
}

export async function deleteExam(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));

  const { error } = await supabase.from("cbt_exams").delete().eq("id", id);

  if (error) {
    redirect(`${PATH}/${id}/delete?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}
