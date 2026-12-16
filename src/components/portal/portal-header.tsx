"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/portal/theme-toggle";
import { SignOutButton } from "@/components/portal/sign-out-button";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function PortalHeader({
  schoolName,
  fullName,
}: {
  schoolName: string;
  fullName: string;
}) {
  const initial = fullName.trim().charAt(0).toUpperCase() || "?";

  return (
    <header className="glass-panel sticky top-0 z-20 rounded-none border-x-0 border-t-0 px-6 py-3">
      <RevealGroup className="flex items-center justify-between">
        <RevealItem>
          <Link
            href="/dashboard"
            className="font-display text-lg tracking-tight text-foreground"
          >
            {schoolName}
          </Link>
        </RevealItem>

        <RevealItem className="flex items-center gap-2">
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar>
                <AvatarFallback>{initial}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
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
    </header>
  );
}
