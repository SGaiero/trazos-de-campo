import { cn } from "@/lib/utils/cn";

export type BadgeTone =
  | "neutral"
  | "warning"
  | "info"
  | "accent"
  | "success"
  | "danger";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-tertiary-100 text-tertiary-700 ring-tertiary-200",
  warning: "bg-warning-50 text-warning-700 ring-warning-100",
  info: "bg-info-50 text-info-700 ring-info-100",
  accent: "bg-accent-50 text-accent-700 ring-accent-200",
  success: "bg-success-50 text-success-700 ring-success-100",
  danger: "bg-danger-50 text-danger-700 ring-danger-100",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
