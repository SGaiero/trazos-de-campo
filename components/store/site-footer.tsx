import { Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { siteConfig } from "@/lib/config";

function instagramUrl(handle: string) {
  if (/^https?:\/\//i.test(handle)) return handle;
  return `https://instagram.com/${handle.replace(/^@/, "")}`;
}

export function SiteFooter() {
  const { contact } = siteConfig;

  return (
    <footer id="contacto" className="mt-20 border-t border-border bg-secondary-100">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            {siteConfig.tagline} Dibujos originales y láminas hechas a mano con
            dedicación.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-tertiary-500">
            Reservas
          </p>
          <ul className="mt-4 space-y-2 text-sm text-primary-800">
            <li>
              <Link href="/#catalogo" className="hover:text-accent-700">
                Ver catálogo
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-accent-700">
                Finalizar reserva
              </Link>
            </li>
            <li>
              <Link href="/mis-pedidos" className="hover:text-accent-700">
                Mis pedidos
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-tertiary-500">
            Contacto
          </p>
          <ul className="mt-4 space-y-2 text-sm text-primary-800">
            <li>
              <a
                href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 hover:text-accent-700"
              >
                <Phone className="size-3.5 shrink-0 text-tertiary-500" aria-hidden />
                {contact.phone}
              </a>
            </li>
            <li>
              <a
                href={instagramUrl(contact.instagram)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-accent-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-3.5 shrink-0 text-tertiary-500"
                  aria-hidden
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <path d="M16.5 7.5h.01" />
                </svg>
                @{contact.instagram.replace(/^@/, "")}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-tertiary-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {siteConfig.name}. Todos los derechos reservados.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p>Retiro con reserva previa · {contact.location}</p>
            <Link
              href="/login"
              className="text-tertiary-400 transition-colors hover:text-primary-700"
            >
              Soy vendedor
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
