import { cn } from "@/lib/utils";

export interface RowAction {
  href: string;
  label: string;
  variant?: "default" | "destructive";
}

// Exported for the rare row that mixes a plain link with a `<form>`-wrapped
// action (e.g. a submit button) in the same action group — apply this to the
// button so it looks and wraps identically to its RowActions siblings.
export function rowActionClassName(variant: "default" | "destructive" = "default") {
  return cn(
    "whitespace-nowrap rounded-md px-2 py-1 text-sm font-medium transition-colors hover:bg-surface-muted",
    variant === "destructive"
      ? "text-destructive hover:bg-destructive/10"
      : "text-brand-primary",
  );
}

// Plain crammed-together `<a>` links on one `flex` line were the thing that
// broke on mobile (text cut off, everything squeezed to one row) — this
// renders each action as its own small tappable chip and lets the group wrap
// onto as many lines as it needs, on any screen width.
export function RowActions({
  actions,
  className,
}: {
  actions: RowAction[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {actions.map((action) => (
        <a
          key={action.href}
          href={action.href}
          className={rowActionClassName(action.variant)}
        >
          {action.label}
        </a>
      ))}
    </div>
  );
}
