import { createClient } from "@/lib/supabase/server";
import { createUser } from "../actions";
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
import { ROLE_OPTIONS } from "../roles";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: divisions } = await supabase.from("divisions").select("id, name");

  return (
    <RevealGroup className="space-y-6">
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
            <CardTitle>New user</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createUser} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" name="fullName" required />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  name="role"
                  required
                  defaultValue={ROLE_OPTIONS[0].value}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="divisionId">
                  Division (required unless Super Admin or Parent)
                </Label>
                <select
                  id="divisionId"
                  name="divisionId"
                  defaultValue=""
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                >
                  <option value="">— None —</option>
                  {(divisions ?? []).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">
                  Password (optional — leave blank to send an invite email instead)
                </Label>
                <Input id="password" name="password" type="password" minLength={6} />
              </div>

              <p className="text-xs text-muted-foreground">
                Leave the password blank to send a Supabase Auth invite email
                to the address above instead — the account exists but has no
                password until the recipient follows that link. Set a
                password here to make the account usable immediately, with no
                email sent. Creating a student here only creates a login —
                enroll them into a class from Principal → Classes or the
                admissions flow.
              </p>

              <div className="flex gap-3">
                <Button type="submit">Create user</Button>
                <Button type="button" variant="outline" asChild>
                  <a href="/super-admin/users">Cancel</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
