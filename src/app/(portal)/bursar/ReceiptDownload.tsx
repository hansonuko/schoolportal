"use client";

import { useEffect, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { ReceiptDocument, type ReceiptData } from "./ReceiptDocument";

// Client-only: @react-pdf/renderer runs entirely in the browser — the PDF
// is built from JSON fetched off the thin /api/receipt route, never
// rendered server-side (Workers 10ms limit, root CLAUDE.md #4).
export function ReceiptDownload({ paymentId }: { paymentId: string }) {
  const [data, setData] = useState<ReceiptData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/receipt?payment_id=${paymentId}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to load receipt");
        return body as ReceiptData;
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [paymentId]);

  if (error) {
    return <span className="text-xs text-destructive">{error}</span>;
  }

  if (!data) {
    return <span className="text-xs text-muted-foreground">Loading…</span>;
  }

  return (
    <PDFDownloadLink
      document={<ReceiptDocument data={data} />}
      fileName={`${data.student.fullName.replace(/\s+/g, "_")}_${data.reference}_receipt.pdf`}
      className="text-brand-primary hover:underline"
    >
      {({ loading }) => (loading ? "Preparing…" : "Receipt")}
    </PDFDownloadLink>
  );
}
