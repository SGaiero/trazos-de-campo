import { siteConfig } from "@/lib/config";
import type { OrderStatus, ProductKind } from "@/lib/types/domain";

const { locale, timezone } = siteConfig;

const currencyFormatter = new Intl.NumberFormat(locale, {
  style: "currency",
  currency: siteConfig.currency,
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat(locale, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: timezone,
});

const dateTimeFormatter = new Intl.DateTimeFormat(locale, {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: timezone,
});

const timeFormatter = new Intl.DateTimeFormat(locale, {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: timezone,
});

/**
 * Day keys (`YYYY-MM-DD`) already represent a date in the business timezone.
 * Formatting them at 12:00 UTC keeps the calendar date stable regardless of the
 * server or browser timezone.
 */
function dayKeyToDate(day: string) {
  return new Date(`${day}T12:00:00Z`);
}

const dayFormatter = new Intl.DateTimeFormat(locale, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const weekdayDayFormatter = new Intl.DateTimeFormat(locale, {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const shortDayFormatter = new Intl.DateTimeFormat(locale, {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const shortWeekdayFormatter = new Intl.DateTimeFormat(locale, {
  weekday: "short",
  timeZone: "UTC",
});

export function formatCents(cents: number) {
  return currencyFormatter.format(cents / 100);
}

/** Converts a peso input ("3500", "3500.50", "3.500,50") into integer cents. */
export function pesosToCents(value: string | number) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.round(value * 100) : 0;
  }

  let normalized = value.trim().replace(/\s/g, "");
  if (!normalized) return 0;

  const hasComma = normalized.includes(",");
  const dotCount = (normalized.match(/\./g) ?? []).length;

  if (hasComma) {
    // "3.500,50": dots group thousands, the comma is the decimal mark.
    normalized = normalized.replace(/\./g, "").replace(",", ".");
  } else if (dotCount > 1) {
    // "1.500.000" (pasted amount) -> remove thousands separators.
    normalized = normalized.replace(/\./g, "");
  }
  // A single dot is the decimal mark produced by <input type="number">.

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return 0;
  return Math.round(parsed * 100);
}

export function centsToPesos(cents: number) {
  return (cents / 100).toFixed(2);
}

export function formatDate(value: string | Date) {
  return dateFormatter.format(new Date(value));
}

export function formatDateTime(value: string | Date) {
  return dateTimeFormatter.format(new Date(value));
}

/** Día de retiro sin hora: "sábado 28 de noviembre". */
export function formatPickupDay(value: string | Date) {
  return formatWeekdayDayKey(businessDateKey(value));
}

export function formatTime(value: string | Date) {
  return timeFormatter.format(new Date(value));
}

/** Format a `YYYY-MM-DD` business day without timezone drift. */
export function formatDayKey(day: string) {
  return dayFormatter.format(dayKeyToDate(day));
}

/** Long weekday + date for a `YYYY-MM-DD` business day. */
export function formatWeekdayDayKey(day: string) {
  return weekdayDayFormatter.format(dayKeyToDate(day));
}

/** Short date ("16 nov") for a `YYYY-MM-DD` business day. */
export function formatShortDayKey(day: string) {
  return shortDayFormatter.format(dayKeyToDate(day));
}

/** Short weekday ("lun") for a `YYYY-MM-DD` business day. */
export function formatShortWeekdayDayKey(day: string) {
  return shortWeekdayFormatter.format(dayKeyToDate(day));
}

/** Stable YYYY-MM-DD key in the business timezone (used by the calendar). */
export function businessDateKey(value: string | Date) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: timezone,
  }).format(new Date(value));
}

export function formatMonthLabel(date: Date) {
  const label = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * Convert a wall-clock date + time in the business timezone to a UTC instant.
 * Handles DST transitions without relying on a fixed UTC offset.
 */
export function zonedTimeToUtc(day: string, time: string, zone = timezone) {
  const [year, month, date] = day.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const guess = Date.UTC(year, month - 1, date, hour, minute);

  const offset = (instant: number) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(new Date(instant));

    const values = Object.fromEntries(
      parts
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, Number(part.value)]),
    );

    return (
      Date.UTC(
        values.year,
        values.month - 1,
        values.day,
        values.hour,
        values.minute,
        values.second,
      ) - instant
    );
  };

  const firstPass = guess - offset(guess);
  // A second pass settles the offset when the guess lands on the other side of
  // a DST boundary.
  return new Date(guess - offset(firstPass));
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; tone: "neutral" | "warning" | "info" | "accent" | "success" | "danger"; description: string }
> = {
  pending: {
    label: "Pendiente",
    tone: "warning",
    description: "Reserva recibida, falta confirmar producción.",
  },
  preparing: {
    label: "En preparación",
    tone: "info",
    description: "El pedido está en el horno.",
  },
  ready: {
    label: "Listo para entregar",
    tone: "accent",
    description: "Esperando el retiro del cliente.",
  },
  delivered: {
    label: "Entregado",
    tone: "success",
    description: "Pedido entregado. Impacta en el balance.",
  },
  cancelled: {
    label: "Cancelado",
    tone: "danger",
    description: "Pedido cancelado. El stock fue restaurado.",
  },
};

export const ORDER_STATUS_ORDER: OrderStatus[] = [
  "pending",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
];

export function nextOrderStatus(status: OrderStatus): OrderStatus | null {
  switch (status) {
    case "pending":
      return "preparing";
    case "preparing":
      return "ready";
    case "ready":
      return "delivered";
    default:
      return null;
  }
}



export const PRODUCT_KIND_LABELS: Record<ProductKind, string> = {
  cookie: "Cookie",
  combo: "Combo",
};

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function pluralize(count: number, singular: string, plural: string) {
  return count === 1 ? singular : plural;
}
