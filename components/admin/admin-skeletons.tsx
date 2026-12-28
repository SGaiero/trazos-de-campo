import { cn } from "@/lib/utils/cn";

function Block({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-2xl bg-secondary-100", className)}
      aria-hidden
    />
  );
}

export function StatsGridSkeleton({
  count = 4,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
        className,
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <Block key={index} className="h-28" />
      ))}
    </div>
  );
}

export function PanelSkeleton({ className }: { className?: string }) {
  return <Block className={cn("min-h-64", className)} />;
}

export function TableSkeleton({
  rows = 5,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn("card space-y-3 p-5", className)}>
      <Block className="h-5 w-40" />
      {Array.from({ length: rows }, (_, index) => (
        <Block key={index} className="h-12" />
      ))}
    </div>
  );
}

export function BoardSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="space-y-3 rounded-3xl bg-secondary-50/50 p-3">
          <Block className="h-6 w-28" />
          <Block className="h-24" />
          <Block className="h-24" />
        </div>
      ))}
    </div>
  );
}
