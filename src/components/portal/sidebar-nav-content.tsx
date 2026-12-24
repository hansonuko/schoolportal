"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { sidebarNavLinks } from "@/components/portal/sidebar-nav-links";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export function SidebarNavContent({
  schoolName,
  collapsed = false,
  onNavigate,
}: {
  schoolName: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <RevealGroup className="flex flex-col gap-8">
      <RevealItem>
        <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.97 }}>
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className={cn(
              "font-display tracking-tight text-foreground",
              collapsed ? "text-sm" : "text-lg",
            )}
          >
            {collapsed ? schoolName.trim().charAt(0).toUpperCase() : schoolName}
          </Link>
        </motion.div>
      </RevealItem>

      <nav className="flex flex-col gap-1">
        {sidebarNavLinks.map((link) => (
          <RevealItem key={link.href}>
            <motion.div whileHover={{ x: 4 }} whileTap={{ scale: 0.97 }}>
              <Link
                href={link.href}
                onClick={onNavigate}
                title={collapsed ? link.label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-brand-primary",
                  collapsed ? "justify-center px-0" : "px-1",
                )}
              >
                <link.icon className="size-4 shrink-0" />
                <span className={cn(collapsed && "sr-only")}>{link.label}</span>
              </Link>
            </motion.div>
          </RevealItem>
        ))}
      </nav>
    </RevealGroup>
  );
}
