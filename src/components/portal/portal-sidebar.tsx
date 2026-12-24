"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { LayoutDashboard } from "lucide-react";
import { ThemeToggle } from "@/components/portal/theme-toggle";
import { SignOutButton } from "@/components/portal/sign-out-button";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { easeOut, motionFast } from "@/components/portal/motion-tokens";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function PortalSidebar({
  schoolName,
  fullName,
}: {
  schoolName: string;
  fullName: string;
}) {
  const initial = fullName.trim().charAt(0).toUpperCase() || "?";

  return (
    <aside className="glass-panel sticky top-0 z-20 flex h-screen w-64 shrink-0 flex-col justify-between rounded-none border-y-0 border-l-0 p-6">
      <RevealGroup className="flex flex-col gap-8">
        <RevealItem>
          <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/dashboard"
              className="font-display text-lg tracking-tight text-foreground"
            >
              {schoolName}
            </Link>
          </motion.div>
        </RevealItem>

        <RevealItem>
          <motion.div whileHover={{ x: 4 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-brand-primary"
            >
              <LayoutDashboard className="size-4" />
              Dashboard
            </Link>
          </motion.div>
        </RevealItem>
      </RevealGroup>

      <RevealGroup className="flex flex-col gap-4">
        <RevealItem>
          <ThemeToggle />
        </RevealItem>

        <RevealItem>
          <DropdownMenu>
            <DropdownMenuTrigger className="group flex w-full items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <motion.div
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: motionFast, ease: easeOut }}
                className="flex items-center gap-3"
              >
                <Avatar size="lg">
                  <AvatarFallback className="bg-gradient-to-br from-brand-primary to-brand-accent font-semibold text-brand-primary-foreground">
                    {initial}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate text-sm font-medium text-foreground">
                  {fullName}
                </span>
              </motion.div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="top">
              <DropdownMenuLabel className="truncate">
                {fullName}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <SignOutButton className="w-full text-left" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </RevealItem>
      </RevealGroup>
    </aside>
  );
}
