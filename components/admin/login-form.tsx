"use client";

import { CircleAlert, LogIn } from "lucide-react";
import { useActionState } from "react";
import { Input, Label } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { signInAction, type LoginState } from "@/lib/actions/auth";

const INITIAL_STATE: LoginState = null;

export function LoginForm() {
  const [state, formAction] = useActionState(signInAction, INITIAL_STATE);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-danger-100 bg-danger-50 px-3 py-2.5 text-sm text-danger-700"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.error}
        </p>
      ) : null}

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="tu@email.com"
          required
        />
      </div>

      <div>
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          minLength={6}
          required
        />
      </div>

      <SubmitButton className="w-full" pendingLabel="Entrando…">
        <LogIn className="size-4" aria-hidden />
        Entrar al panel
      </SubmitButton>

      <p className="text-center text-[11px] leading-relaxed text-tertiary-500">
        Acceso exclusivo del equipo.
      </p>
    </form>
  );
}
