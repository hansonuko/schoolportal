"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  GraduationCap,
  Pencil,
  PenTool,
  Ruler,
} from "lucide-react";

// Shared hero backdrop for the public landing + login pages: slow-drifting
// gradient blobs plus a loose scatter of education-themed icons, all
// transform/opacity-only animation (10ms-CPU/3G-4G constraint, root
// CLAUDE.md #4). Fixed positions/durations, not randomized — this is a
// client component and Math.random() at render would mismatch between
// server and client hydration.
const FLOATING_ITEMS = [
  { Icon: BookOpen, top: "12%", left: "8%", size: 56, duration: 18, delay: 0, rotate: 8 },
  { Icon: PenTool, top: "68%", left: "6%", size: 40, duration: 14, delay: 1.2, rotate: -12 },
  { Icon: FlaskConical, top: "22%", left: "82%", size: 48, duration: 20, delay: 0.6, rotate: 10 },
  { Icon: Calculator, top: "78%", left: "80%", size: 44, duration: 16, delay: 2, rotate: -8 },
  { Icon: GraduationCap, top: "8%", left: "48%", size: 52, duration: 22, delay: 0.3, rotate: 6 },
  { Icon: Pencil, top: "50%", left: "90%", size: 36, duration: 13, delay: 1.6, rotate: -16 },
  { Icon: Ruler, top: "85%", left: "40%", size: 42, duration: 17, delay: 0.9, rotate: 14 },
  { Icon: Compass, top: "38%", left: "18%", size: 46, duration: 19, delay: 1.4, rotate: -10 },
] as const;

export function AnimatedBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        className="absolute size-[32rem] rounded-full blur-3xl"
        style={{ background: "hsl(var(--brand-primary) / 0.32)" }}
        animate={{
          x: ["-15%", "20%", "-15%"],
          y: ["-15%", "15%", "-15%"],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-0 top-1/3 size-[28rem] rounded-full blur-3xl"
        style={{ background: "hsl(var(--brand-accent) / 0.28)" }}
        animate={{
          x: ["8%", "-20%", "8%"],
          y: ["0%", "20%", "0%"],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 left-1/4 size-[24rem] rounded-full blur-3xl"
        style={{ background: "hsl(var(--brand-primary) / 0.2)" }}
        animate={{
          x: ["0%", "25%", "0%"],
          y: ["8%", "-15%", "8%"],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
      />

      {FLOATING_ITEMS.map(({ Icon, top, left, size, duration, delay, rotate }, i) => (
        <motion.div
          key={i}
          className="absolute text-brand-primary/[0.16] dark:text-brand-primary/[0.22]"
          style={{ top, left }}
          animate={{
            y: [0, -18, 0],
            x: [0, 10, 0],
            rotate: [0, rotate, 0],
          }}
          transition={{
            duration,
            delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Icon style={{ width: size, height: size }} strokeWidth={1.25} />
        </motion.div>
      ))}
    </div>
  );
}
