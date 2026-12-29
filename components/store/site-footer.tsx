import Link from "next/link";
import {
  BirdMotif,
  MushroomMotif,
  WildflowerMotif,
} from "@/components/store/field-motifs";
import { siteConfig } from "@/lib/config";

function instagramUrl(handle: string) {
  if (/^https?:\/\//i.test(handle)) return handle;
  return `https://instagram.com/${handle.replace(/^@/, "")}`;
}

function whatsappUrl(phone: string) {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}`;
}

export function SiteFooter() {
  const { contact } = siteConfig;

  return (
    <footer id="contacto" className="mt-20 border-t border-border/80 bg-background/80">
      <div className="container-page flex flex-col gap-5 py-9 text-xs text-tertiary-600 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex shrink-0 -space-x-1.5 text-accent-500/75">
            <WildflowerMotif className="size-7" />
            <MushroomMotif className="size-7 text-tertiary-600/70" />
            <BirdMotif className="size-7 text-primary-700/60" />
          </div>
          <div>
            <p className="font-display text-sm font-medium text-primary-900">
              {siteConfig.name} — <span className="italic text-accent-600">Martina Haneck</span>
            </p>
            <p className="mt-1">
              Láminas, calendario 2027 y dibujos por encargo hechos a mano.
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-tertiary-500">
              Junín de los Andes · 39°57′S 71°04′O · Patagonia Argentina
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={instagramUrl(contact.instagram)}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-primary-900"
          >
            Instagram: @{contact.instagram.replace(/^@/, "")}
          </a>
          <a
            href={whatsappUrl(contact.phone)}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-primary-900"
          >
            WhatsApp: {contact.phone}
          </a>
          <Link href="/mis-pedidos" className="transition-colors hover:text-primary-900">
            Mis pedidos
          </Link>
          <Link href="/login" className="text-tertiary-400 transition-colors hover:text-primary-700">
            Soy vendedor
          </Link>
        </div>
      </div>
    </footer>
  );
}
