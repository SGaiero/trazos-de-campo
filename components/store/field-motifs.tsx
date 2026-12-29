import type { SVGProps } from "react";

type MotifProps = SVGProps<SVGSVGElement>;

/**
 * Trazo fino de horizonte de estepa patagónica con matas suaves de coirón.
 */
export function PatagonianHorizon({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 1200 110"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden
      className={className}
      {...props}
    >
      <path
        d="M0 86C95 82 155 62 248 64C340 66 402 40 510 44C605 48 665 72 762 68C852 64 932 34 1030 42C1110 48 1158 66 1200 62"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M0 98C135 90 250 96 390 88C540 80 650 92 810 86C965 80 1085 90 1200 84"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        className="opacity-55"
      />
      <g stroke="currentColor" strokeWidth="1" strokeLinecap="round" className="opacity-45">
        <path d="M128 96c-4-10-10-16-14-20m14 20c-1-12 0-19 2-24m-2 24c6-9 11-14 17-18" />
        <path d="M362 90c-3-8-7-13-11-16m11 16c0-10 1-16 3-20m-3 20c5-7 10-11 14-14" />
        <path d="M645 90c-4-11-9-17-13-20m13 20c0-11 2-18 4-23m-4 23c6-8 12-13 18-16" />
        <path d="M905 85c-3-9-8-14-12-17m12 17c1-10 2-16 4-21m-4 21c5-7 11-12 16-14" />
        <path d="M1092 88c-3-8-7-13-10-15m10 15c0-9 1-15 3-18m-3 18c5-6 9-10 13-13" />
      </g>
    </svg>
  );
}

/**
 * Pequeño hongo de bosque patagónico dibujado a línea fina.
 */
export function MushroomMotif({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      <path d="M10 23c0-8.5 6.3-13 14-13s14 4.5 14 13c0 1.8-2.2 3-14 3s-14-1.2-14-3Z" />
      <path d="M20 26c0 5-1.2 9-2.2 12.5-.4 1.2.5 2.5 1.8 2.5h8.8c1.3 0 2.2-1.3 1.8-2.5C29.2 35 28 31 28 26" />
      <path d="M16 21c1.8-1 3.6-1 5.4 0M26.5 20.5c1.8-1 3.7-1 5.5 0" />
      <path d="M31 32c0-4 3-6.5 6.5-6.5S44 28 44 32c0 1-1.5 1.6-6.5 1.6S31 33 31 32Z" />
      <path d="M36 33.6c-.2 2.5-.6 4.8-1 6.4h5c-.4-1.6-.8-3.9-1-6.4" />
      <path d="M12 41c4-.5 20-.5 29 0" className="opacity-50" />
    </svg>
  );
}

/**
 * Grupo de honguitos finos altos (tipo rebozuelo / hongo de estepa y bosque).
 */
export function ChanterelleMotif({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      {/* Hongo alto */}
      <path d="M15 24c4-4 13-5 19-2 3 1.5 4.5 3.5 3 5-5 1.8-10 3-12 7-.8 6-1 12-1 18" />
      <path d="M15 24c2.8 3.2 4.5 6 5 10.5.3 5.5-.2 11.5-.8 17.5" />
      <path d="M18 26.5c4.5 1.2 10.5 1 16.5-.5" className="opacity-55" />
      {/* Honguito pequeño derecho */}
      <path d="M36 37c2.5-3 9-3.5 12.5-1 1.6 1.2 2 2.6.8 3.8-3.2 1-5.8 2.2-6.8 5-.4 2.5-.6 5-.6 7.2" />
      <path d="M36 37c1.6 2 2.6 4 2.8 6.8.1 2.8-.1 5.5-.3 8.2" />
      {/* Brote pequeño */}
      <path d="M46 52c0-3 .2-5.5.8-7.5M43 44.5c2.2-1.8 5.2-1.8 7 0" className="opacity-70" />
      {/* Base de pasto */}
      <path d="M12 53c12-.8 28-.8 42 0" className="opacity-45" />
    </svg>
  );
}

/**
 * Pequeña ave de campo posada sobre una rama fina.
 */
export function BirdMotif({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      <path d="M8 38c9-4 21-6 33-5" className="opacity-60" />
      <path d="M16 34c2.5-8 8.5-15 16-16 2.6-.3 4.8 1.2 5.4 3.5 1.6.4 3 .8 4.4 1.6-1.4.8-2.8 1.1-4.3 1.2-.5 6.5-6 11-13 11.4L13 38l3-4Z" />
      <path d="M22 28c3.5-4.5 7.5-5 10.5-3-2 4.5-6 7.2-10.5 6.8" />
      <circle cx="33.5" cy="21.5" r="0.9" fill="currentColor" stroke="none" />
      <path d="M15.2 35.8 9 39.5" />
    </svg>
  );
}

