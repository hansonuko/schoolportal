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

export async function updateEnrollment(formData: FormData) {
  const supabase = await createClient();
  const enrollmentId = String(formData.get("enrollmentId"));
  const originClassId = String(formData.get("originClassId"));
  const newClassId = String(formData.get("classId"));
  const editPath = `/principal/classes/${originClassId}/students/${enrollmentId}/edit`;
  const rosterPath = `/principal/classes/${originClassId}/students`;

  const stream = String(formData.get("stream") ?? "").trim() as
    | SssStream
    | "";

  const { error } = await supabase
    .from("student_class_enrollments")
    .update({
      class_id: newClassId,
      stream: stream || null,
    })
    .eq("id", enrollmentId);

  if (error) {
    redirect(`${editPath}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(rosterPath);
  revalidatePath(`/principal/classes/${newClassId}/students`);
  redirect(`/principal/classes/${newClassId}/students`);
}

// Thin action, same shape as fees/actions.ts's initiatePayment: the Edge
// Function does the real work (templating, Resend call, rate-limit check,
// logging to email_notifications) under the caller's own session — see
// docs/BUILD_PHASES.md Phase 5.
export async function notifyResultRelease(formData: FormData) {
  const supabase = await createClient();
  const enrollmentId = String(formData.get("enrollmentId"));
  const classId = String(formData.get("classId"));
  const path = `/principal/classes/${classId}/students`;

  const { error } = await supabase.functions.invoke("resend-dispatch", {
    body: {
      studentClassEnrollmentId: enrollmentId,
      notificationType: "result_release",
    },
  });

  if (error) {
    let message = error.message;
    try {
      const body = await (error as { context?: Response }).context?.json?.();
      if (body?.error) message = body.error;
    } catch {
      // Fall back to error.message below.
    }
    redirect(`${path}?error=${encodeURIComponent(message)}`);
  }

  revalidatePath(path);
  redirect(`${path}?sent=result_release`);
}

export async function deleteEnrollment(formData: FormData) {
  const supabase = await createClient();
  const enrollmentId = String(formData.get("enrollmentId"));
  const classId = String(formData.get("classId"));
  const rosterPath = `/principal/classes/${classId}/students`;

  const { error } = await supabase
    .from("student_class_enrollments")
    .delete()
    .eq("id", enrollmentId);

  if (error) {
    redirect(
      `${rosterPath}/${enrollmentId}/delete?error=${encodeURIComponent(error.message)}`,
    );
  }

  revalidatePath(rosterPath);
  redirect(rosterPath);
}
