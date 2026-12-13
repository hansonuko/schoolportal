"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PATH = "/principal/timetable";

export async function createTimetableEntry(formData: FormData) {
  const supabase = await createClient();

  const staffAssignmentId = String(formData.get("staff_assignment_id"));

  // Derive class/subject/division/school from the staff assignment itself
  // rather than trusting separate hidden fields, so a timetable row can
  // never disagree with the assignment it's built from.
  const { data: assignment, error: lookupError } = await supabase
    .from("staff_assignments")
    .select("class_id, subject_id, division_id, school_id")
    .eq("id", staffAssignmentId)
    .single();

  if (lookupError || !assignment) {
    redirect(
      `${PATH}?error=${encodeURIComponent(lookupError?.message ?? "Staff assignment not found")}`,
    );
  }

  const { error } = await supabase.from("timetables").insert({
    school_id: assignment!.school_id,
    division_id: assignment!.division_id,
    class_id: assignment!.class_id,
    subject_id: assignment!.subject_id,
    staff_assignment_id: staffAssignmentId,
    day_of_week: Number(formData.get("day_of_week")),
    start_time: String(formData.get("start_time")),
    end_time: String(formData.get("end_time")),
  });

  if (error) {
    redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}
