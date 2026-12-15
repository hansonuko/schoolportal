"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Single "answer everything then submit" action, matching this project's
// hand-rolled form convention (no save-as-you-go / client state). Upserts
// every answer present in the form, then calls submit_cbt_attempt
// (SECURITY DEFINER — see the schema migration) to auto-score the
// objective section and flip status. No client-supplied score is ever
// trusted here; the function recomputes it server-side from
// cbt_attempt_answer_keys, which this repo never reads directly.
export async function submitAttempt(formData: FormData) {
  const supabase = await createClient();
  const attemptId = String(formData.get("attemptId"));
  const path = `/cbt/attempts/${attemptId}`;

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("answer_")) continue;
    const attemptQuestionId = key.slice("answer_".length);
    const questionType = String(formData.get(`type_${attemptQuestionId}`));
    const text = String(value).trim();
    if (!text) continue;

    const { error } = await supabase.from("cbt_attempt_answers").upsert(
      {
        attempt_question_id: attemptQuestionId,
        selected_option_key: questionType === "objective" ? text : null,
        theory_answer_text: questionType === "theory" ? text : null,
        answered_at: new Date().toISOString(),
      },
      { onConflict: "attempt_question_id" },
    );

    if (error) {
      redirect(`${path}?error=${encodeURIComponent(error.message)}`);
    }
  }

  const { error: submitError } = await supabase.rpc("submit_cbt_attempt", {
    target_attempt_id: attemptId,
  });

  if (submitError) {
    redirect(`${path}?error=${encodeURIComponent(submitError.message)}`);
  }

  redirect(path);
}
