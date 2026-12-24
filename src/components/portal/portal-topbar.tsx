"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Menu, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/portal/theme-toggle";
import { SignOutButton } from "@/components/portal/sign-out-button";
import { SidebarNavContent } from "@/components/portal/sidebar-nav-content";
import { easeOut, motionFast } from "@/components/portal/motion-tokens";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { CurrentUser } from "@/lib/auth/current-user";

export function PortalTopbar({
  schoolName,
  user,
}: {
  schoolName: string;
  user: CurrentUser;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const initial = user.fullName.trim().charAt(0).toUpperCase() || "?";

  return (
    <header className="glass-panel sticky top-0 z-10 flex items-center justify-between rounded-none border-x-0 border-t-0 px-4 py-3 lg:px-6">
      <div className="flex items-center gap-3 lg:hidden">
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <SheetContent side="left" className="glass-panel w-64 gap-0 overflow-y-auto p-6">
            <SheetHeader className="p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
            </SheetHeader>
            <SidebarNavContent
              schoolName={schoolName}
              user={user}
              onNavigate={() => setMobileNavOpen(false)}
            />
          </SheetContent>
        </Sheet>
        <span className="font-display text-base tracking-tight text-foreground">
          {schoolName}
        </span>
      </div>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger className="group rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: motionFast, ease: easeOut }}
            >
              <Avatar>
                {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.fullName} /> : null}
                <AvatarFallback className="bg-gradient-to-br from-brand-primary to-brand-accent font-semibold text-brand-primary-foreground">
                  {initial}
                </AvatarFallback>
              </Avatar>
            </motion.div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="bottom">
            <DropdownMenuLabel className="truncate">{user.fullName}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile" className="flex w-full items-center gap-2">
                <Settings className="size-4" />
                Profile settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <SignOutButton className="w-full text-left" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
