"use client";

import { useEffect, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { IdCardDocument, type IdCardData } from "./IdCardDocument";
import { admissionNumberQrDataUrl } from "@/lib/documents/qr";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { buttonVariants } from "@/components/ui/button";

// Client-only: both @react-pdf/renderer and QR generation run entirely in
// the browser — the card is built from JSON fetched off the thin
// /api/id-card route, never rendered server-side (Workers 10ms limit,
// root CLAUDE.md #4).
export function IdCardDownload({ enrollmentId }: { enrollmentId: string }) {
  const [data, setData] = useState<IdCardData | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/id-card?enrollment_id=${enrollmentId}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to load ID card");
        return body as IdCardData;
      })
      .then(async (d) => {
        setData(d);
        if (d.student.admissionNumber) {
          setQrDataUrl(await admissionNumberQrDataUrl(d.student.admissionNumber));
        }
      })
      .catch((err) => setError(err.message));
  }, [enrollmentId]);

  if (error) {
    return (
      <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (!data) {
    return <p className="text-sm text-muted-foreground">Loading ID card…</p>;
  }

  return (
    <div className="space-y-4">
      <GlassCard className="max-w-xs">
        <CardContent className="space-y-1 text-sm">
          <p className="font-display text-lg tracking-tight text-foreground">
            {data.student.fullName}
          </p>
          <p className="text-muted-foreground">
            {data.class.name} — {data.session.name}
          </p>
          <p className="text-muted-foreground">
            Admission No: {data.student.admissionNumber ?? "—"}
          </p>
        </CardContent>
      </GlassCard>

      <PDFDownloadLink
        document={<IdCardDocument data={data} qrDataUrl={qrDataUrl} />}
        fileName={`${data.student.fullName.replace(/\s+/g, "_")}_id-card.pdf`}
        className={buttonVariants()}
      >
        {({ loading }) => (loading ? "Preparing PDF…" : "Download ID Card")}
      </PDFDownloadLink>
    </div>
  );
}
