"use client";

import { motion, type Variants } from "framer-motion";
import { easeLuxury, motionBase, staggerStep } from "@/components/portal/motion-tokens";

const groupVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: staggerStep },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: motionBase, ease: easeLuxury },
  },
};

// Transform/opacity only, per the 10ms-CPU/3G-4G constraint (root CLAUDE.md
// #4, frontend/CLAUDE.md design system section) — no layout-affecting
// properties animate.
export function RevealGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={groupVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}
