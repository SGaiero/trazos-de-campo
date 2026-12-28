import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { cn } from "@/lib/utils/cn";

export function Logo({
  href = "/",
  className,
  inverted = false,
}: {
  href?: string;
  className?: string;
  inverted?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center", className)}
    >
      <span
        className={cn(
          "font-display text-2xl font-semibold tracking-tight transition-opacity group-hover:opacity-80 sm:text-[1.75rem]",
          inverted ? "text-secondary-50" : "text-primary-900",
        )}
      >
        {siteConfig.name}
      </span>
    </Link>
  );
}
