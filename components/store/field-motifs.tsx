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
      {/* Silueta suave de meseta y cerros lejanos */}
      <path
        d="M0 86C95 82 155 62 248 64C340 66 402 40 510 44C605 48 665 72 762 68C852 64 932 34 1030 42C1110 48 1158 66 1200 62"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        className="opacity-35"
      />
      {/* Segunda línea de estepa más cercana */}
      <path
        d="M0 98C135 90 250 96 390 88C540 80 650 92 810 86C965 80 1085 90 1200 84"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        className="opacity-55"
      />
      {/* Matas delicadas de coirón patagónico */}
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
 * Perfil minimalista de cabeza de caballo criollo en trazo fino.
 */
export function HorseMotif({ className = "", ...props }: MotifProps) {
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
      <path d="M13 40c1-7 4-13 6-18 1.2-3 3.2-6 5.8-8.2l1.2-5.2c.2-.9 1.4-1.1 1.9-.3l1.8 3.2c1.2.1 2.4.6 3.3 1.4l5.8 7.5c1.4 1.8.8 4.4-1.2 5.4l-2.6 1.2c-1.5.7-3.2.4-4.4-.6l-2.8-2.4c-1.2 2.8-1.4 5.8-.5 9.2l1.4 6.8" />
      <path d="M20.5 19.5c-2.5 1-4.5 3.2-5.8 6m4.2-2.5c-2 1.2-3.5 3.4-4.5 5.8" className="opacity-60" />
      <circle cx="30" cy="17.5" r="0.85" fill="currentColor" stroke="none" />
      <path d="M35.5 23.2c.3.5.3 1.1 0 1.6" />
    </svg>
  );
}

/**
 * Ramita botánica fina para flanquear el hero en pantallas grandes.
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
  motif?: "flower" | "mushroom" | "bird" | "horse";
  className?: string;
}) {
  const Icon =
    motif === "mushroom"
      ? MushroomMotif
      : motif === "bird"
        ? BirdMotif
        : motif === "horse"
          ? HorseMotif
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
