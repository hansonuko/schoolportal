"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function parseScore(value: FormDataEntryValue | null): number | null {
  const trimmed = String(value ?? "").trim();
  return trimmed === "" ? null : Number(trimmed);
}

export async function saveScores(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const staffAssignmentId = String(formData.get("staff_assignment_id"));
  const termId = String(formData.get("term_id"));
  const path = `/teacher/assessments/${staffAssignmentId}?term=${termId}`;

  const schoolId = String(formData.get("school_id"));
  const divisionId = String(formData.get("division_id"));
  const subjectId = String(formData.get("subject_id"));
  const enrollmentIds = formData.getAll("enrollment_ids").map(String);

  const rows = enrollmentIds
    .map((enrollmentId) => ({
      school_id: schoolId,
      division_id: divisionId,
      subject_id: subjectId,
      term_id: termId,
      student_class_enrollment_id: enrollmentId,
      ca1: parseScore(formData.get(`ca1_${enrollmentId}`)),
      ca2: parseScore(formData.get(`ca2_${enrollmentId}`)),
      exam: parseScore(formData.get(`exam_${enrollmentId}`)),
      recorded_by: user?.id,
    }))
    .filter((row) => row.ca1 !== null || row.ca2 !== null || row.exam !== null);

  if (rows.length > 0) {
    const { error } = await supabase
      .from("assessment_scores")
      .upsert(rows, {
        onConflict: "student_class_enrollment_id,subject_id,term_id",
      });

    if (error) {
      redirect(`${path}&error=${encodeURIComponent(error.message)}`);
    }
  }

  revalidatePath(path);
  redirect(path);
}
