"use client";

import { useEffect, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { AcceptanceFormDocument } from "./AcceptanceFormDocument";
import { AdmissionLetterDocument } from "./AdmissionLetterDocument";
import type { AdmissionDocumentData } from "./AdmissionDocumentData";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Client-only: @react-pdf/renderer runs entirely in the browser — both
// documents are built from the one JSON payload fetched off the thin
// /api/admission-documents route, never rendered server-side (Workers
// 10ms limit, root CLAUDE.md #4).
export function AdmissionDocumentsDownload({ applicationId }: { applicationId: string }) {
  const [data, setData] = useState<AdmissionDocumentData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/admission-documents?application_id=${applicationId}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to load admission documents");
        return body as AdmissionDocumentData;
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [applicationId]);

  if (error) {
    return (
      <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (!data) {
    return <p className="text-sm text-muted-foreground">Loading documents…</p>;
  }

  const fileBase = data.student.fullName.replace(/\s+/g, "_");

  return (
    <div className="flex flex-wrap gap-3">
      <PDFDownloadLink
        document={<AcceptanceFormDocument data={data} />}
        fileName={`${fileBase}_acceptance-form.pdf`}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        {({ loading }) => (loading ? "Preparing…" : "Download Acceptance Form")}
      </PDFDownloadLink>
      <PDFDownloadLink
        document={<AdmissionLetterDocument data={data} />}
        fileName={`${fileBase}_admission-letter.pdf`}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        {({ loading }) => (loading ? "Preparing…" : "Download Admission Letter")}
      </PDFDownloadLink>
    </div>
  );
}
