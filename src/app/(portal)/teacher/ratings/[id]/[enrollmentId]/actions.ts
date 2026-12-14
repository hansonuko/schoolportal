"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";
import { TRAITS, traitFieldName } from "../../traits";

type Rating = Database["public"]["Enums"]["descriptor_rating"];

export async function saveRatings(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const staffAssignmentId = String(formData.get("staff_assignment_id"));
  const enrollmentId = String(formData.get("student_class_enrollment_id"));
  const termId = String(formData.get("term_id"));
  const path = `/teacher/ratings/${staffAssignmentId}/${enrollmentId}?term=${termId}`;

  const schoolId = String(formData.get("school_id"));
  const divisionId = String(formData.get("division_id"));

  const rows = TRAITS.map((t) => ({
    school_id: schoolId,
    division_id: divisionId,
    student_class_enrollment_id: enrollmentId,
    term_id: termId,
    trait_category: t.category,
    trait_name: t.name,
    rating: String(
      formData.get(traitFieldName(t.category, t.name)) ?? "",
    ) as Rating | "",
    recorded_by: user?.id,
  })).filter(
    (row): row is typeof row & { rating: Rating } => row.rating !== "",
  );

  if (rows.length > 0) {
    const { error } = await supabase
      .from("affective_psychomotor_ratings")
      .upsert(rows, {
        onConflict:
          "student_class_enrollment_id,term_id,trait_category,trait_name",
      });

    if (error) {
      redirect(`${path}&error=${encodeURIComponent(error.message)}`);
    }
  }

  revalidatePath(path);
  redirect(path);
}
