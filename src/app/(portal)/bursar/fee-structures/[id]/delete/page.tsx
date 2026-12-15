import { createClient } from "@/lib/supabase/server";
import { deleteFeeStructure } from "../../actions";

export default async function DeleteFeeStructurePage({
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
      <p className="text-sm text-muted-foreground">Fee structure not found.</p>
    );
  }

  const [items, overrides, payments] = await Promise.all([
    supabase
      .from("fee_structure_items")
      .select("*", { count: "exact", head: true })
      .eq("fee_structure_id", id),
    supabase
      .from("fee_overrides")
      .select("*", { count: "exact", head: true })
      .eq("fee_structure_id", id),
    supabase
      .from("payments")
      .select("*", { count: "exact", head: true })
      .eq("fee_structure_id", id),
  ]);

  const impact = [
    { label: "fee items", count: items.count ?? 0 },
    { label: "per-student overrides", count: overrides.count ?? 0 },
    { label: "recorded payments", count: payments.count ?? 0 },
  ].filter((item) => item.count > 0);

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-4 rounded-xl border border-destructive/50 bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Delete &quot;{feeStructure.name}&quot;?
        </h2>
        <p className="text-sm text-muted-foreground">
          {feeStructure.classes?.name} —{" "}
          {feeStructure.terms?.academic_sessions?.name}{" "}
          {feeStructure.terms?.term_name}
        </p>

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
            Nothing else depends on this fee structure.
          </p>
        )}

        <form action={deleteFeeStructure} className="flex gap-3">
          <input type="hidden" name="id" value={feeStructure.id} />
          <a
            href="/bursar/fee-structures"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
          <button
            type="submit"
            className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-50"
          >
            Delete anyway
          </button>
        </form>
      </div>
    </div>
  );
}