/**
 * Siluetas sutiles de pájaros en vuelo sobre el viento patagónico.
 */
export function FlyingBirdsMotif({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 110 54"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      {/* Ave principal */}
      <path d="M16 28c9-10 18-11 26-2 7-10 17-10 27-1" />
      <path d="M35 24c3 2.5 5 3.5 8 3.5" className="opacity-55" />
      {/* Ave más lejana arriba a la derecha */}
      <path d="M68 15c6-6 12-7 17-1 5-6 11-6 17-1" className="opacity-70" />
      {/* Ave pequeña abajo */}
      <path d="M44 43c4-4 8-4.5 12-1 3.5-4 7.5-4 11-.5" className="opacity-55" />
    </svg>
  );
}

/**
 * Flor silvestre patagónica dibujada a línea fina.
 */
export function WildflowerMotif({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      <path d="M24 41c0-8 .6-15 0-21" />
      <path d="M24 33c-5-1.5-8.5-5-9.5-9.5 4.8.6 8.2 3.2 9.5 7" />
      <path d="M24 29c4.5-1.5 7.8-4.5 8.8-8.5-4.5.5-7.6 2.8-8.8 6.5" />
      <circle cx="24" cy="14" r="2.2" />
      <path d="M24 11.5c-1.8-3.8 1.8-6 3.5-4.2 1.2 1.3-.3 4-2.5 5" />
      <path d="M24 11.5c1.8-3.8-1.8-6-3.5-4.2-1.2 1.3.3 4 2.5 5" />
      <path d="M26.2 13.8c4-1.5 6 2 4.2 3.8-1.3 1.2-3.8-.2-4.8-2.4" />
      <path d="M21.8 13.8c-4-1.5-6 2-4.2 3.8 1.3 1.2 3.8-.2 4.8-2.4" />
      <path d="M24 16.2c-2.2 3.2 2.2 4.6 3.2 2.6.6-1.2-.8-2.8-2.4-3.2" />
    </svg>
  );
}

/**
 * Pluma delicada de ave en trazo fino (guiño a los pájaros y al dibujo).
 */
export function FeatherMotif({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      <path d="M12 40C18 28 28 16 39 8" />
      <path d="M16 33c-2-7 1-14 8-19 5-4 10-5 15-6-1 6-3 12-8 17-5 5-10 7-15 8Z" />
      <path d="M21 25l6 1m-2-7 5 1m1-7 4 .8" className="opacity-55" />
    </svg>
  );
}

/**
 * Hoja de helecho del bosque patagónico.
 */
export function FernFrondMotif({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 80 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      <path d="M18 112C28 76 42 42 64 12" />
      <path d="M25 92c-9-1-13-6-14-12 7 1 12 5 14 12Zm0 0c9 0 15-4 18-10-8 0-14 4-18 10Z" />
      <path d="M32 72c-8-1-12-5-13-11 6 1 11 4 13 11Zm0 0c8 0 14-4 17-9-7 0-13 3-17 9Z" />
      <path d="M40 53c-7-1-10-4-11-9 5 1 9 4 11 9Zm0 0c7 0 12-3 14-8-6 0-11 3-14 8Z" />
      <path d="M48 35c-5-1-8-3-9-7 4 1 7 3 9 7Zm0 0c5 0 9-2 11-6-5 0-8 2-11 6Z" />
    </svg>
  );
}

/**
 * Flor silvestre / vara alta de estepa con pimpollos.
 */
export function SteppeFlowerSprig({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 72 130"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      <path d="M36 122C34 86 35 56 38 22" />
      <path d="M35 84c-8-6-14-14-16-24" />
      <path d="M35 66c9-6 15-14 18-24" />
      {/* Flor principal */}
      <circle cx="38" cy="18" r="2.2" />
      <path d="M38 15c-2-5 2-8 4-5.5 1.4 1.8-.4 5-3 6.2M38 15c2-5-2-8-4-5.5-1.4 1.8.4 5 3 6.2" />
      <path d="M41 18c5-2 7 2.5 5 4.6-1.6 1.5-4.8-.3-5.8-3M35 18c-5-2-7 2.5-5 4.6 1.6 1.5 4.8-.3 5.8-3" />
      {/* Pimpollos */}
      <circle cx="19" cy="58" r="3" />
      <circle cx="53" cy="40" r="3" />
      {/* Hojas basales finas */}
      <path d="M35 104c-8-4-14-11-16-20 8 2 14 9 16 20Z" className="opacity-70" />
      <path d="M36 98c8-4 14-11 16-20-8 2-14 9-16 20Z" className="opacity-70" />
    </svg>
  );
}

