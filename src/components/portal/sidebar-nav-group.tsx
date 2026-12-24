"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { isSectionActive, type NavGroup } from "@/lib/portal/nav-sections";

export function SidebarNavGroup({
  group,
  collapsed,
  onNavigate,
}: {
  group: NavGroup;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = isSectionActive(group, pathname);
  // `null` means "follow whichever route is active" — once the user
  // explicitly toggles, their choice wins until they navigate elsewhere
  // and this group is no longer the active one.
  const [manuallyOpen, setManuallyOpen] = useState<boolean | null>(null);
  const open = manuallyOpen ?? active;

  if (collapsed) {
    // No room to show children labels in icon-only mode — link straight to
    // the group's first child instead of trying to build a flyout menu.
    const first = group.children[0];
    return (
      <Link
        href={first.href}
        title={group.label}
        className={cn(
          "flex items-center justify-center rounded-lg px-0 py-2 text-sm font-medium transition-colors hover:text-brand-primary",
          active ? "text-brand-primary" : "text-muted-foreground",
        )}
      >
        <group.icon className="size-4 shrink-0" />
        <span className="sr-only">{group.label}</span>
      </Link>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setManuallyOpen(!open)}
        aria-expanded={open}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg px-1 py-2 text-sm font-medium transition-colors hover:text-brand-primary",
          active ? "text-brand-primary" : "text-muted-foreground",
        )}
      >
        <group.icon className="size-4 shrink-0" />
        <span className="flex-1 text-left">{group.label}</span>
        <ChevronDown
          className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-180")}
        />
      </button>

      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.18, ease: "easeInOut" }}
        className="overflow-hidden"
      >
        <div className="ml-[1.1rem] flex flex-col gap-0.5 border-l border-border py-1 pl-4">
          {group.children.map((child) => {
            const childActive = pathname === child.href || pathname.startsWith(`${child.href}/`);
            return (
              <Link
                key={child.href}
                href={child.href}
                onClick={onNavigate}
                className={cn(
                  "rounded-md px-1 py-1.5 text-sm transition-colors hover:text-brand-primary",
                  childActive ? "font-medium text-brand-primary" : "text-muted-foreground",
                )}
              >
                {child.label}
              </Link>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
