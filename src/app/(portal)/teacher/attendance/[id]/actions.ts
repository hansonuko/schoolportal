"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

type AttendanceStatus = Database["public"]["Enums"]["attendance_status"];

export async function saveAttendance(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const staffAssignmentId = String(formData.get("staff_assignment_id"));
  const termId = String(formData.get("term_id"));
  const date = String(formData.get("date"));
  const path = `/teacher/attendance/${staffAssignmentId}?term=${termId}&date=${date}`;

  const schoolId = String(formData.get("school_id"));
  const divisionId = String(formData.get("division_id"));
  const enrollmentIds = formData.getAll("enrollment_ids").map(String);

  const rows = enrollmentIds.map((enrollmentId) => ({
    school_id: schoolId,
    division_id: divisionId,
    term_id: termId,
    date,
    student_class_enrollment_id: enrollmentId,
    status: String(
      formData.get(`status_${enrollmentId}`),
    ) as AttendanceStatus,
    recorded_by: user?.id,
  }));

  if (rows.length > 0) {
    const { error } = await supabase
      .from("attendance_records")
      .upsert(rows, { onConflict: "student_class_enrollment_id,date" });

    if (error) {
      redirect(`${path}&error=${encodeURIComponent(error.message)}`);
    }
  }

  revalidatePath(path);
  redirect(path);
}
