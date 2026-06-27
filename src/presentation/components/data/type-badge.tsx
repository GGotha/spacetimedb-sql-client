import { describeType, type TAlgebraicType } from "@/domain/schema/algebraic-type";
import { cn } from "@/libs/utils/cn";

export function TypeBadge({ type, className }: { type: TAlgebraicType; className?: string }) {
  return (
    <span
      className={cn(
        "rounded bg-muted px-1 py-px font-mono text-2xs font-medium uppercase tracking-wide text-muted-foreground",
        className,
      )}
    >
      {describeType(type)}
    </span>
  );
}
