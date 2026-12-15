import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createFeeStructure } from "./actions";

export default async function FeeStructuresPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { division: requestedDivisionId, error } = await searchParams;

  const supabase = await createClient();
  const { data: divisions } = await supabase
    .from("divisions")
    .select("id, name, division_type");

  const activeDivisionId = resolveActiveDivisionId(
    user,
    divisions ?? [],
    requestedDivisionId,
  );

  const [{ data: classes }, { data: terms }, { data: feeStructures }] =
    activeDivisionId
      ? await Promise.all([
          supabase
            .from("classes")
            .select("id, name")
            .eq("division_id", activeDivisionId)
            .order("class_level"),
          supabase
            .from("terms")
            .select("id, term_name, is_current, academic_sessions(name)")
            .order("is_current", { ascending: false }),
          supabase
            .from("fee_structures")
            .select(
              "id, name, classes(name), terms(term_name, academic_sessions(name)), fee_structure_items(amount)",
            )
            .eq("division_id", activeDivisionId),
        ])
      : [{ data: null }, { data: null }, { data: null }];

  const canCreate = classes?.length && terms?.length;

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {user.isSuperAdmin && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 p-4 shadow-lg backdrop-blur-lg">
          <span className="text-sm text-muted-foreground">Division:</span>
          <DivisionSwitcher
            divisions={divisions ?? []}
            activeDivisionId={activeDivisionId}
          />
        </div>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Fee structures
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {feeStructures?.length ? (
            feeStructures.map((fs) => {
              const total = (fs.fee_structure_items ?? []).reduce(
                (sum, item) => sum + Number(item.amount),
                0,
              );
              return (
                <li
                  key={fs.id}
                  className="flex items-center justify-between py-2 text-sm text-foreground"
                >
                  <span>
                    {fs.name}{" "}
                    <span className="text-muted-foreground">
                      ({fs.classes?.name} — {fs.terms?.academic_sessions?.name}{" "}
                      {fs.terms?.term_name}, ₦{total.toLocaleString()})
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <a
                      href={`/bursar/fee-structures/${fs.id}/items`}
                      className="text-brand-primary hover:underline"
                    >
                      Items
                    </a>
                    <a
                      href={`/bursar/fee-structures/${fs.id}/overrides`}
                      className="text-brand-primary hover:underline"
                    >
                      Overrides
                    </a>
                    <a
                      href={`/bursar/fee-structures/${fs.id}/edit`}
                      className="text-muted-foreground hover:text-brand-primary hover:underline"
                    >
                      Edit
                    </a>
                    <a
                      href={`/bursar/fee-structures/${fs.id}/delete`}
                      className="text-destructive hover:underline"
                    >
                      Delete
                    </a>
                  </span>
                </li>
              );
            })
          ) : (
            <li className="py-2 text-sm text-muted-foreground">
              No fee structures yet.
            </li>
          )}
        </ul>
      </div>

      {canCreate ? (
        <form
          action={createFeeStructure}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Add a fee structure
          </h2>
          <input type="hidden" name="schoolId" value={user.schoolId} />
          <input type="hidden" name="divisionId" value={activeDivisionId} />

          <div>
            <label className="block text-sm text-muted-foreground">
              Name
            </label>
            <input
              name="name"
              required
              placeholder="Primary 1 First Term Fees"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Class
            </label>
            <select
              name="classId"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              {(classes ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Term
            </label>
            <select
              name="termId"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            >
              {(terms ?? []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.academic_sessions?.name} — {t.term_name}
                  {t.is_current ? " (current)" : ""}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Add
          </button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          {activeDivisionId
            ? "Add at least one class and term before creating a fee structure."
            : "No division available."}
        </p>
      )}
    </div>
  );
}
