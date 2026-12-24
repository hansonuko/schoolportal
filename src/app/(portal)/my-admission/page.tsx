import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { AdmissionDocumentsDownload } from "@/components/documents/AdmissionDocumentsDownloadLoader";

// Self-service: a newly admitted student downloads their own acceptance
// form/admission letter, resolved via the admission_applications_select_own
// RLS policy (20261224040000_student_documents_schema.sql) rather than any
// authorization logic in this page.
export default async function MyAdmissionPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: application } = await supabase
    .from("admission_applications")
    .select("id")
    .eq("resulting_profile_id", user.id)
    .eq("status", "approved")
    .maybeSingle();

  return (
    <RevealGroup className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealItem>
        <h1 className="font-display text-3xl tracking-tight text-foreground">
          My Admission Documents
        </h1>
      </RevealItem>

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Acceptance Form &amp; Admission Letter</CardTitle>
          </CardHeader>
          <CardContent>
            {application ? (
              <AdmissionDocumentsDownload applicationId={application.id} />
            ) : (
              <p className="text-sm text-muted-foreground">
                No admission application on record for this account.
              </p>
            )}
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
