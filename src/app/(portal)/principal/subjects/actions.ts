"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PATH = "/principal/subjects";

export async function createSubject(formData: FormData) {
  const supabase = await createClient();

  const code = String(formData.get("code") ?? "").trim();

  const { error } = await supabase.from("subjects").insert({
    school_id: String(formData.get("schoolId")),
    division_id: String(formData.get("divisionId")),
    name: String(formData.get("name")),
    code: code || null,
    is_core: formData.get("is_core") === "on",
  });

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}
