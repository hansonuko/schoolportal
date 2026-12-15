"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Upserts a marks_awarded row per theory question in this attempt, then
// calls recompute_cbt_attempt_score — which only actually finalizes
// status='graded'/total_score once every theory question in the attempt
// has a grade row (see the schema migration), so a partial grading pass
// is safe to submit and revisit later.
export async function submitTheoryGrades(formData: FormData) {
  const supabase = await createClient();
  const attemptId = String(formData.get("attemptId"));
  const path = `/cbt/grading/${attemptId}`;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const graderId = user.id;

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("marks_")) continue;
    const attemptQuestionId = key.slice("marks_".length);
    const marks = Number(value);
    if (Number.isNaN(marks)) continue;

    const { error } = await supabase.from("cbt_attempt_theory_grades").upsert(
      {
        attempt_question_id: attemptQuestionId,
        marks_awarded: marks,
        graded_by: graderId,
        graded_at: new Date().toISOString(),
      },
      { onConflict: "attempt_question_id" },
    );

    if (error) {
      redirect(`${path}?error=${encodeURIComponent(error.message)}`);
    }
  }

  const { error: recomputeError } = await supabase.rpc(
    "recompute_cbt_attempt_score",
    { target_attempt_id: attemptId },
  );

  if (recomputeError) {
    redirect(`${path}?error=${encodeURIComponent(recomputeError.message)}`);
  }

  revalidatePath("/cbt/grading");
  redirect("/cbt/grading");
}
