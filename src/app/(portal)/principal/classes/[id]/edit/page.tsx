import { createClient } from "@/lib/supabase/server";
import { updateClass } from "../../actions";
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

export default async function EditClassPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: klass } = await supabase
    .from("classes")
    .select("id, name, class_level")
    .eq("id", id)
    .single();

  if (!klass) {
    return <p className="p-8 text-sm text-muted-foreground">Class not found.</p>;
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
            <CardTitle>Edit class</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={updateClass} className="space-y-4">
              <input type="hidden" name="id" value={klass.id} />
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" required defaultValue={klass.name} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="class_level">Class level (ordering)</Label>
                <Input
                  id="class_level"
                  name="class_level"
                  type="number"
                  required
                  defaultValue={klass.class_level}
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" asChild>
                  <a href="/principal/classes">Cancel</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
