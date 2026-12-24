import { PortalSidebar } from "@/components/portal/portal-sidebar";

export function PortalShell({
  schoolName,
  fullName,
  children,
}: {
  schoolName: string;
  fullName: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full">
      <PortalSidebar schoolName={schoolName} fullName={fullName} />
      <div className="min-w-0 flex-1 overflow-x-auto">{children}</div>
    </div>
  );
}
