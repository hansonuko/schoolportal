import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createSignedPhotoUrl } from "@/lib/documents/signed-photo";

// Thin data route — no PDF rendering here (Workers 10ms limit, root
// CLAUDE.md #4). Access is entirely RLS on leaving_testimonials
// (principal/super_admin in-division, or the testified student) — no
// authorization logic of its own.
export async function GET(request: NextRequest) {
  const profileId = request.nextUrl.searchParams.get("profile_id");

  if (!profileId) {
    return NextResponse.json({ error: "profile_id is required" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: testimonial } = await supabase
    .from("leaving_testimonials")
    .select("id, school_id, reason, note, issued_at, profiles!leaving_testimonials_profile_id_fkey(full_name, avatar_path, admission_number)")
    .eq("profile_id", profileId)
    .order("issued_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!testimonial) {
    return NextResponse.json(
      { error: "No testimonial has been issued for this student yet, or you don't have access to it" },
      { status: 404 },
    );
  }

  const { data: school } = await supabase
    .from("schools")
    .select("name")
    .eq("id", testimonial.school_id)
    .single();

  const { data: enrollments } = await supabase
    .from("student_class_enrollments")
    .select("classes(name, class_level), academic_sessions(name)")
    .eq("profile_id", profileId)
    .order("class_level", { referencedTable: "classes", ascending: true });

  const passportUrl = await createSignedPhotoUrl(supabase, "avatars", testimonial.profiles?.avatar_path ?? null);

  return NextResponse.json({
    school: { name: school?.name ?? "" },
    student: {
      fullName: testimonial.profiles?.full_name ?? "",
      admissionNumber: testimonial.profiles?.admission_number ?? null,
      passportUrl,
    },
    enrollmentHistory: (enrollments ?? []).map((e) => ({
      className: e.classes?.name ?? "",
      sessionName: e.academic_sessions?.name ?? "",
    })),
    reason: testimonial.reason,
    note: testimonial.note,
    issuedAt: testimonial.issued_at,
  });
}
