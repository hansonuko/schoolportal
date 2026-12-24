import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createSignedPhotoUrl } from "@/lib/documents/signed-photo";

// Thin data route — no PDF rendering here (Workers 10ms limit, root
// CLAUDE.md #4). The client fetches this JSON and renders the PDF itself
// with @react-pdf/renderer, same pattern as /api/report-card. Access is
// enforced entirely by RLS on `payments` (bursar/super_admin in-division,
// or the owning student) — this route adds no authorization logic of its
// own.
export async function GET(request: NextRequest) {
  const paymentId = request.nextUrl.searchParams.get("payment_id");

  if (!paymentId) {
    return NextResponse.json({ error: "payment_id is required" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: payment } = await supabase
    .from("payments")
    .select(
      "id, paystack_reference, amount, status, paid_at, school_id, student_class_enrollment_id, fee_structure_id, fee_structures(name, classes(name), terms(term_name, academic_sessions(name)), fee_structure_items(name, amount)), student_class_enrollments(profiles(full_name, avatar_path, admission_number))",
    )
    .eq("id", paymentId)
    .single();

  if (!payment || payment.status !== "success") {
    return NextResponse.json(
      { error: "Receipt not found, not accessible, or not yet paid" },
      { status: 404 },
    );
  }

  const { data: school } = await supabase
    .from("schools")
    .select("name")
    .eq("id", payment.school_id)
    .single();

  const { data: override } = await supabase
    .from("fee_overrides")
    .select("adjusted_total")
    .eq("student_class_enrollment_id", payment.student_class_enrollment_id)
    .eq("fee_structure_id", payment.fee_structure_id)
    .maybeSingle();

  const items = (payment.fee_structures?.fee_structure_items ?? []).map((i) => ({
    name: i.name,
    amount: Number(i.amount),
  }));
  const itemsTotal = items.reduce((sum, i) => sum + i.amount, 0);
  const totalOwed = override ? Number(override.adjusted_total) : itemsTotal;

  const { data: priorSuccessfulPayments } = await supabase
    .from("payments")
    .select("amount")
    .eq("student_class_enrollment_id", payment.student_class_enrollment_id)
    .eq("fee_structure_id", payment.fee_structure_id)
    .eq("status", "success");

  const totalPaid = (priorSuccessfulPayments ?? []).reduce((sum, p) => sum + Number(p.amount), 0);
  const outstandingBalance = Math.max(0, totalOwed - totalPaid);

  const passportUrl = await createSignedPhotoUrl(
    supabase,
    "avatars",
    payment.student_class_enrollments?.profiles?.avatar_path ?? null,
  );

  return NextResponse.json({
    school: { name: school?.name ?? "" },
    student: {
      fullName: payment.student_class_enrollments?.profiles?.full_name ?? "",
      admissionNumber: payment.student_class_enrollments?.profiles?.admission_number ?? null,
      passportUrl,
    },
    feeStructure: {
      name: payment.fee_structures?.name ?? "",
      className: payment.fee_structures?.classes?.name ?? "",
      termName: payment.fee_structures?.terms?.term_name ?? "",
      sessionName: payment.fee_structures?.terms?.academic_sessions?.name ?? "",
    },
    items,
    isOverride: Boolean(override),
    totalOwed,
    amount: payment.amount,
    outstandingBalance,
    reference: payment.paystack_reference,
    paidAt: payment.paid_at,
  });
}
