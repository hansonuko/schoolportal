import { createClient } from "@/lib/supabase/server";
import { issueTestimonial } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TestimonialDownload } from "./TestimonialDownloadLoader";

const REASONS = [
  { value: "graduated", label: "Graduated" },
  { value: "transferred", label: "Transferred" },
  { value: "withdrawn", label: "Withdrawn" },
];

export default async function TestimonialPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; enrollmentId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id, enrollmentId } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select("id, profile_id, profiles(full_name)")
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return <p className="p-8 text-sm text-muted-foreground">Enrollment not found.</p>;
  }

  // leaving_testimonials is immutable (insert/select only, no update/delete
  // — same convention as promotions) so a prior issuance is the one and
  // only record; this page becomes a download once one exists.
  const { data: existing } = await supabase
    .from("leaving_testimonials")
    .select("id")
    .eq("profile_id", enrollment.profile_id)
    .maybeSingle();

  return (
    <RevealGroup className="space-y-6 p-8">
      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Testimonial — {enrollment.profiles?.full_name}</CardTitle>
          </CardHeader>
          <CardContent>
            {existing ? (
              <TestimonialDownload profileId={enrollment.profile_id} />
            ) : (
              <form action={issueTestimonial} className="space-y-4">
                <input type="hidden" name="enrollmentId" value={enrollmentId} />
                <input type="hidden" name="classId" value={id} />

                <div className="space-y-1.5">
                  <Label htmlFor="reason">Reason for leaving</Label>
                  <select
                    id="reason"
                    name="reason"
                    required
                    defaultValue=""
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    <option value="" disabled>Select</option>
                    {REASONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="note">Additional note (optional)</Label>
                  <Textarea id="note" name="note" rows={3} />
                </div>

                <p className="text-xs text-muted-foreground">
                  This creates a permanent record — a testimonial cannot be edited
                  or withdrawn once issued, only reprinted.
                </p>

                <Button type="submit">Issue testimonial</Button>
              </form>
            )}
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
