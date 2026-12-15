import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import {
  disableSplitPayments,
  enableSplitPayments,
  saveSplitConfig,
} from "./actions";

const SPLIT_FLAG_KEY = "paystack_split_payments";

export default async function PaymentSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { error } = await searchParams;

  const supabase = await createClient();
  const [{ data: flag }, { data: splitConfig }] = await Promise.all([
    supabase
      .from("school_feature_flags")
      .select("enabled")
      .eq("school_id", user.schoolId)
      .eq("flag_key", SPLIT_FLAG_KEY)
      .maybeSingle(),
    supabase
      .from("paystack_split_configs")
      .select("subaccount_code, split_percentage")
      .eq("school_id", user.schoolId)
      .maybeSingle(),
  ]);

  const splitEnabled = flag?.enabled ?? false;

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Paystack split payments
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Optional — only schools that want an automatic bursar/proprietor
          revenue split need this. Everyone else can leave it off; payments
          work the same either way.
        </p>

        <form action={splitEnabled ? disableSplitPayments : enableSplitPayments} className="mt-4">
          <input type="hidden" name="schoolId" value={user.schoolId} />
          <button
            type="submit"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            {splitEnabled ? "Disable split payments" : "Enable split payments"}
          </button>
        </form>
      </div>

      {splitEnabled && (
        <form
          action={saveSplitConfig}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Split configuration
          </h2>
          <input type="hidden" name="schoolId" value={user.schoolId} />

          <div>
            <label className="block text-sm text-muted-foreground">
              Paystack subaccount code
            </label>
            <input
              name="subaccountCode"
              required
              defaultValue={splitConfig?.subaccount_code}
              placeholder="ACCT_xxxxxxxx"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">
              Split percentage to this subaccount
            </label>
            <input
              name="splitPercentage"
              type="number"
              min="0"
              max="100"
              step="0.01"
              required
              defaultValue={splitConfig?.split_percentage}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>

          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Save
          </button>
        </form>
      )}
    </div>
  );
}
