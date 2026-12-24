import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createSignedPhotoUrl } from "@/lib/documents/signed-photo";

// Thin data route shared by both the acceptance form and the admission
// letter — they read the same admission_applications + resulting-enrollment
// data, just render it as two different documents. Access is entirely RLS
// (admission_applications_select_staff for principal/super_admin,
// admission_applications_select_own for the resulting student) — no
// authorization logic of its own (Workers 10ms limit, root CLAUDE.md #4).
export async function GET(request: NextRequest) {
  const applicationId = request.nextUrl.searchParams.get("application_id");

  if (!applicationId) {
    return NextResponse.json({ error: "application_id is required" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: application } = await supabase
    .from("admission_applications")
    .select(
      "id, school_id, student_full_name, student_date_of_birth, student_gender, previous_school, home_address, guardian_full_name, guardian_relationship, guardian_phone, guardian_email, passport_photo_path, status, submitted_at, applying_for_class_id, resulting_enrollment_id, classes(name, division_id)",
    )
    .eq("id", applicationId)
    .single();

  if (!application || application.status !== "approved") {
    return NextResponse.json(
      { error: "Application not found, not accessible, or not yet approved" },
      { status: 404 },
    );
  }

  const { data: school } = await supabase
    .from("schools")
    .select("name")
    .eq("id", application.school_id)
    .single();

  let className = application.classes?.name ?? "";
  let sessionName = "";
  let admissionNumber: string | null = null;
  let termId: string | null = null;

  if (application.resulting_enrollment_id) {
    const { data: enrollment } = await supabase
      .from("student_class_enrollments")
      .select("academic_session_id, classes(name), academic_sessions(name), profiles(admission_number)")
      .eq("id", application.resulting_enrollment_id)
      .single();

    if (enrollment) {
      className = enrollment.classes?.name ?? className;
      sessionName = enrollment.academic_sessions?.name ?? "";
      admissionNumber = enrollment.profiles?.admission_number ?? null;

      const { data: currentTerm } = await supabase
        .from("terms")
        .select("id")
        .eq("academic_session_id", enrollment.academic_session_id)
        .eq("is_current", true)
        .maybeSingle();
      termId = currentTerm?.id ?? null;
    }
  }

  let feeItems: { name: string; amount: number }[] = [];
  let feeTotal: number | null = null;

  if (termId && application.applying_for_class_id) {
    const { data: feeStructure } = await supabase
      .from("fee_structures")
      .select("fee_structure_items(name, amount)")
      .eq("class_id", application.applying_for_class_id)
      .eq("term_id", termId)
      .maybeSingle();

    if (feeStructure) {
      feeItems = (feeStructure.fee_structure_items ?? []).map((i) => ({
        name: i.name,
        amount: Number(i.amount),
      }));
      feeTotal = feeItems.reduce((sum, i) => sum + i.amount, 0);
    }
  }

  const passportUrl = await createSignedPhotoUrl(supabase, "admission-photos", application.passport_photo_path);

  return NextResponse.json({
    school: { name: school?.name ?? "" },
    student: {
      fullName: application.student_full_name,
      dateOfBirth: application.student_date_of_birth,
      gender: application.student_gender,
      previousSchool: application.previous_school,
      homeAddress: application.home_address,
      admissionNumber,
      passportUrl,
    },
    guardian: {
      fullName: application.guardian_full_name,
      relationship: application.guardian_relationship,
      phone: application.guardian_phone,
      email: application.guardian_email,
    },
    placement: { className, sessionName },
    fees: { items: feeItems, total: feeTotal },
    approvedAt: application.submitted_at,
  });
}
