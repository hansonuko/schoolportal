"use client";

import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

// A generated crest/monogram standing in for a real school photo/logo —
// there's no logo or photo-upload field anywhere in the schema yet
// (branding.config.ts's logo.light/dark paths don't resolve to real
// files), so this is an honest placeholder, not a fabricated photo.
export function SchoolCrest({
  size = "lg",
  className,
}: {
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <motion.div
      className={cn(
        "mx-auto flex items-center justify-center rounded-full bg-gradient-to-br from-brand-primary to-brand-accent shadow-lg",
        size === "lg" ? "size-20" : "size-16",
        className,
      )}
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      <GraduationCap
        className={size === "lg" ? "size-10" : "size-8"}
        style={{ color: "hsl(var(--brand-primary-foreground))" }}
        strokeWidth={1.5}
      />
    </motion.div>
  );
}
