"use client";

import { useState } from "react";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SidebarNavContent } from "@/components/portal/sidebar-nav-content";
import type { CurrentUser } from "@/lib/auth/current-user";

export function PortalSidebar({
  schoolName,
  user,
}: {
  schoolName: string;
  user: CurrentUser;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "glass-panel sticky top-0 z-20 hidden h-screen shrink-0 flex-col rounded-none border-y-0 border-l-0 p-6 transition-[width] duration-200 lg:flex",
        collapsed ? "w-20" : "w-64",
      )}
    >
      {/* Nav content scrolls on its own — with several collapsible groups
          now possible (vs. just a single "Dashboard" link before), the
          full list can exceed viewport height, and the collapse button
          below must stay reachable regardless. */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNavContent schoolName={schoolName} user={user} collapsed={collapsed} />
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={() => setCollapsed((prev) => !prev)}
        className="mt-4 shrink-0 self-end text-muted-foreground"
      >
        {collapsed ? (
          <ChevronsRight className="size-4" />
        ) : (
          <ChevronsLeft className="size-4" />
        )}
      </Button>
    </aside>
  );
}
