import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/portal/glass-card";

export function ActionTile({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link href={href} className="block">
      <GlassCard className="flex-row items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-brand-primary/5">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
      </GlassCard>
    </Link>
  );
}
