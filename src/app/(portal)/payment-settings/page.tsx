import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import {
  disableSplitPayments,
  enableSplitPayments,
  saveSplitConfig,
} from "./actions";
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
            <CardTitle>Paystack split payments</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Optional — only schools that want an automatic bursar/proprietor
              revenue split need this. Everyone else can leave it off;
              payments work the same either way.
            </p>
          </CardHeader>
          <CardContent>
            <form
              action={splitEnabled ? disableSplitPayments : enableSplitPayments}
            >
              <input type="hidden" name="schoolId" value={user.schoolId} />
              <Button type="submit" variant="outline">
                {splitEnabled ? "Disable split payments" : "Enable split payments"}
              </Button>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {splitEnabled && (
        <RevealItem>
          <GlassCard>
            <CardHeader>
              <CardTitle>Split configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={saveSplitConfig} className="space-y-4">
                <input type="hidden" name="schoolId" value={user.schoolId} />

                <div className="space-y-1.5">
                  <Label htmlFor="subaccountCode">
                    Paystack subaccount code
                  </Label>
                  <Input
                    id="subaccountCode"
                    name="subaccountCode"
                    required
                    defaultValue={splitConfig?.subaccount_code}
                    placeholder="ACCT_xxxxxxxx"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="splitPercentage">
                    Split percentage to this subaccount
                  </Label>
                  <Input
                    id="splitPercentage"
                    name="splitPercentage"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    required
                    defaultValue={splitConfig?.split_percentage}
                  />
                </div>

                <Button type="submit">Save</Button>
              </form>
            </CardContent>
          </GlassCard>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
