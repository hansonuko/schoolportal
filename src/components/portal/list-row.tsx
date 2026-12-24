import { cn } from "@/lib/utils";

// Stacks label-over-actions on narrow screens (where a strict single-line
// `justify-between` row was crushing text/links together) and returns to a
// side-by-side row once there's enough width for it.
export function ListRow({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      className={cn(
        "flex flex-col gap-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4",
        className,
      )}
      {...props}
    />
  );
}
