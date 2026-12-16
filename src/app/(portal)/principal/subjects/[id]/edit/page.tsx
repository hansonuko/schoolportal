import { createClient } from "@/lib/supabase/server";
import { updateSubject } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function EditSubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: subject } = await supabase
    .from("subjects")
    .select("id, name, code, is_core")
    .eq("id", id)
    .single();

  if (!subject) {
    return (
      <p className="p-8 text-sm text-muted-foreground">Subject not found.</p>
    );
  }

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
            <CardTitle>Edit subject</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={updateSubject} className="space-y-4">
              <input type="hidden" name="id" value={subject.id} />
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  defaultValue={subject.name}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="code">Code (optional)</Label>
                <Input id="code" name="code" defaultValue={subject.code ?? ""} />
              </div>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  name="is_core"
                  defaultChecked={subject.is_core}
                  className="rounded border-border"
                />
                Core subject
              </label>
              <div className="flex gap-3">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" asChild>
                  <a href="/principal/subjects">Cancel</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
