"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Thin action: start_cbt_attempt (SECURITY DEFINER, see
// backend/supabase/migrations/20261215060000_cbt_engine_schema.sql) does
// the real work — enrollment check, randomized question draw, snapshot
// creation. This never touches cbt_questions/cbt_attempt_answer_keys
// directly.
export async function startAttempt(formData: FormData) {
  const supabase = await createClient();
  const examId = String(formData.get("examId"));

  const { data: attemptId, error } = await supabase.rpc("start_cbt_attempt", {
    target_exam_id: examId,
  });

  if (error) {
    redirect(`/cbt?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/cbt/attempts/${attemptId}`);
}
