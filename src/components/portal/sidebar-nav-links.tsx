import { LayoutDashboard } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface SidebarNavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const sidebarNavLinks: SidebarNavLink[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];