/**
 * Mata delicada de coirón patagónico.
 */
export function SteppeGrassMotif({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 80 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      aria-hidden
      className={className}
      {...props}
    >
      <path d="M40 40c-6-12-14-20-24-26" />
      <path d="M40 40c-3-16-6-26-8-32" />
      <path d="M40 40c0-17 1-28 2-34" />
      <path d="M40 40c4-15 9-25 14-31" />
      <path d="M40 40c9-12 18-19 26-24" />
      <path d="M18 40h44" className="opacity-45" />
    </svg>
  );
}

/**
 * Ramita botánica fina para flanquear secciones editoriales.
 */
export function BotanicalSprig({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 120 180"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      <path d="M62 172C58 130 56 88 64 14" />
      <path d="M59 138c-14-3-24-12-28-26 14 2 24 10 28 22" />
      <path d="M58 118c14-5 26-14 31-28-14 2-25 11-30 23" />
      <path d="M58 92c-13-4-23-13-26-26 13 2 22 10 26 21" />
      <path d="M59 68c13-4 23-13 27-26-13 2-22 10-27 22" />
      <path d="M62 42c-10-4-17-12-19-22 10 2 17 9 19 19" />
      <path d="M64 14c-3 5-2 10 0 13 2-3 3-8 0-13Z" />
      <circle cx="31" cy="112" r="1.8" />
      <circle cx="89" cy="90" r="1.8" />
      <circle cx="32" cy="66" r="1.5" />
    </svg>
  );
}

/**
 * Separador editorial horizontal con un motivo central dibujado a línea fina.
 */
export function BotanicalDivider({
  motif = "flower",
  className = "",
}: {
  motif?: "flower" | "mushroom" | "bird" | "feather";
  className?: string;
}) {
  const Icon =
    motif === "mushroom"
      ? MushroomMotif
      : motif === "bird"
        ? BirdMotif
        : motif === "feather"
          ? FeatherMotif
          : WildflowerMotif;

  return (
    <div
      aria-hidden
      className={`container-page flex items-center gap-4 text-accent-500/75 ${className}`}
    >
      <span className="h-px flex-1 bg-border/80" />
      <span className="inline-flex size-9 items-center justify-center rounded-full border border-border/80 bg-surface/80 text-primary-700/80 shadow-xs">
        <Icon className="size-5" />
      </span>
      <span className="h-px flex-1 bg-border/80" />
    </div>
  );
}

/**
 * Subrayado sutil hecho a mano (trazo de lápiz) para títulos o nombres.
 */
export function SketchUnderline({ className = "", ...props }: MotifProps) {
  return (
    <svg
      viewBox="0 0 220 14"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden
      className={className}
      {...props}
    >
      <path
        d="M3 9C48 4 112 3 176 7C194 8 208 6 217 8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Loader animado de ave a línea fina volando sobre la brisa patagónica.
 */
export function FlyingBirdLoader({
  label = "Cargando lámina…",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-2 text-primary-700/80 ${className}`}
    >
      <svg
        viewBox="0 0 96 60"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="w-20 animate-bird-bob"
      >
        {/* Ala izquierda */}
        <path
          className="animate-wing-left"
          d="M48 30C42 20 32 16 20 18C27 23 36 28 48 30"
        />
        {/* Ala derecha */}
        <path
          className="animate-wing-right"
          d="M50 30C56 19 67 15 79 18C71 23 62 28 50 30"
        />
        {/* Cuerpo y cabecita minimalista */}
        <path d="M40 31.5c5 3.5 13 3.5 19-1" />
        <path d="M58 29.8c2.2-.8 4.4-.6 6 .6" />
        <circle cx="59.2" cy="28.6" r="0.8" fill="currentColor" stroke="none" />
        {/* Cola sutil */}
        <path d="M40 31.5 31 33.5" />
        <path d="M41.5 32.5 33.5 36" className="opacity-70" />
        {/* Trazos de viento debajo */}
        <path
          d="M22 44c10-1.5 18-1.5 28 0"
          strokeWidth="1.05"
          className="animate-wind-1"
        />
        <path
          d="M46 49c8-1.2 15-1.2 22 0"
          strokeWidth="1.05"
          className="animate-wind-2"
        />
      </svg>
      {label ? (
        <span className="font-display text-xs italic tracking-wide text-tertiary-600">
          {label}
        </span>
      ) : null}
    </div>
  );
}
