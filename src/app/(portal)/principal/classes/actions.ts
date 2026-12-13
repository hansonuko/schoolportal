"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PATH = "/principal/classes";

export async function createClass(formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase.from("classes").insert({
    school_id: String(formData.get("schoolId")),
    division_id: String(formData.get("divisionId")),
    name: String(formData.get("name")),
    class_level: Number(formData.get("class_level")),
  });

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function updateClass(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const editPath = `${PATH}/${id}/edit`;

  const { error } = await supabase
    .from("classes")
    .update({
      name: String(formData.get("name")),
      class_level: Number(formData.get("class_level")),
    })
    .eq("id", id);

  if (error) {
    redirect(`${editPath}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function deleteClass(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));

  const { error } = await supabase.from("classes").delete().eq("id", id);

  if (error) {
    redirect(
      `${PATH}/${id}/delete?error=${encodeURIComponent(error.message)}`,
    );
  }

  revalidatePath(PATH);
  redirect(PATH);
}
