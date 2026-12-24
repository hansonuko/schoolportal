import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createSignedPhotoUrl } from "@/lib/documents/signed-photo";

// Thin data route — no PDF rendering here (Workers 10ms limit, see root
// CLAUDE.md #4). The client fetches this JSON and renders the PDF itself
// with @react-pdf/renderer. Access is enforced entirely by RLS on the
// underlying tables (student_class_enrollments/assessment_scores/
// affective_psychomotor_ratings already scope to is_super_admin() OR
// has_role_in_division() OR the owning student) — this route adds no
// authorization logic of its own.
export async function GET(request: NextRequest) {
  const enrollmentId = request.nextUrl.searchParams.get("enrollment_id");
  const termId = request.nextUrl.searchParams.get("term_id");

  if (!enrollmentId || !termId) {
    return NextResponse.json(
      { error: "enrollment_id and term_id are required" },
      { status: 400 },
    );
  }

  const supabase = await createClient();

  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select(
      "id, school_id, class_id, academic_session_id, stream, profiles(full_name, avatar_path, admission_number), classes(name, division_id, divisions(division_type)), academic_sessions(name)",
    )
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return NextResponse.json(
      { error: "Enrollment not found, or you don't have access to it" },
      { status: 404 },
    );
  }

  const { data: term } = await supabase
    .from("terms")
    .select("id, term_name")
    .eq("id", termId)
    .eq("academic_session_id", enrollment.academic_session_id)
    .single();

  if (!term) {
    return NextResponse.json(
      { error: "Term not found for this enrollment's session" },
      { status: 404 },
    );
  }

  const { data: school } = await supabase
    .from("schools")
    .select("name")
    .eq("id", enrollment.school_id)
    .single();

  const { data: scores } = await supabase
    .from("assessment_scores")
    .select("ca1, ca2, exam, total, subjects(name)")
    .eq("student_class_enrollment_id", enrollmentId)
    .eq("term_id", termId);

  const isSecondary = enrollment.classes?.divisions?.division_type === "secondary";

  let bands: { grade_label: string; min_score: number; max_score: number; remark: string | null }[] = [];
  if (isSecondary && enrollment.classes?.division_id) {
    const { data: gradingBands } = await supabase
      .from("grading_bands")
      .select("grade_label, min_score, max_score, remark")
      .eq("division_id", enrollment.classes.division_id)
      .order("min_score", { ascending: false });
    bands = gradingBands ?? [];
  }

  function gradeFor(total: number | null) {
    if (total === null) return null;
    return bands.find((b) => total >= b.min_score && total <= b.max_score) ?? null;
  }

  const subjects = (scores ?? [])
    .map((s) => {
      const band = isSecondary ? gradeFor(s.total) : null;
      return {
        name: s.subjects?.name ?? "",
        ca1: s.ca1,
        ca2: s.ca2,
        exam: s.exam,
        total: s.total,
        grade: band?.grade_label ?? null,
        remark: band?.remark ?? null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const studentTotal = subjects.reduce((sum, s) => sum + (s.total ?? 0), 0);
  const studentAverage = subjects.length ? studentTotal / subjects.length : null;

  // Position-in-class + class average: every other student enrolled in the
  // same class+session, ranked by summed subject totals for this term.
  const { data: classmates } = await supabase
    .from("student_class_enrollments")
    .select("id")
    .eq("class_id", enrollment.class_id)
    .eq("academic_session_id", enrollment.academic_session_id);

  const classmateIds = (classmates ?? []).map((c) => c.id);
  let positionLabel: string | null = null;
  let classAverage: number | null = null;

  if (classmateIds.length > 0) {
    const { data: allScores } = await supabase
      .from("assessment_scores")
      .select("student_class_enrollment_id, total")
      .in("student_class_enrollment_id", classmateIds)
      .eq("term_id", termId);

    const totalsByEnrollment = new Map<string, number>();
    for (const row of allScores ?? []) {
      totalsByEnrollment.set(
        row.student_class_enrollment_id,
        (totalsByEnrollment.get(row.student_class_enrollment_id) ?? 0) + (row.total ?? 0),
      );
    }

    if (totalsByEnrollment.size > 0) {
      const ranked = Array.from(totalsByEnrollment.entries()).sort((a, b) => b[1] - a[1]);
      const rank = ranked.findIndex(([id]) => id === enrollmentId);
      if (rank !== -1) {
        positionLabel = `${ordinal(rank + 1)} of ${ranked.length}`;
      }
      classAverage =
        Array.from(totalsByEnrollment.values()).reduce((a, b) => a + b, 0) / totalsByEnrollment.size;
    }
  }

  let ratings: { category: string; name: string; rating: string }[] = [];
  if (!isSecondary) {
    const { data: ratingRows } = await supabase
      .from("affective_psychomotor_ratings")
      .select("trait_category, trait_name, rating")
      .eq("student_class_enrollment_id", enrollmentId)
      .eq("term_id", termId);
    ratings = (ratingRows ?? []).map((r) => ({
      category: r.trait_category,
      name: r.trait_name,
      rating: r.rating,
    }));
  }

  const { data: attendanceRows } = await supabase
    .from("attendance_records")
    .select("status")
    .eq("student_class_enrollment_id", enrollmentId)
    .eq("term_id", termId);

  const attendance = {
    present: (attendanceRows ?? []).filter((a) => a.status === "present").length,
    absent: (attendanceRows ?? []).filter((a) => a.status === "absent").length,
    late: (attendanceRows ?? []).filter((a) => a.status === "late").length,
    excused: (attendanceRows ?? []).filter((a) => a.status === "excused").length,
  };
  const totalDaysRecorded = attendance.present + attendance.absent + attendance.late + attendance.excused;

  const passportUrl = await createSignedPhotoUrl(supabase, "avatars", enrollment.profiles?.avatar_path ?? null);

  return NextResponse.json({
    school: { name: school?.name ?? "" },
    student: {
      fullName: enrollment.profiles?.full_name ?? "",
      admissionNumber: enrollment.profiles?.admission_number ?? null,
      passportUrl,
    },
    class: {
      name: enrollment.classes?.name ?? "",
      isSecondary,
    },
    session: { name: enrollment.academic_sessions?.name ?? "" },
    term: { name: term.term_name },
    stream: enrollment.stream,
    subjects,
    ratings,
    summary: {
      studentTotal: subjects.length ? studentTotal : null,
      studentAverage,
      classAverage,
      position: positionLabel,
      remark: remarkFor(studentAverage),
    },
    attendance: { ...attendance, totalDaysRecorded },
    gradingBands: bands,
  });
}

function ordinal(n: number): string {
  const suffixes = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${suffixes[(v - 20) % 10] ?? suffixes[v] ?? suffixes[0]}`;
}

// Deterministic, computed from the average — not staff-entered. Avoids a
// whole new remarks table/write-workflow for a document that otherwise
// reads as complete without one.
function remarkFor(average: number | null): string {
  if (average === null) return "Not yet assessed this term.";
  if (average >= 75) return "Excellent performance — keep it up!";
  if (average >= 60) return "Very good performance. Well done.";
  if (average >= 50) return "Good performance, with room to improve.";
  if (average >= 40) return "Fair performance — more effort is needed.";
  return "Performance needs significant improvement. Please see the class teacher.";
}
