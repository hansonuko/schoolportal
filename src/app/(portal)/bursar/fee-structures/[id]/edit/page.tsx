import { createClient } from "@/lib/supabase/server";
import { updateFeeStructure } from "../../actions";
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

export default async function EditFeeStructurePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: feeStructure } = await supabase
    .from("fee_structures")
    .select("id, name, classes(name), terms(term_name, academic_sessions(name))")
    .eq("id", id)
    .single();

  if (!feeStructure) {
    return (
      <p className="p-8 text-sm text-muted-foreground">Fee structure not found.</p>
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
            <CardTitle>Edit fee structure</CardTitle>
            <p className="text-sm text-muted-foreground">
              {feeStructure.classes?.name} —{" "}
              {feeStructure.terms?.academic_sessions?.name}{" "}
              {feeStructure.terms?.term_name}
            </p>
          </CardHeader>
          <CardContent>
            <form action={updateFeeStructure} className="space-y-4">
              <input type="hidden" name="id" value={feeStructure.id} />
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  defaultValue={feeStructure.name}
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" asChild>
                  <a href="/bursar/fee-structures">Cancel</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
