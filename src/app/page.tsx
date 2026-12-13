"use client";

import { motion } from "framer-motion";
import { brandingConfig } from "@/lib/branding.config";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-xl border border-border bg-surface/60 p-8 backdrop-blur-lg shadow-lg"
      >
        <h1 className="font-display text-3xl tracking-tight text-foreground">
          {brandingConfig.schoolName}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Phase 1 foundation — operating mode:{" "}
          <span className="text-brand-primary font-medium">
            {brandingConfig.operatingMode}
          </span>
        </p>
        <p className="mt-6 text-xs text-muted-foreground">
          Design tokens, branding config, and Framer Motion are wired. Portal
          and marketing route groups land in later phases.
        </p>
      </motion.div>
    </main>
  );
}
