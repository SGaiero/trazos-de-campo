import Link from "next/link";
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
    <footer id="contacto" className="mt-20 border-t border-border/80 bg-background">
      <div className="container-page flex flex-col gap-4 py-8 text-xs text-tertiary-500 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-sm font-medium text-primary-900">
            {siteConfig.name} — Martina Haneck
          </p>
          <p className="mt-1">
            Láminas, calendario 2027 y dibujos por encargo hechos a mano.
          </p>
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
