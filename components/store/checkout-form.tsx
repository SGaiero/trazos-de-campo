"use client";

import {
  CalendarCheck,
  CheckCircle2,
  CircleAlert,
  ClipboardCopy,
  MapPin,
  ShoppingBag,
  X,
} from "lucide-react";
import Link from "next/link";
import { createPortal } from "react-dom";
import {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useCart } from "@/components/store/cart-provider";
import { ShareOrderButton } from "@/components/store/share-order-button";
import { SlotPicker } from "@/components/store/slot-picker";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldError, FormHint, Input, Label, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  checkDuplicateReservationAction,
  placeOrderAction,
  type CheckoutState,
  type DuplicateReservation,
} from "@/lib/actions/checkout";
import { saveOrderCode } from "@/lib/storage/saved-orders";
import { formatCents, formatPickupDay } from "@/lib/utils/format";
import { normalizeArgentinePhone } from "@/lib/utils/phone";
import type { PickupSlot } from "@/lib/types/domain";

const INITIAL_STATE: CheckoutState = { status: "idle" };

type CheckoutActionPayload = FormData | "reset";

// `useActionState` has no reset API. A sentinel payload lets us clear the
// success state when Next hides this page after a completed reservation.
async function checkoutAction(
  previous: CheckoutState,
  payload: CheckoutActionPayload,
): Promise<CheckoutState> {
  if (payload === "reset") return INITIAL_STATE;
  return placeOrderAction(previous, payload);
}

