import { createClient } from "@/lib/supabase/server";
import { addFeeItem, removeFeeItem } from "./actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { ListRow } from "@/components/portal/list-row";
import { rowActionClassName } from "@/components/portal/row-actions";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function FeeStructureItemsPage({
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
    .select("id, name, school_id, division_id")
    .eq("id", id)
    .single();

  if (!feeStructure) {
    return (
      <p className="p-8 text-sm text-muted-foreground">Fee structure not found.</p>
    );
  }

  const { data: items } = await supabase
    .from("fee_structure_items")
    .select("id, name, amount")
    .eq("fee_structure_id", id)
    .order("name");

  const total = (items ?? []).reduce((sum, item) => sum + Number(item.amount), 0);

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
            <CardTitle>Items — {feeStructure.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {items?.length ? (
                items.map((item) => (
                  <ListRow key={item.id} className="text-foreground">
                    <span>
                      {item.name} — ₦{Number(item.amount).toLocaleString()}
                    </span>
                    <form action={removeFeeItem} className="contents">
                      <input type="hidden" name="feeStructureId" value={id} />
                      <input type="hidden" name="itemId" value={item.id} />
                      <button
                        type="submit"
                        className={rowActionClassName("destructive")}
                      >
                        Remove
                      </button>
                    </form>
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">
                  No items yet.
                </li>
              )}
            </ul>
            {items?.length ? (
              <p className="mt-3 text-sm font-medium text-foreground">
                Total: ₦{total.toLocaleString()}
              </p>
            ) : null}
          </CardContent>
        </GlassCard>
      </RevealItem>

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Add an item</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={addFeeItem} className="space-y-4">
              <input type="hidden" name="schoolId" value={feeStructure.school_id} />
              <input
                type="hidden"
                name="divisionId"
                value={feeStructure.division_id}
              />
              <input type="hidden" name="feeStructureId" value={id} />

              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" required placeholder="Tuition" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="amount">Amount (₦)</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <Button type="submit">Add</Button>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>

      <RevealItem>
        <a
          href="/bursar/fee-structures"
          className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
        >
          ← Back to fee structures
        </a>
      </RevealItem>
    </RevealGroup>
  );
}
