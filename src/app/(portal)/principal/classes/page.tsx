import { getCurrentUser } from "@/lib/auth/current-user";
import { resolveActiveDivisionId } from "@/lib/portal/active-division";
import { createClient } from "@/lib/supabase/server";
import { DivisionSwitcher } from "@/components/portal/division-switcher";
import { createClass } from "./actions";

export default async function ClassesPage({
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

  const { data: classes } = activeDivisionId
    ? await supabase
        .from("classes")
        .select("id, name, class_level")
        .eq("division_id", activeDivisionId)
        .order("class_level")
    : { data: null };

  return (
    <div className="space-y-6">
      {user.isSuperAdmin && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 p-4 shadow-lg backdrop-blur-lg">
          <span className="text-sm text-muted-foreground">Division:</span>
          <DivisionSwitcher
            divisions={divisions ?? []}
            activeDivisionId={activeDivisionId}
          />
        </div>
      )}

      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Classes
        </h2>
        <ul className="mt-3 divide-y divide-border">
          {classes?.length ? (
            classes.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <span className="text-foreground">{c.name}</span>
                <span className="flex items-center gap-3">
                  <span className="text-muted-foreground">
                    Level {c.class_level}
                  </span>
                  <a
                    href={`/principal/classes/${c.id}/subjects`}
                    className="text-brand-primary hover:underline"
                  >
                    Subjects
                  </a>
                  <a
                    href={`/principal/classes/${c.id}/students`}
                    className="text-brand-primary hover:underline"
                  >
                    Students
                  </a>
                  <a
                    href={`/principal/classes/${c.id}/attendance`}
                    className="text-brand-primary hover:underline"
                  >
                    Attendance
                  </a>
                  <a
                    href={`/principal/classes/${c.id}/edit`}
                    className="text-brand-primary hover:underline"
                  >
                    Edit
                  </a>
                  <a
                    href={`/principal/classes/${c.id}/delete`}
                    className="text-destructive hover:underline"
                  >
                    Delete
                  </a>
                </span>
              </li>
            ))
          ) : (
            <li className="py-2 text-sm text-muted-foreground">
              No classes yet.
            </li>
          )}
        </ul>
      </div>

      {activeDivisionId && (
        <form
          action={createClass}
          className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
        >
          <h2 className="font-display text-lg tracking-tight text-foreground">
            Add a class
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
              placeholder="Primary 2"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>
          <div>
            <label className="block text-sm text-muted-foreground">
              Class level (ordering)
            </label>
            <input
              name="class_level"
              type="number"
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Add class
          </button>
        </form>
      )}
    </div>
  );
}
