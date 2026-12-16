import { createClient } from "@/lib/supabase/server";
import { deleteExam } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

export default async function DeleteCbtExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: exam } = await supabase
    .from("cbt_exams")
    .select("id, title")
    .eq("id", id)
    .single();

  if (!exam) {
    return <p className="p-8 text-sm text-muted-foreground">Exam not found.</p>;
  }

  const { count: attempts } = await supabase
    .from("cbt_attempts")
    .select("*", { count: "exact", head: true })
    .eq("exam_id", id);

  const impact = [
    { label: "student attempts (including scores)", count: attempts ?? 0 },
  ].filter((item) => item.count > 0);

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
            <CardTitle className="text-destructive">
              Delete &quot;{exam.title}&quot;?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {impact.length > 0 ? (
              <div className="text-sm text-foreground">
                <p>This will also permanently remove:</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  {impact.map((item) => (
                    <li key={item.label}>
                      {item.count} {item.label}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No student has attempted this exam yet.
              </p>
            )}

            <form action={deleteExam} className="flex gap-3">
              <input type="hidden" name="id" value={exam.id} />
              <Button type="button" variant="outline" asChild>
                <a href="/cbt/exams">Cancel</a>
              </Button>
              <Button type="submit" variant="destructive">
                Delete anyway
              </Button>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
