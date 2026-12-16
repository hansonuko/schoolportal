import { PortalHeader } from "@/components/portal/portal-header";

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
    <div className="flex min-h-full flex-col">
      <PortalHeader schoolName={schoolName} fullName={fullName} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
