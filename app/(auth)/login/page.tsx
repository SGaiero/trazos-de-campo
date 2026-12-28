import type { Metadata } from "next";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/ui/logo";
import { getAdminLookup } from "@/lib/auth/admin";
import { brand } from "@/lib/brand";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Ingresar" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-primary-950 px-10 py-12 text-secondary-100 lg:flex">
        <div
          className="pointer-events-none absolute -right-24 top-10 size-72 rounded-full bg-accent-500/15 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-secondary-400/10 blur-3xl"
          aria-hidden
        />

        <Logo href="/" inverted className="relative" />

        <div className="relative max-w-md">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-accent-300">
            <span className="relative size-4 overflow-hidden rounded-full bg-secondary-50">
              <Image
                src={brand.logo.src}
                alt=""
                aria-hidden
                fill
                unoptimized
                className="object-cover"
              />
            </span>
            {siteConfig.name}
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight text-secondary-50">
            El dulce detrás del mostrador.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-secondary-300/80">
            Pedidos, producción, stock y números del emprendimiento en un solo
            lugar. Todo lo que pasa en la cocina, sin planillas sueltas.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-secondary-200">
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="size-4 text-accent-400" aria-hidden />
              Checkout transaccional: nunca se vende stock inexistente.
            </li>
            <li className="flex items-center gap-2.5">
              <LockKeyhole className="size-4 text-accent-400" aria-hidden />
              Costos y márgenes solo visibles para administración.
            </li>
            <li className="flex items-center gap-2.5">
              <span className="relative size-4 overflow-hidden rounded-full bg-secondary-50">
                <Image
                  src={brand.logo.src}
                  alt=""
                  aria-hidden
                  fill
                  unoptimized
                  className="object-cover"
                />
              </span>
              Combos que descuentan las cookies que los componen.
            </li>
          </ul>
        </div>

        <p className="relative text-[11px] text-secondary-400">
          {siteConfig.tagline} · {siteConfig.contact.location}
        </p>
      </section>

      <section className="flex items-start justify-center bg-background px-5 py-10 sm:items-center sm:px-8 sm:py-12">
        <Suspense fallback={<LoginFallback />}>
          <LoginContent />
        </Suspense>
      </section>
    </main>
  );
}

async function LoginContent() {
  const lookup = await getAdminLookup();

  if (lookup.status === "admin") redirect("/admin");

  return (
    <div className="w-full max-w-md animate-fade-in">
      <div className="mb-8 lg:hidden">
        <Logo />
      </div>

      <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">
        Administración
      </p>
      <h1 className="mt-1.5 font-display text-3xl text-primary-900 sm:text-4xl">
        Panel de gestión
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Ingresá con tu cuenta del equipo para ver pedidos, stock y economía.
      </p>

      {lookup.status === "unconfigured" ? (
        <div className="mt-5 rounded-2xl border border-warning-100 bg-warning-50 px-4 py-3 text-sm text-warning-700">
          <p className="font-medium">Supabase no está configurado.</p>
          <p className="mt-1 text-xs leading-relaxed">
            Completá{" "}
            <code className="font-mono text-[11px]">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            y{" "}
            <code className="font-mono text-[11px]">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            en el archivo <code className="font-mono text-[11px]">.env.local</code>
            , aplicá las migraciones de <code className="font-mono text-[11px]">supabase/migrations</code>{" "}
            y volvé a intentar.
          </p>
        </div>
      ) : null}

      {lookup.status === "forbidden" ? (
        <div className="mt-5 rounded-2xl border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          <p className="font-medium">Cuenta sin permisos</p>
          <p className="mt-1 text-xs leading-relaxed">
            {lookup.email ? (
              <span className="font-medium">{lookup.email}</span>
            ) : (
              "Tu cuenta"
            )}{" "}
            existe, pero no está habilitada como administradora. Insertá su{" "}
            <code className="font-mono text-[11px]">user_id</code> en la tabla{" "}
            <code className="font-mono text-[11px]">admin_users</code>.
          </p>
        </div>
      ) : null}

      <div className="card mt-6 p-6">
        <LoginForm />
      </div>

      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-primary-700 hover:text-accent-700"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Volver a la tienda
      </Link>
    </div>
  );
}

function LoginFallback() {
  return (
    <div className="w-full max-w-md">
      <div className="mb-8 lg:hidden">
        <Logo />
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">
        Administración
      </p>
      <h1 className="mt-1.5 font-display text-3xl text-primary-900 sm:text-4xl">
        Panel de gestión
      </h1>
      <p className="mt-2 text-sm text-muted">Verificando sesión…</p>
      <div className="card mt-6 space-y-4 p-6">
        <div className="h-11 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-11 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-11 animate-pulse rounded-full bg-secondary-300" />
      </div>
    </div>
  );
}
