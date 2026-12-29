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
    <footer id="contacto" className="bg-primary-900 text-secondary-100">
      <div className="container-page flex flex-col gap-4 py-10 text-xs text-secondary-200/80 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-base font-medium text-secondary-50">
            {siteConfig.name} — <span className="italic text-accent-300">Martina Haneck</span>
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
            className="transition-colors hover:text-white"
          >
            Instagram: @{contact.instagram.replace(/^@/, "")}
          </a>
          <a
            href={whatsappUrl(contact.phone)}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-white"
          >
            WhatsApp: {contact.phone}
          </a>
          <Link href="/mis-pedidos" className="transition-colors hover:text-white">
            Mis pedidos
          </Link>
          <Link href="/login" className="text-secondary-300/75 transition-colors hover:text-accent-300">
            Soy vendedor
          </Link>
        </div>
      </div>
    </footer>
  );
}
