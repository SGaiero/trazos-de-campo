import {
  PanelSkeleton,
  StatsGridSkeleton,
} from "@/components/admin/admin-skeletons";

export function DashboardSkeleton() {
  return (
    <div>
      <StatsGridSkeleton />
      <StatsGridSkeleton className="mt-4" />
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <PanelSkeleton className="h-80" />
        <PanelSkeleton className="h-80" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <PanelSkeleton className="h-72" />
        <PanelSkeleton className="h-72" />
      </div>
    </div>
  );
}
