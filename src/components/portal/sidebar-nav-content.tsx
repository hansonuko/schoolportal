"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getNavSections, isNavGroup } from "@/lib/portal/nav-sections";
import type { CurrentUser } from "@/lib/auth/current-user";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { SidebarNavGroup } from "@/components/portal/sidebar-nav-group";

export function SidebarNavContent({
  schoolName,
  user,
  collapsed = false,
  onNavigate,
}: {
  schoolName: string;
  user: CurrentUser;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const sections = getNavSections(user);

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
        {sections.map((section) => {
          if (isNavGroup(section)) {
            return (
              <RevealItem key={section.label}>
                <SidebarNavGroup group={section} collapsed={collapsed} onNavigate={onNavigate} />
              </RevealItem>
            );
          }

          const active = pathname === section.href || pathname.startsWith(`${section.href}/`);

          return (
            <RevealItem key={section.href}>
              <motion.div whileHover={{ x: 4 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href={section.href}
                  onClick={onNavigate}
                  title={collapsed ? section.label : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg py-2 text-sm font-medium transition-colors hover:text-brand-primary",
                    active ? "text-brand-primary" : "text-muted-foreground",
                    collapsed ? "justify-center px-0" : "px-1",
                  )}
                >
                  <section.icon className="size-4 shrink-0" />
                  <span className={cn(collapsed && "sr-only")}>{section.label}</span>
                </Link>
              </motion.div>
            </RevealItem>
          );
        })}
      </nav>
    </RevealGroup>
  );
}
