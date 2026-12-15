"use client";

import { useEffect, useRef, useState } from "react";

// Client-enforced countdown: auto-submits the wrapped form at zero. The
// server doesn't reject a late submit (see submit_cbt_attempt's comment in
// the schema migration) — this is the only enforcement for a practice/mock
// tool, which is an accepted v1 limitation, not an oversight.
export function CbtCountdown({
  startedAt,
  durationMinutes,
  formId,
}: {
  startedAt: string;
  durationMinutes: number;
  formId: string;
}) {
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    const deadline = new Date(startedAt).getTime() + durationMinutes * 60_000;

    const tick = () => {
      const remaining = deadline - Date.now();
      setRemainingMs(remaining);
      if (remaining <= 0 && !submittedRef.current) {
        submittedRef.current = true;
        const form = document.getElementById(formId) as HTMLFormElement | null;
        form?.requestSubmit();
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startedAt, durationMinutes, formId]);

  if (remainingMs === null) {
    return (
      <div className="rounded-md border border-border bg-surface/60 px-3 py-2 text-sm font-medium text-foreground">
        Time remaining: —
      </div>
    );
  }

  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return (
    <div
      className={
        totalSeconds <= 60
          ? "rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
          : "rounded-md border border-border bg-surface/60 px-3 py-2 text-sm font-medium text-foreground"
      }
    >
      Time remaining: {minutes}:{String(seconds).padStart(2, "0")}
    </div>
  );
}
