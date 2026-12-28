import { cn } from "@/lib/utils/cn";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "default" | "positive" | "negative" | "accent";
}) {
  const valueTone = {
    default: "text-primary-900",
    positive: "text-success-700",
    negative: "text-danger-600",
    accent: "text-accent-700",
  }[tone];

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {icon ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary-100 text-primary-700">
            {icon}
          </span>
        ) : null}
      </div>
      <p className={cn("mt-3 break-words font-display text-2xl tracking-tight sm:text-3xl", valueTone)}>
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-tertiary-500">{hint}</p> : null}
    </div>
  );
}
