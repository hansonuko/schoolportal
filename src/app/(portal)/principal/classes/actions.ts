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
