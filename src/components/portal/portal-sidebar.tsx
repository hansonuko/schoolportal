"use client";

import { useState } from "react";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SidebarNavContent } from "@/components/portal/sidebar-nav-content";

export function PortalSidebar({ schoolName }: { schoolName: string }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "glass-panel sticky top-0 z-20 hidden h-screen shrink-0 flex-col justify-between rounded-none border-y-0 border-l-0 p-6 transition-[width] duration-200 lg:flex",
        collapsed ? "w-20" : "w-64",
      )}
    >
      <SidebarNavContent schoolName={schoolName} collapsed={collapsed} />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={() => setCollapsed((prev) => !prev)}
        className="self-end text-muted-foreground"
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
