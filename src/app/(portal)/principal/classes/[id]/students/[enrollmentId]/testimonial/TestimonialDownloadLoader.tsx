"use client";

import dynamic from "next/dynamic";

// next/dynamic's `ssr: false` is only allowed from inside a Client
// Component — this thin wrapper is that boundary, so the server-component
// page can still just import and render a component normally.
export const TestimonialDownload = dynamic(
  () => import("./TestimonialDownload").then((m) => m.TestimonialDownload),
  { ssr: false },
);
