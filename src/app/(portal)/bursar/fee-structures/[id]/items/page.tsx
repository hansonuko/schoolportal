import { createClient } from "@/lib/supabase/server";
import { addFeeItem, removeFeeItem } from "./actions";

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
      <p className="text-sm text-muted-foreground">Fee structure not found.</p>
    );
  }

  const { data: items } = await supabase
    .from("fee_structure_items")
    .select("id, name, amount")
    .eq("fee_structure_id", id)
    .order("name");

  const total = (items ?? []).reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Items — {feeStructure.name}
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {items?.length ? (
            items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-2 text-sm text-foreground"
              >
                <span>
                  {item.name} — ₦{Number(item.amount).toLocaleString()}
                </span>
                <form action={removeFeeItem}>
                  <input type="hidden" name="feeStructureId" value={id} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <button
                    type="submit"
                    className="text-destructive hover:underline"
                  >
                    Remove
                  </button>
                </form>
              </li>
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
      </div>

      <form
        action={addFeeItem}
        className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
      >
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Add an item
        </h2>
        <input type="hidden" name="schoolId" value={feeStructure.school_id} />
        <input type="hidden" name="divisionId" value={feeStructure.division_id} />
        <input type="hidden" name="feeStructureId" value={id} />

        <div>
          <label className="block text-sm text-muted-foreground">Name</label>
          <input
            name="name"
            required
            placeholder="Tuition"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          />
        </div>

        <div>
          <label className="block text-sm text-muted-foreground">
            Amount (₦)
          </label>
          <input
            name="amount"
            type="number"
            min="0"
            step="0.01"
            required
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          />
        </div>

        <button
          type="submit"
          className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
        >
          Add
        </button>
      </form>

      <a
        href="/bursar/fee-structures"
        className="inline-block text-sm text-muted-foreground hover:text-brand-primary"
      >
        ← Back to fee structures
      </a>
    </div>
  );
}
