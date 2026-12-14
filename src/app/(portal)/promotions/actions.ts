"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function promoteStudents(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const schoolId = String(formData.get("school_id"));
  const toDivisionId = String(formData.get("to_division_id"));
  const toClassId = String(formData.get("to_class_id"));
  const fromAcademicSessionId = String(
    formData.get("from_academic_session_id"),
  );
  const toAcademicSessionId = String(formData.get("to_academic_session_id"));
  const path = `/promotions?from=${fromAcademicSessionId}&to=${toAcademicSessionId}`;

  const enrollmentIds = formData.getAll("enrollment_ids").map(String);
  if (enrollmentIds.length === 0) {
    redirect(path);
  }

  // Re-fetch from the DB rather than trusting hidden fields for profile_id —
  // same pattern as timetable/actions.ts: a tampered id just fails to match
  // here and gets silently skipped, never mis-scoped.
  const { data: fromEnrollments, error: lookupError } = await supabase
    .from("student_class_enrollments")
    .select("id, profile_id")
    .in("id", enrollmentIds)
    .eq("academic_session_id", fromAcademicSessionId);

  if (lookupError) {
    redirect(`${path}&error=${encodeURIComponent(lookupError.message)}`);
  }

  for (const enrollment of fromEnrollments ?? []) {
    const { data: toEnrollment, error: enrollError } = await supabase
      .from("student_class_enrollments")
      .insert({
        school_id: schoolId,
        division_id: toDivisionId,
        profile_id: enrollment.profile_id,
        class_id: toClassId,
        academic_session_id: toAcademicSessionId,
      })
      .select("id")
      .single();

    if (enrollError || !toEnrollment) {
      redirect(
        `${path}&error=${encodeURIComponent(
          `${enrollment.profile_id}: ${enrollError?.message ?? "enrollment failed"}`,
        )}`,
      );
    }

    const { error: promotionError } = await supabase.from("promotions").insert({
      school_id: schoolId,
      profile_id: enrollment.profile_id,
      from_enrollment_id: enrollment.id,
      to_enrollment_id: toEnrollment!.id,
      from_academic_session_id: fromAcademicSessionId,
      to_academic_session_id: toAcademicSessionId,
      promoted_by: user.id,
    });

    if (promotionError) {
      redirect(`${path}&error=${encodeURIComponent(promotionError.message)}`);
    }
  }

  revalidatePath(path);
  redirect(path);
}
