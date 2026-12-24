import { PortalSidebar } from "@/components/portal/portal-sidebar";
import { PortalTopbar } from "@/components/portal/portal-topbar";
import type { CurrentUser } from "@/lib/auth/current-user";

export function PortalShell({
  schoolName,
  user,
  children,
}: {
  schoolName: string;
  user: CurrentUser;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full">
      <PortalSidebar schoolName={schoolName} user={user} />
      <div className="flex min-w-0 flex-1 flex-col">
        <PortalTopbar schoolName={schoolName} user={user} />
        <div className="min-w-0 flex-1 overflow-x-auto">{children}</div>
      </div>
    </div>
  );
}
