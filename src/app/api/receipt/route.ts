import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
      "id, paystack_reference, amount, status, paid_at, school_id, fee_structures(name, classes(name), terms(term_name, academic_sessions(name))), student_class_enrollments(profiles(full_name))",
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

  return NextResponse.json({
    school: { name: school?.name ?? "" },
    student: { fullName: payment.student_class_enrollments?.profiles?.full_name ?? "" },
    feeStructure: {
      name: payment.fee_structures?.name ?? "",
      className: payment.fee_structures?.classes?.name ?? "",
      termName: payment.fee_structures?.terms?.term_name ?? "",
      sessionName: payment.fee_structures?.terms?.academic_sessions?.name ?? "",
    },
    amount: payment.amount,
    reference: payment.paystack_reference,
    paidAt: payment.paid_at,
  });
}
