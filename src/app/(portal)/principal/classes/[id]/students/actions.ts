"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

type SssStream = Database["public"]["Enums"]["sss_stream"];

export async function createEnrollment(formData: FormData) {
  const supabase = await createClient();
  const classId = String(formData.get("classId"));
  const path = `/principal/classes/${classId}/students`;

  const stream = String(formData.get("stream") ?? "").trim() as
    | SssStream
    | "";

  const { error } = await supabase.from("student_class_enrollments").insert({
    school_id: String(formData.get("schoolId")),
    division_id: String(formData.get("divisionId")),
    class_id: classId,
    profile_id: String(formData.get("profile_id")),
    academic_session_id: String(formData.get("academic_session_id")),
    stream: stream || null,
  });

  if (error) {
    redirect(`${path}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(path);
  redirect(path);
}
