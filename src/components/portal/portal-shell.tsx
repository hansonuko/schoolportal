import { PortalSidebar } from "@/components/portal/portal-sidebar";
import { PortalTopbar } from "@/components/portal/portal-topbar";

export function PortalShell({
  schoolName,
  fullName,
  avatarUrl,
  children,
}: {
  schoolName: string;
  fullName: string;
  avatarUrl: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full">
      <PortalSidebar schoolName={schoolName} />
      <div className="flex min-w-0 flex-1 flex-col">
        <PortalTopbar schoolName={schoolName} fullName={fullName} avatarUrl={avatarUrl} />
        <div className="min-w-0 flex-1 overflow-x-auto">{children}</div>
      </div>
    </div>
  );
}
