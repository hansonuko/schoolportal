"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface DivisionOption {
  id: string;
  name: string;
}

// Super Admin only — "view as division" is a UI filter on top of data the
// Super Admin's RLS policy already grants across both divisions. It is not
// an access-control mechanism; division-scoped roles get their division
// fixed by RLS instead (docs/BLUEPRINT.md §3).
export function DivisionSwitcher({
  divisions,
  activeDivisionId,
}: {
  divisions: DivisionOption[];
  activeDivisionId?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <select
      value={activeDivisionId}
      onChange={(event) => {
        const params = new URLSearchParams(searchParams);
        params.set("division", event.target.value);
        router.push(`?${params.toString()}`);
      }}
      className="rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground outline-none focus:border-brand-primary"
    >
      {divisions.map((division) => (
        <option key={division.id} value={division.id}>
          {division.name}
        </option>
      ))}
    </select>
  );
}