export function CheckoutForm({ slots }: { slots: PickupSlot[] }) {
  const { items, subtotalCents, clear, hydrated } = useCart();
  const [state, formAction] = useActionState(checkoutAction, INITIAL_STATE);
  const [selectedSlotId, setSelectedSlotId] = useState(slots[0]?.id ?? "");
  const [copied, setCopied] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [phoneConfirmed, setPhoneConfirmed] = useState(false);
  const [notes, setNotes] = useState("");
  const [duplicateResult, setDuplicateResult] = useState<{
    key: string;
    match: DuplicateReservation | null;
  } | null>(null);
  const [dismissedDuplicateKey, setDismissedDuplicateKey] = useState<string | null>(
    null,
  );
  const [duplicateAcknowledged, setDuplicateAcknowledged] = useState(false);
  const clearedRef = useRef(false);
  const resetOnHideRef = useRef(false);
  const firstSlotIdRef = useRef(slots[0]?.id ?? "");

  useEffect(() => {
    firstSlotIdRef.current = slots[0]?.id ?? "";
  }, [slots]);

  const successOrder = state.status === "success" ? state.order : null;
  const normalizedPhone = normalizeArgentinePhone(customerPhone);
  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim());
  const duplicateKey = `${emailLooksValid ? customerEmail.trim().toLowerCase() : ""}|${normalizedPhone ?? ""}|${selectedSlotId}`;
  const actionDuplicate = state.status === "duplicate" ? state.order : null;
  const previewDuplicate =
    duplicateResult?.key === duplicateKey ? duplicateResult.match : null;
  // El aviso del envío siempre se muestra: el descarte previo solo aplica al
  // aviso preventivo del debounce.
  const duplicateMatch =
    actionDuplicate ??
    (dismissedDuplicateKey === duplicateKey ? null : previewDuplicate);
  const dismissDuplicate = useCallback(() => {
    setDismissedDuplicateKey(duplicateKey);
    // The submit action re-checks unless the customer explicitly continued.
    setDuplicateAcknowledged(true);
    if (state.status === "duplicate") {
      startTransition(() => formAction("reset"));
    }
  }, [duplicateKey, formAction, state.status]);
  const resetDuplicateAcknowledgement = useCallback(() => {
    setDuplicateAcknowledged(false);
    // Drop a duplicate returned by the server when the customer edits the data.
    if (state.status === "duplicate") {
      startTransition(() => formAction("reset"));
    }
  }, [formAction, state.status]);

  useEffect(() => {
    if (successOrder && !clearedRef.current) {
      clearedRef.current = true;
      resetOnHideRef.current = true;
      saveOrderCode(successOrder.code);
      clear();
    }
  }, [successOrder, clear]);

  // La navegación con Cache Components esconde esta página sin desmontarla.
  // Al salir de una confirmación exitosa, dejamos el formulario listo para el
  // pedido siguiente; si el cliente vuelve, ve el aviso de duplicado y no el
  // pedido anterior.
  useLayoutEffect(() => {
    return () => {
      if (!resetOnHideRef.current) return;
      resetOnHideRef.current = false;
      clearedRef.current = false;
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setPhoneConfirmed(false);
      setNotes("");
      setCopied(false);
      setDuplicateResult(null);
      setDismissedDuplicateKey(null);
      setDuplicateAcknowledged(false);
      setSelectedSlotId(firstSlotIdRef.current);
      startTransition(() => formAction("reset"));
    };
  }, [formAction]);

  // Aviso suave de reserva repetida. No bloquea: a veces se pide en duo.
  useEffect(() => {
    if (!normalizedPhone || !emailLooksValid || !selectedSlotId) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const result = await checkDuplicateReservationAction({
          email: customerEmail,
          phone: customerPhone,
          slotId: selectedSlotId,
        });
        if (!cancelled) {
          setDuplicateResult({ key: duplicateKey, match: result.match });
        }
      });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [customerEmail, customerPhone, selectedSlotId, normalizedPhone, emailLooksValid, duplicateKey]);

  if (!hydrated) {
    return (
      <div className="card flex items-center justify-center gap-3 p-12 text-sm text-muted">
        Cargando tu carrito…
      </div>
    );
  }

  if (successOrder) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="card overflow-hidden">
          <div className="bg-primary-900 px-6 py-8 text-center text-secondary-50">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-accent-500/20 text-accent-300">
              <CheckCircle2 className="size-8" aria-hidden />
            </span>
            <h2 className="font-display text-3xl">Reserva confirmada</h2>
            <p className="mt-2 text-sm text-secondary-300">
              El stock de tus cookies ya está reservado.
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-secondary-50 px-4 py-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-tertiary-500">
                Tu código de pedido
              </p>
              <p className="font-mono text-2xl font-semibold tracking-wider text-primary-900">
                {successOrder.code}
              </p>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(successOrder.code);
                  setCopied(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-700 hover:text-accent-800"
              >
                <ClipboardCopy className="size-3.5" aria-hidden />
                {copied ? "Copiado" : "Copiar código"}
              </button>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wider text-tertiary-500">
                  Retiro
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-primary-900">
                  <MapPin className="size-4 text-accent-600" aria-hidden />
                  {formatPickupDay(successOrder.pickupAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-tertiary-500">
                  Total
                </dt>
                <dd className="mt-1 text-sm font-medium text-primary-900">
                  {formatCents(successOrder.totalCents)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/pedido/${successOrder.code}`}
                className={`${buttonStyles("primary", "lg")} w-full flex-1`}
              >
                Ver mi reserva
              </Link>
              <Link
                href="/mis-pedidos"
                className={`${buttonStyles("outline", "lg")} w-full flex-1`}
              >
                Mis pedidos
              </Link>
            </div>

            <ShareOrderButton code={successOrder.code} size="lg" className="w-full" />

            <p className="text-center text-xs text-tertiary-500">
              Ya podés verlo en Mis pedidos. Si entrás desde otro dispositivo,
              buscalo con tu email y teléfono.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Tu carrito está vacío"
        description="Agregá cookies o combos al carrito para reservar tu pedido."
        action={
          <Link href="/#catalogo" className={buttonStyles("primary", "md")}>
            Ver catálogo
          </Link>
        }
      />
    );
  }

  return (
    <>
      <form
        action={formAction}
        className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
      >
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(
          items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        )}
      />
      <input type="hidden" name="slotId" value={selectedSlotId} />
      <input
        type="hidden"
        name="duplicateAcknowledged"
        value={duplicateAcknowledged ? "yes" : "no"}
      />

      <div className="min-w-0 space-y-6">
        {state.status === "error" ? (
          <div
            role="alert"
            className="rounded-2xl border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700"
          >
            {state.message}
          </div>
        ) : null}

        <section className="card p-6 sm:p-7">
          <div className="mb-5 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
              <ShoppingBag className="size-4" aria-hidden />
            </span>
            <h2 className="font-display text-xl text-primary-900">Tus datos</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="customerName">Nombre y apellido</Label>
              <Input
                id="customerName"
                name="customerName"
                autoComplete="name"
                required
                minLength={2}
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Tu nombre"
              />
            </div>
            <div>
              <Label htmlFor="customerEmail">Email</Label>
              <Input
                id="customerEmail"
                name="customerEmail"
                type="email"
                autoComplete="email"
                required
                value={customerEmail}
                onChange={(event) => {
                  setCustomerEmail(event.target.value);
                  resetDuplicateAcknowledgement();
                }}
                placeholder="tu@email.com"
              />
            </div>
            <div>
              <Label htmlFor="customerPhone">Celular</Label>
              <Input
                id="customerPhone"
                name="customerPhone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={customerPhone}
                onChange={(event) => {
                  setCustomerPhone(event.target.value);
                  setPhoneConfirmed(false);
                  resetDuplicateAcknowledgement();
                }}
                placeholder="11 5555 0100"
              />
              {customerPhone && !normalizedPhone ? (
                <FieldError>
                  Ingresá un celular argentino con código de área.
                </FieldError>
              ) : null}
              {normalizedPhone ? (
                <FormHint>
                  Lo guardamos como <strong>{normalizedPhone}</strong>.
                </FormHint>
              ) : null}
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-secondary-100 px-3 py-2.5 text-xs text-primary-800 sm:col-span-2">
              <input
                type="checkbox"
                name="phoneConfirmed"
                checked={phoneConfirmed}
                onChange={(event) => setPhoneConfirmed(event.target.checked)}
                required
                className="mt-0.5 size-4 shrink-0 accent-primary-900"
              />
              <span>
                Confirmo que este celular es correcto. Lo usamos para que
                puedas buscar tu pedido en <strong>Mis pedidos</strong>.
              </span>
            </label>
            <div className="sm:col-span-2">
              <Label htmlFor="notes" hint="opcional">
                Notas para la cocina
              </Label>
              <Textarea
                id="notes"
                name="notes"
                maxLength={500}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Alergias, dedicatoria, indicaciones especiales…"
              />
            </div>
          </div>
        </section>

        <section className="card p-6 sm:p-7">
          <div className="mb-5 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
              <CalendarCheck className="size-4" aria-hidden />
            </span>
            <h2 className="font-display text-xl text-primary-900">
              Día de retiro
            </h2>
          </div>

          <SlotPicker
            slots={slots}
            selectedSlotId={selectedSlotId}
            onChange={(slotId) => {
              setSelectedSlotId(slotId);
              resetDuplicateAcknowledgement();
            }}
          />
          <FormHint>
            Retirás el sábado o el domingo, sin hora fija. El pago se coordina al
            retirar.
          </FormHint>
        </section>
      </div>

      <aside className="card sticky top-24 min-w-0 p-6">
        <h2 className="font-display text-xl text-primary-900">Resumen</h2>
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
              <div>
                <p className="font-medium text-primary-900">
                  {item.quantity}× {item.name}
                </p>
                <p className="text-xs text-muted">
                  {formatCents(item.priceCents)} c/u
                </p>
              </div>
              <span className="shrink-0 font-medium text-primary-900">
                {formatCents(item.priceCents * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Total</span>
            <span className="font-display text-2xl text-primary-900 sm:text-3xl">
              {formatCents(subtotalCents)}
            </span>
          </div>
          <div className="mt-2">
            <Badge tone="success">Sin pago online</Badge>
          </div>
        </div>

        {selectedSlotId ? (
          <p className="mt-4 rounded-xl bg-secondary-100 px-3 py-2 text-xs text-primary-800">
            Retiro: {formatPickupDay(slots.find((s) => s.id === selectedSlotId)?.startsAt ?? "")}
          </p>
        ) : null}

        <div className="mt-5">
          <SubmitButton
            pendingLabel="Confirmando reserva…"
            className="w-full"
          >
            Confirmar reserva
          </SubmitButton>
        </div>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-tertiary-500">
          Al confirmar se descuenta el stock de forma atómica. Si otra persona
          tomó la última unidad, te avisamos antes de crear el pedido.
        </p>
      </aside>
      </form>

      {duplicateMatch ? (
        <DuplicateOrderModal match={duplicateMatch} onDismiss={dismissDuplicate} />
      ) : null}
    </>
  );
}

function DuplicateOrderModal({
  match,
  onDismiss,
}: {
  match: DuplicateReservation;
  onDismiss: () => void;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onDismiss]);

  const overlay = (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Cerrar aviso"
        onClick={onDismiss}
        className="absolute inset-0 bg-primary-950/50 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="duplicate-order-title"
        aria-describedby="duplicate-order-description"
        className="relative z-10 max-h-[calc(100dvh-1.5rem)] w-full max-w-md animate-fade-in overflow-y-auto rounded-t-3xl border border-warning-100 bg-surface shadow-lift sm:max-h-[calc(100dvh-3rem)] sm:max-w-lg sm:rounded-3xl"
      >
        <div className="h-1.5 bg-accent-500" />

        <div className="p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-warning-50 text-warning-700">
              <CircleAlert className="size-6" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <Badge tone="warning">Pedido existente</Badge>
              <h2
                id="duplicate-order-title"
                className="mt-2 font-display text-2xl leading-tight text-primary-900 sm:text-3xl"
              >
                ¿Ya habías reservado?
              </h2>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Cerrar"
              className="rounded-full p-1 text-tertiary-500 transition-colors hover:bg-secondary-100 hover:text-primary-800"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <p
            id="duplicate-order-description"
            className="mt-4 text-sm leading-relaxed text-primary-800"
          >
            Encontramos un pedido activo con estos mismos datos y este día de
            retiro.
          </p>

          <div className="mt-4 rounded-2xl border border-dashed border-warning-100 bg-warning-50 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-warning-700">
              Tu pedido anterior
            </p>
            <p className="mt-1 break-all font-mono text-lg font-semibold tracking-wider text-primary-900">
              {match.code}
            </p>
            <p className="mt-1 text-xs text-warning-700">
              Retiro: {formatPickupDay(match.pickupAt)}
            </p>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted">
            Si te confundiste, revisalo en{" "}
            <Link href="/mis-pedidos" className="font-semibold text-accent-700 hover:text-accent-800">
              Mis pedidos
            </Link>
            . Si querés hacer otro, no hay problema: continuá igual.
          </p>

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Link
              href={`/pedido/${match.code}`}
              className={`${buttonStyles("outline", "md")} w-full sm:w-auto`}
            >
              Ver pedido anterior
            </Link>
            <button
              type="button"
              autoFocus
              onClick={onDismiss}
              className={`${buttonStyles("primary", "md")} w-full sm:w-auto`}
            >
              Entendido, continuar
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Portal al body: nunca queda atrapado en el stacking context del checkout
  // ni debajo del header o del carrito.
  return typeof document === "undefined"
    ? null
    : createPortal(overlay, document.body);
}
