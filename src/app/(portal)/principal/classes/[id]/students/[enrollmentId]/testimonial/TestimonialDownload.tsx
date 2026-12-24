"use client";

import { useEffect, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { TestimonialDocument, type TestimonialData } from "./TestimonialDocument";
import { buttonVariants } from "@/components/ui/button";

// Client-only: @react-pdf/renderer runs entirely in the browser — the PDF
// is built from JSON fetched off the thin /api/testimonial route, never
// rendered server-side (Workers 10ms limit, root CLAUDE.md #4).
export function TestimonialDownload({ profileId }: { profileId: string }) {
  const [data, setData] = useState<TestimonialData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/testimonial?profile_id=${profileId}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Failed to load testimonial");
        return body as TestimonialData;
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [profileId]);

  if (error) {
    return (
      <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (!data) {
    return <p className="text-sm text-muted-foreground">Loading testimonial…</p>;
  }

  return (
    <PDFDownloadLink
      document={<TestimonialDocument data={data} />}
      fileName={`${data.student.fullName.replace(/\s+/g, "_")}_testimonial.pdf`}
      className={buttonVariants()}
    >
      {({ loading }) => (loading ? "Preparing PDF…" : "Download Testimonial")}
    </PDFDownloadLink>
  );
}
