"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database.types";

const PATH = "/cbt/questions";

// Objective questions use a fixed 4-option (A-D) shape — the standard
// WAEC/NECO/JAMB objective format (docs/BLUEPRINT.md §2); a wider option
// set can be added later if a real client needs it.
export async function createQuestion(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const questionType = String(formData.get("question_type"));
  const divisionId = String(formData.get("divisionId"));

  const base = {
    school_id: String(formData.get("schoolId")),
    division_id: divisionId,
    subject_id: String(formData.get("subject_id")),
    question_type: questionType as "objective" | "theory",
    question_text: String(formData.get("question_text")),
    marks: Number(formData.get("marks") || 1),
    created_by: user.id,
  };

  const options: Json | null =
    questionType === "objective"
      ? [
          { key: "A", text: String(formData.get("option_a") ?? "") },
          { key: "B", text: String(formData.get("option_b") ?? "") },
          { key: "C", text: String(formData.get("option_c") ?? "") },
          { key: "D", text: String(formData.get("option_d") ?? "") },
        ]
      : null;
  const correctOptionKey =
    questionType === "objective"
      ? String(formData.get("correct_option_key"))
      : null;

  const payload = { ...base, options, correct_option_key: correctOptionKey };

  const { error } = await supabase.from("cbt_questions").insert(payload);

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(`${PATH}?division=${divisionId}`);
}

// No confirm-with-impact page: deleting a bank question only ever sets
// cbt_attempt_questions.question_id to null for any attempt that already
// snapshotted it (on delete set null, see the schema migration) — a
// student's already-taken exam keeps its own copy of the question text,
// so there is nothing destructive to warn about here.
export async function deleteQuestion(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const divisionId = String(formData.get("divisionId"));

  const { error } = await supabase.from("cbt_questions").delete().eq("id", id);

  if (error) {
    redirect(`${PATH}?division=${divisionId}&error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(`${PATH}?division=${divisionId}`);
}
