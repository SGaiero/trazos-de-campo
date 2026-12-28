/**
 * Deployment configuration.
 *
 * Every value can be overridden with `NEXT_PUBLIC_*` environment variables so
 * the business can be reconfigured without touching the code.
 */

function text(value: string | undefined, fallback: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function positiveInt(value: string | undefined, fallback: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const siteConfig = {
  name: text(process.env.NEXT_PUBLIC_SITE_NAME, "Trazos de campo"),
  tagline: text(
    process.env.NEXT_PUBLIC_SITE_TAGLINE,
    "Dibujos e ilustraciones originales, hechos a mano en el sur.",
  ),
  description: text(
    process.env.NEXT_PUBLIC_SITE_DESCRIPTION,
    "Obras originales y láminas ilustradas a mano. Reservá tu dibujo online y coordiná el retiro en Junín de los Andes.",
  ),
  /** Hero image on the storefront (any HTTPS URL or local /public path). */
  heroImageUrl: text(
    process.env.NEXT_PUBLIC_HERO_IMAGE_URL,
    "/brand/hero-martin-pescador.png",
  ),

  locale: text(process.env.NEXT_PUBLIC_LOCALE, "es-AR"),
  currency: text(process.env.NEXT_PUBLIC_CURRENCY, "ARS"),
  timezone: text(
    process.env.NEXT_PUBLIC_TIMEZONE,
    "America/Argentina/Buenos_Aires",
  ),

  contact: {
    email: text(process.env.NEXT_PUBLIC_CONTACT_EMAIL, "martihaneck@gmail.com"),
    phone: text(process.env.NEXT_PUBLIC_CONTACT_PHONE, "+54 9 2972 50-6406"),
    /** Handle without the leading @ (or a full URL). */
    instagram: text(process.env.NEXT_PUBLIC_CONTACT_INSTAGRAM, "martihaneck.art"),
    location: text(
      process.env.NEXT_PUBLIC_PICKUP_LOCATION,
      "Junín de los Andes, Neuquén, Argentina",
    ),
  },

  /** Pickup days can be any day of the week configured by the store owner. */
  slots: {
    generatorDays: positiveInt(process.env.NEXT_PUBLIC_SLOT_GENERATOR_DAYS, 14),
    bookingWindowDays: positiveInt(
      process.env.NEXT_PUBLIC_BOOKING_WINDOW_DAYS,
      60,
    ),
  },

  admin: {
    dashboardRevenueDays: 14,
    recentOrdersLimit: 6,
    upcomingReservationsLimit: 5,
    upcomingPickupDays: 7,
    slotPreviewDays: 14,
    lowStockThreshold: 5,
    lowStockLimit: 5,
    financeChartDays: 30,
    financeTableDays: 14,
    ordersLimit: 300,
    calendarDays: 120,
    deliveredVisibleDays: 14,
  },
} as const;
