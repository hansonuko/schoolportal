import type { CurrentUser } from "@/lib/auth/current-user";

// Super Admin resolves the active division from the `?division=` URL state
// (view-as-division is a UI filter, not an access-control mechanism); every
// other role gets it fixed from their own division-scoped user_roles row.
// See docs/BLUEPRINT.md §3 and docs/SECURITY.md §5.
export function resolveActiveDivisionId(
  user: CurrentUser,
  divisions: { id: string }[],
  requestedDivisionId: string | undefined,
): string | undefined {
  if (user.isSuperAdmin) {
    return requestedDivisionId ?? divisions[0]?.id;
  }
  return user.roles.find((r) => r.divisionId)?.divisionId ?? undefined;
}
