import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { ListRow } from "@/components/portal/list-row";
import { RowActions, rowActionClassName } from "@/components/portal/row-actions";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { suspendUser, unsuspendUser } from "./actions";
import { ROLE_OPTIONS } from "./roles";

function roleLabel(role: string) {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;
}

export default async function SuperAdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, suspended_at, user_roles(role, divisions(name))")
    .order("full_name");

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
          <CardHeader className="flex items-center justify-between">
            <CardTitle>All users</CardTitle>
            <Button asChild>
              <a href="/super-admin/users/new">New user</a>
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {profiles?.length ? (
                profiles.map((p) => (
                  <ListRow key={p.id}>
                    <span className="text-foreground">
                      {p.full_name}{" "}
                      {p.suspended_at && (
                        <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                          Suspended
                        </span>
                      )}
                      <br />
                      <span className="text-sm text-muted-foreground">
                        {p.email} —{" "}
                        {(p.user_roles ?? [])
                          .map(
                            (r) =>
                              `${roleLabel(r.role)}${r.divisions?.name ? ` (${r.divisions.name})` : ""}`,
                          )
                          .join(", ") || "No role assigned"}
                      </span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <RowActions
                        actions={[{ href: `/super-admin/users/${p.id}/edit`, label: "Edit" }]}
                      />
                      {p.id !== user.id && (
                        <>
                          <form action={p.suspended_at ? unsuspendUser : suspendUser}>
                            <input type="hidden" name="profileId" value={p.id} />
                            <button type="submit" className={rowActionClassName()}>
                              {p.suspended_at ? "Unsuspend" : "Suspend"}
                            </button>
                          </form>
                          <RowActions
                            actions={[
                              {
                                href: `/super-admin/users/${p.id}/delete`,
                                label: "Delete",
                                variant: "destructive",
                              },
                            ]}
                          />
                        </>
                      )}
                    </div>
                  </ListRow>
                ))
              ) : (
                <li className="py-2 text-sm text-muted-foreground">No users yet.</li>
              )}
            </ul>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
