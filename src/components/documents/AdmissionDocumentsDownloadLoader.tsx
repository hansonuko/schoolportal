"use client";

import dynamic from "next/dynamic";

// next/dynamic's `ssr: false` is only allowed from inside a Client
// Component — this thin wrapper is that boundary, so a server-component
// page can still just import and render this normally.
export const AdmissionDocumentsDownload = dynamic(
  () => import("./AdmissionDocumentsDownload").then((m) => m.AdmissionDocumentsDownload),
  { ssr: false },
);
