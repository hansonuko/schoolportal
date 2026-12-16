import { createClient } from "@/lib/supabase/server";
import { ReportCardDownload } from "../ReportCardDownloadLoader";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export default async function ReportCardPage({
  params,
  searchParams,
}: {
  params: Promise<{ enrollmentId: string }>;
  searchParams: Promise<{ term?: string }>;
}) {
  const { enrollmentId } = await params;
  const { term: requestedTermId } = await searchParams;

  const supabase = await createClient();
  const { data: enrollment } = await supabase
    .from("student_class_enrollments")
    .select("id, academic_session_id, classes(name), profiles(full_name)")
    .eq("id", enrollmentId)
    .single();

  if (!enrollment) {
    return (
      <main className="mx-auto max-w-2xl space-y-6 p-8">
        <p className="text-sm text-muted-foreground">
          Report card not found, or you don&apos;t have access to it.
        </p>
      </main>
    );
  }

  const { data: terms } = await supabase
    .from("terms")
    .select("id, term_name, is_current")
    .eq("academic_session_id", enrollment.academic_session_id)
    .order("term_name");

  const activeTermId =
    requestedTermId ?? terms?.find((t) => t.is_current)?.id ?? terms?.[0]?.id;

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealGroup className="space-y-6">
        <RevealItem>
          <h1 className="font-display text-3xl tracking-tight text-foreground">
            Report Card
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {enrollment.profiles?.full_name} — {enrollment.classes?.name}
          </p>
        </RevealItem>

        <RevealItem>
          {terms?.length ? (
            <nav className="flex flex-wrap gap-3 text-sm">
              {terms.map((t) => (
                <a
                  key={t.id}
                  href={`/report-card/${enrollmentId}?term=${t.id}`}
                  className={
                    t.id === activeTermId
                      ? "font-medium text-brand-primary"
                      : "text-muted-foreground hover:text-brand-primary"
                  }
                >
                  {t.term_name}
                  {t.is_current ? " (current)" : ""}
                </a>
              ))}
            </nav>
          ) : (
            <p className="text-sm text-muted-foreground">
              No terms set up for this academic session yet.
            </p>
          )}
        </RevealItem>

        {activeTermId && (
          <RevealItem>
            <ReportCardDownload
              key={activeTermId}
              enrollmentId={enrollmentId}
              termId={activeTermId}
            />
          </RevealItem>
        )}
      </RevealGroup>
    </main>
  );
}
