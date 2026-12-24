import { createClient } from "@/lib/supabase/server";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { ListRow } from "@/components/portal/list-row";
import { RowActions } from "@/components/portal/row-actions";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ approved?: string; rejected?: string }>;
}) {
  const { approved, rejected } = await searchParams;

  const supabase = await createClient();
  const { data: applications } = await supabase
    .from("admission_applications")
    .select(
      "id, student_full_name, guardian_full_name, status, submitted_at, classes(name), divisions(name)",
    )
    .order("submitted_at", { ascending: false });

  return (
    <RevealGroup className="space-y-6 p-8">
      {approved && (
        <RevealItem>
          <p className="rounded-md border border-brand-primary bg-brand-primary/10 px-3 py-2 text-sm text-brand-primary">
            Application approved — the student has been enrolled.
          </p>
        </RevealItem>
      )}

      {rejected && (
        <RevealItem>
          <p className="rounded-md border border-border bg-surface-muted px-3 py-2 text-sm text-muted-foreground">
            Application rejected.
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Admission applications</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {applications?.length ? (
                applications.map((a) => (
                  <ListRow key={a.id}>
                    <span className="text-foreground">
                      {a.student_full_name}{" "}
                      <span className="text-muted-foreground">
                        ({a.classes?.name}, {a.divisions?.name}) — guardian:{" "}
                        {a.guardian_full_name} —{" "}
                        {STATUS_LABEL[a.status] ?? a.status}
                      </span>
                    </span>
                    <RowActions
                      actions={[
                        { href: `/principal/admissions/${a.id}`, label: "Review" },
                      ]}
                    />
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No admission applications yet.
                </li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
