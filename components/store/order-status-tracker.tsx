import { Check, ChefHat, Palette, PackageCheck, XCircle } from "lucide-react";
import { ORDER_STATUS_META } from "@/lib/utils/format";
import type { OrderStatus } from "@/lib/types/domain";

const STEPS = ["pending", "preparing", "ready", "delivered"] as const;

const ICONS = {
  pending: Palette,
  preparing: ChefHat,
  ready: PackageCheck,
  delivered: Check,
} as const;

export function OrderStatusTracker({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-danger-100 bg-danger-50 px-4 py-3">
        <XCircle className="size-5 text-danger-600" aria-hidden />
        <div>
          <p className="text-sm font-medium text-danger-700">Pedido cancelado</p>
          <p className="text-xs text-danger-600">
            El stock fue liberado. Escribinos si querés reprogramarlo.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = STEPS.indexOf(status);

  return (
    <div className="grid grid-cols-4 gap-1">
      {STEPS.map((step, index) => {
        const Icon = ICONS[step];
        const done = index <= currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <div key={step} className="relative flex flex-col items-center text-center">
            {index > 0 ? (
              <span
                className={`absolute right-1/2 top-4 h-0.5 w-full ${
                  index <= currentIndex ? "bg-success-500" : "bg-border"
                }`}
                aria-hidden
              />
            ) : null}

            <span
              className={`relative z-10 flex size-9 items-center justify-center rounded-full border-2 ${
                done
                  ? "border-success-500 bg-success-50 text-success-700"
                  : "border-border bg-surface text-tertiary-400"
              }`}
            >
              <Icon className="size-4" aria-hidden />
            </span>
            <span
              className={`mt-2 text-[11px] font-medium leading-tight sm:text-xs ${
                isCurrent ? "text-primary-900" : "text-tertiary-500"
              }`}
            >
              {ORDER_STATUS_META[step].label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
