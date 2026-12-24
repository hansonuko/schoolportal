import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createSignedPhotoUrl } from "@/lib/documents/signed-photo";

// Thin data route — no PDF/QR rendering here (Workers 10ms limit, root
// CLAUDE.md #4). Access is entirely RLS on student_class_enrollments
// (owning student, or division staff/super_admin) — no authorization logic
// of its own.
export async function GET(request: NextRequest) {
  const enrollmentId = request.nextUrl.searchParams.get("enrollment_id");

  if (!enrollmentId) {
    return NextResponse.json({ error: "enrollment_id is required" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select(
      "id, school_id, profiles(full_name, avatar_path, admission_number), classes(name), academic_sessions(name)",
    )
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return NextResponse.json(
      { error: "Enrollment not found, or you don't have access to it" },
      { status: 404 },
    );
  }

  const { data: school } = await supabase
    .from("schools")
    .select("name")
    .eq("id", enrollment.school_id)
    .single();

  const passportUrl = await createSignedPhotoUrl(supabase, "avatars", enrollment.profiles?.avatar_path ?? null);

  return NextResponse.json({
    school: { name: school?.name ?? "" },
    student: {
      fullName: enrollment.profiles?.full_name ?? "",
      admissionNumber: enrollment.profiles?.admission_number ?? null,
      passportUrl,
    },
    class: { name: enrollment.classes?.name ?? "" },
    session: { name: enrollment.academic_sessions?.name ?? "" },
  });
}
