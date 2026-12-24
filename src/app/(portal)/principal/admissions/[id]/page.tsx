import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { approveApplication, rejectApplication } from "../actions";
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
import { AdmissionDocumentsDownload } from "@/components/documents/AdmissionDocumentsDownloadLoader";

const STREAMS = [
  { value: "", label: "— none —" },
  { value: "science", label: "Science" },
  { value: "art", label: "Art" },
  { value: "commercial", label: "Commercial" },
];

export default async function AdmissionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: application } = await supabase
    .from("admission_applications")
    .select(
      "id, school_id, division_id, applying_for_class_id, student_full_name, student_date_of_birth, student_gender, previous_school, home_address, guardian_full_name, guardian_relationship, guardian_phone, guardian_email, passport_photo_path, status, rejection_reason, submitted_at, classes(name), divisions(name, division_type)",
    )
    .eq("id", id)
    .single();

  if (!application) {
    return <p className="p-8 text-sm text-muted-foreground">Application not found.</p>;
  }

  const [{ data: signedPhoto }, { data: classes }, { data: sessions }] =
    await Promise.all([
      supabase.storage
        .from("admission-photos")
        .createSignedUrl(application.passport_photo_path, 3600),
      supabase
        .from("classes")
        .select("id, name, class_level")
        .eq("division_id", application.division_id)
        .order("class_level"),
      supabase
        .from("academic_sessions")
        .select("id, name, is_current")
        .eq("school_id", application.school_id)
        .order("is_current", { ascending: false }),
    ]);

  const isSecondary = application.divisions?.division_type === "secondary";
  const isPending = application.status === "pending";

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
            <CardTitle>{application.student_full_name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {signedPhoto?.signedUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- Supabase signed URL, not a static asset next/image can optimize.
              <img
                src={signedPhoto.signedUrl}
                alt={`${application.student_full_name}'s passport photograph`}
                className="h-32 w-32 rounded-md border border-border object-cover"
              />
            )}

            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Applying for</dt>
                <dd className="text-foreground">
                  {application.classes?.name} ({application.divisions?.name})
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="text-foreground">{application.status}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Date of birth</dt>
                <dd className="text-foreground">{application.student_date_of_birth}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Gender</dt>
                <dd className="text-foreground">{application.student_gender}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Previous school</dt>
                <dd className="text-foreground">{application.previous_school || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Home address</dt>
                <dd className="text-foreground">{application.home_address}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Guardian</dt>
                <dd className="text-foreground">
                  {application.guardian_full_name} ({application.guardian_relationship})
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Guardian phone</dt>
                <dd className="text-foreground">{application.guardian_phone}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Guardian email</dt>
                <dd className="text-foreground">{application.guardian_email}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Submitted</dt>
                <dd className="text-foreground">
                  {new Date(application.submitted_at).toLocaleString()}
                </dd>
              </div>
              {application.status === "rejected" && application.rejection_reason && (
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Rejection reason</dt>
                  <dd className="text-foreground">{application.rejection_reason}</dd>
                </div>
              )}
            </dl>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {application.status === "approved" && (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <AdmissionDocumentsDownload applicationId={application.id} />
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}

      {isPending && (
        <>
          <RevealItem>
            <GlassCard>
              <CardHeader>
                <CardTitle>Approve &amp; enroll</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={approveApplication} className="space-y-4">
                  <input type="hidden" name="applicationId" value={application.id} />

                  <div className="space-y-1.5">
                    <Label htmlFor="targetClassId">Class</Label>
                    <select
                      id="targetClassId"
                      name="targetClassId"
                      required
                      defaultValue={application.applying_for_class_id}
                      className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                    >
                      {(classes ?? []).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="academicSessionId">Academic session</Label>
                    <select
                      id="academicSessionId"
                      name="academicSessionId"
                      required
                      defaultValue={sessions?.find((s) => s.is_current)?.id}
                      className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                    >
                      {(sessions ?? []).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                          {s.is_current ? " (current)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isSecondary && (
                    <div className="space-y-1.5">
                      <Label htmlFor="stream">Stream (Senior Secondary only)</Label>
                      <select
                        id="stream"
                        name="stream"
                        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                      >
                        {STREAMS.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <Button type="submit">Approve &amp; enroll</Button>
                </form>
              </CardContent>
            </GlassCard>
          </RevealItem>

          <RevealItem>
            <GlassCard>
              <CardHeader>
                <CardTitle>Reject</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={rejectApplication} className="space-y-4">
                  <input type="hidden" name="applicationId" value={application.id} />
                  <div className="space-y-1.5">
                    <Label htmlFor="rejectionReason">Reason</Label>
                    <Textarea id="rejectionReason" name="rejectionReason" rows={2} required />
                  </div>
                  <Button type="submit" variant="destructive">
                    Reject application
                  </Button>
                </form>
              </CardContent>
            </GlassCard>
          </RevealItem>
        </>
      )}

      <RevealItem>
        <Link
          href="/principal/admissions"
          className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
        >
          ← Back to admissions
        </Link>
      </RevealItem>
    </RevealGroup>
  );
}
