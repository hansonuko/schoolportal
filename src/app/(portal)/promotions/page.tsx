import { getCurrentUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { promoteStudents } from "./actions";

export default async function PromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { from: fromId, to: toId, error } = await searchParams;

  const supabase = await createClient();
  const { data: school } = await supabase
    .from("schools")
    .select("operating_mode")
    .eq("id", user.schoolId)
    .single();

  if (school?.operating_mode !== "dual") {
    return (
      <p className="text-sm text-muted-foreground">
        This install is not in dual mode — there&apos;s no Secondary division
        for Primary 6 pupils to promote into.
      </p>
    );
  }

  const { data: divisions } = await supabase
    .from("divisions")
    .select("id, division_type")
    .eq("school_id", user.schoolId);

  const nurseryPrimaryDivisionId = divisions?.find(
    (d) => d.division_type === "nursery_primary",
  )?.id;
  const secondaryDivisionId = divisions?.find(
    (d) => d.division_type === "secondary",
  )?.id;

  if (!nurseryPrimaryDivisionId || !secondaryDivisionId) {
    return (
      <p className="text-sm text-muted-foreground">
        Both a Nursery &amp; Primary and a Secondary division are required
        for this handoff.
      </p>
    );
  }

  const [{ data: primarySixCandidates }, { data: jss1Candidates }, { data: sessions }] =
    await Promise.all([
      supabase
        .from("classes")
        .select("id, name, class_level")
        .eq("division_id", nurseryPrimaryDivisionId)
        .order("class_level", { ascending: false })
        .limit(1),
      supabase
        .from("classes")
        .select("id, name, class_level")
        .eq("division_id", secondaryDivisionId)
        .order("class_level", { ascending: true })
        .limit(1),
      supabase
        .from("academic_sessions")
        .select("id, name, is_current")
        .eq("school_id", user.schoolId)
        .order("created_at", { ascending: true }),
    ]);

  const primarySix = primarySixCandidates?.[0];
  const jss1 = jss1Candidates?.[0];

  if (!primarySix || !jss1) {
    return (
      <p className="text-sm text-muted-foreground">
        Both divisions need at least one class before promotions can run.
      </p>
    );
  }

  const selectedFrom = fromId ?? sessions?.find((s) => s.is_current)?.id;
  const selectedTo = toId;

  const { data: roster } = selectedFrom
    ? await supabase
        .from("student_class_enrollments")
        .select("id, profile_id, profiles(full_name)")
        .eq("class_id", primarySix.id)
        .eq("academic_session_id", selectedFrom)
    : { data: null };

  const rosterIds = (roster ?? []).map((r) => r.id);
  const { data: alreadyPromoted } = rosterIds.length
    ? await supabase
        .from("promotions")
        .select("from_enrollment_id, created_at")
        .in("from_enrollment_id", rosterIds)
    : { data: [] as { from_enrollment_id: string; created_at: string }[] };

  const promotedByEnrollment = new Map(
    (alreadyPromoted ?? []).map((p) => [p.from_enrollment_id, p.created_at]),
  );
  const pendingRoster = (roster ?? []).filter(
    (r) => !promotedByEnrollment.has(r.id),
  );

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Promotes {primarySix.name} pupils (Nursery &amp; Primary) into{" "}
        {jss1.name} (Secondary) — an audited, one-way transfer. Existing{" "}
        {primarySix.name} enrollment records are kept for historical report
        cards; this creates a new enrollment in the destination class and
        session.
      </p>

      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <form
        method="get"
        className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
      >
        <div>
          <label className="block text-sm text-muted-foreground">
            From session ({primarySix.name})
          </label>
          <select
            name="from"
            defaultValue={selectedFrom}
            className="mt-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          >
            {(sessions ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.is_current ? " (current)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-muted-foreground">
            To session ({jss1.name})
          </label>
          <select
            name="to"
            defaultValue={selectedTo}
            className="mt-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          >
            <option value="">— choose —</option>
            {(sessions ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.is_current ? " (current)" : ""}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
        >
          Load roster
        </button>
      </form>

      {selectedFrom && selectedTo && selectedFrom === selectedTo && (
        <p className="text-sm text-destructive">
          From and To sessions must be different.
        </p>
      )}

      {selectedFrom && selectedTo && selectedFrom !== selectedTo && (
        <div className="rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg">
          <h2 className="font-display text-lg tracking-tight text-foreground">
            {primarySix.name} roster
          </h2>
          {roster?.length ? (
            <form action={promoteStudents} className="mt-3 space-y-4">
              <input type="hidden" name="school_id" value={user.schoolId} />
              <input
                type="hidden"
                name="to_division_id"
                value={secondaryDivisionId}
              />
              <input type="hidden" name="to_class_id" value={jss1.id} />
              <input
                type="hidden"
                name="from_academic_session_id"
                value={selectedFrom}
              />
              <input
                type="hidden"
                name="to_academic_session_id"
                value={selectedTo}
              />

              <ul className="divide-y divide-border">
                {roster.map((r) => {
                  const promotedAt = promotedByEnrollment.get(r.id);
                  return (
                    <li
                      key={r.id}
                      className="flex items-center gap-3 py-2 text-sm text-foreground"
                    >
                      {promotedAt ? (
                        <span className="text-muted-foreground">
                          {r.profiles?.full_name} — already promoted (
                          {new Date(promotedAt).toLocaleDateString()})
                        </span>
                      ) : (
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            name="enrollment_ids"
                            value={r.id}
                            defaultChecked
                          />
                          {r.profiles?.full_name}
                        </label>
                      )}
                    </li>
                  );
                })}
              </ul>

              {pendingRoster.length > 0 ? (
                <button
                  type="submit"
                  className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
                >
                  Promote selected to {jss1.name}
                </button>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Every pupil in this roster has already been promoted.
                </p>
              )}
            </form>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              No pupils enrolled in {primarySix.name} for this session.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
