"use client";

import { motion } from "framer-motion";

// Decorative only — a slow-drifting gradient backdrop for the public
// landing page. Transform/opacity-only animation (10ms-CPU/3G-4G
// constraint, root CLAUDE.md #4). Colocated here rather than in
// src/components/portal/ since it's a one-off hero treatment, not a
// shared design-system primitive.
export function AnimatedBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        className="absolute size-[32rem] rounded-full blur-3xl"
        style={{ background: "hsl(var(--brand-primary) / 0.28)" }}
        initial={{ x: "-10%", y: "-10%" }}
        animate={{
          x: ["-10%", "15%", "-10%"],
          y: ["-10%", "10%", "-10%"],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-0 top-1/3 size-[28rem] rounded-full blur-3xl"
        style={{ background: "hsl(var(--brand-accent) / 0.24)" }}
        animate={{
          x: ["5%", "-15%", "5%"],
          y: ["0%", "15%", "0%"],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 left-1/4 size-[24rem] rounded-full blur-3xl"
        style={{ background: "hsl(var(--brand-primary) / 0.16)" }}
        animate={{
          x: ["0%", "20%", "0%"],
          y: ["5%", "-10%", "5%"],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
