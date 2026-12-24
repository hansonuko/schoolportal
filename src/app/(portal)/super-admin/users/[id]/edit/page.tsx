import { createClient } from "@/lib/supabase/server";
import { updateUserProfile, resetPassword } from "../../actions";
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
import { ROLE_OPTIONS } from "../../roles";

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; passwordReset?: string }>;
}) {
  const { id } = await params;
  const { error, passwordReset } = await searchParams;

  const supabase = await createClient();
  const [{ data: profile }, { data: divisions }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, user_roles(role, division_id)")
      .eq("id", id)
      .single(),
    supabase.from("divisions").select("id, name"),
  ]);

  if (!profile) {
    return <p className="text-sm text-muted-foreground">User not found.</p>;
  }

  const currentRole = profile.user_roles?.[0];

  return (
    <RevealGroup className="space-y-6">
      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      {passwordReset && (
        <RevealItem>
          <p className="rounded-md border border-brand-primary bg-brand-primary/10 px-3 py-2 text-sm text-brand-primary">
            Password reset.
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Edit {profile.full_name}</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={updateUserProfile} className="space-y-4">
              <input type="hidden" name="profileId" value={profile.id} />
              <input type="hidden" name="currentEmail" value={profile.email} />

              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" name="fullName" required defaultValue={profile.full_name} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required defaultValue={profile.email} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  name="role"
                  required
                  defaultValue={currentRole?.role ?? ROLE_OPTIONS[0].value}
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
                  defaultValue={currentRole?.division_id ?? ""}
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

              <div className="flex gap-3">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" asChild>
                  <a href="/super-admin/users">Cancel</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Reset password</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={resetPassword} className="space-y-4">
              <input type="hidden" name="profileId" value={profile.id} />
              <div className="space-y-1.5">
                <Label htmlFor="newPassword">New password</Label>
                <Input id="newPassword" name="newPassword" type="password" required minLength={6} />
              </div>
              <p className="text-xs text-muted-foreground">
                Sets this account&apos;s password directly — no email is
                sent. Share the new password with the user yourself.
              </p>
              <Button type="submit" variant="outline">
                Reset password
              </Button>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
