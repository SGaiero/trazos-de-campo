import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Logo } from "@/components/ui/logo";
import { requireAdmin } from "@/lib/auth/admin";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminChrome>{children}</AdminChrome>
    </Suspense>
  );
}

async function AdminChrome({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[100rem] lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <AdminSidebar email={session.email} />
        <div className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </div>
    </div>
  );
}

function AdminLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
      <Logo />
      <div className="flex items-center gap-2 text-sm text-muted">
        <span className="size-2 animate-pulse rounded-full bg-accent-500" aria-hidden />
        Verificando sesión…
      </div>
    </div>
  );
}
