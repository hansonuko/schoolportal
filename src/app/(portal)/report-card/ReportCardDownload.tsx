"use client";

import { useEffect, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { ReportCardDocument, type ReportCardData } from "./ReportCardDocument";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { buttonVariants } from "@/components/ui/button";

// Client-only: @react-pdf/renderer runs entirely in the browser — the PDF
// is built from JSON fetched off the thin /api/report-card route, never
// rendered server-side (Workers 10ms limit, root CLAUDE.md #4).
export function ReportCardDownload({
  enrollmentId,
  termId,
}: {
  enrollmentId: string;
  termId: string;
}) {
  const [data, setData] = useState<ReportCardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Reset happens via the `key` prop at the call site (forces a remount
  // when enrollmentId/termId change) rather than resetting state here —
  // see https://react.dev/learn/you-might-not-need-an-effect#resetting-all-state-when-a-prop-changes
  useEffect(() => {
    fetch(
      `/api/report-card?enrollment_id=${enrollmentId}&term_id=${termId}`,
    )
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to load report card");
        return body as ReportCardData;
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [enrollmentId, termId]);

  if (error) {
    return (
      <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (!data) {
    return (
      <p className="text-sm text-muted-foreground">Loading report card…</p>
    );
  }

  return (
    <div className="space-y-4">
      <GlassCard className="overflow-x-auto">
        <CardContent>
          <h3 className="font-display text-lg tracking-tight text-foreground">
            {data.student.fullName} — {data.class.name} ({data.session.name},{" "}
            {data.term.name})
          </h3>
          <table className="mt-3 w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="text-muted-foreground">
                <th className="pb-2">Subject</th>
                <th className="pb-2">CA1</th>
                <th className="pb-2">CA2</th>
                <th className="pb-2">Exam</th>
                <th className="pb-2">Total</th>
                {data.class.isSecondary && <th className="pb-2">Grade</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.subjects.map((s) => (
                <tr key={s.name}>
                  <td className="py-1 text-foreground">{s.name}</td>
                  <td className="py-1">{s.ca1 ?? "-"}</td>
                  <td className="py-1">{s.ca2 ?? "-"}</td>
                  <td className="py-1">{s.exam ?? "-"}</td>
                  <td className="py-1">{s.total ?? "-"}</td>
                  {data.class.isSecondary && <td className="py-1">{s.grade ?? "-"}</td>}
                </tr>
              ))}
              {data.subjects.length === 0 && (
                <tr>
                  <td className="py-1 text-muted-foreground" colSpan={6}>
                    No scores recorded for this term yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </GlassCard>

      <PDFDownloadLink
        document={<ReportCardDocument data={data} />}
        fileName={`${data.student.fullName.replace(/\s+/g, "_")}_${data.term.name}_report-card.pdf`}
        className={buttonVariants()}
      >
        {({ loading }) => (loading ? "Preparing PDF…" : "Download PDF")}
      </PDFDownloadLink>
    </div>
  );
}
