import { createClient } from "@/lib/supabase/server";
import { IdCardDownload } from "../IdCardDownloadLoader";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export default async function IdCardPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const { enrollmentId } = await params;

  const supabase = await createClient();
  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select("id, classes(name), profiles(full_name)")
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return (
      <main className="mx-auto max-w-2xl space-y-6 p-8">
        <p className="text-sm text-muted-foreground">
          ID card not found, or you don&apos;t have access to it.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealGroup className="space-y-6">
        <RevealItem>
          <h1 className="font-display text-3xl tracking-tight text-foreground">
            ID Card
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {enrollment.profiles?.full_name} — {enrollment.classes?.name}
          </p>
        </RevealItem>

        <RevealItem>
          <IdCardDownload enrollmentId={enrollmentId} />
        </RevealItem>
      </RevealGroup>
    </main>
  );
}
