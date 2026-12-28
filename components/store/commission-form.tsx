"use client";

import { MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { siteConfig } from "@/lib/config";

const SIZES = [
  "A5 (15 × 21 cm)",
  "A4 (21 × 30 cm)",
  "A3 (30 × 42 cm)",
  "Otro a coordinar",
];

function whatsappUrl(message: string) {
  const digits = siteConfig.contact.phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function CommissionForm() {
  const [name, setName] = useState("");
  const [size, setSize] = useState(SIZES[0]);
  const [subject, setSubject] = useState("");
  const [notes, setNotes] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = [
      "Hola Martina! Te consulto por un dibujo por encargo:",
      name.trim() ? `- Nombre: ${name.trim()}` : null,
      `- Tamaño / formato: ${size}`,
      subject.trim() ? `- Qué me gustaría ilustrar: ${subject.trim()}` : null,
      notes.trim() ? `- Comentarios adicionales: ${notes.trim()}` : null,
    ].filter(Boolean);

    window.open(whatsappUrl(lines.join("\n")), "_blank", "noopener,noreferrer");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="commission-name"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-tertiary-500"
          >
            Nombre
          </label>
          <input
            id="commission-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Ana"
            className="field-input rounded-xl bg-background/60"
            required
          />
        </div>

        <div>
          <label
            htmlFor="commission-size"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-tertiary-500"
          >
            Tamaño / formato
          </label>
          <select
            id="commission-size"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="field-input rounded-xl bg-background/60"
          >
            {SIZES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="commission-subject"
          className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-tertiary-500"
        >
          Qué te gustaría ilustrar
        </label>
        <input
          id="commission-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ej: flora, mascota, paisaje, ave..."
          className="field-input rounded-xl bg-background/60"
          required
        />
      </div>

      <div className="mt-4">
        <label
          htmlFor="commission-notes"
          className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-tertiary-500"
        >
          Comentarios adicionales
        </label>
        <textarea
          id="commission-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Fecha aproximada si es para regalo, colores, detalles..."
          className="field-input resize-none rounded-xl bg-background/60"
        />
      </div>

      <button
        type="submit"
        className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary-900 px-6 text-sm font-medium text-secondary-50 transition-colors hover:bg-primary-800"
      >
        Consultar por WhatsApp
        <MessageCircle className="size-4" aria-hidden />
      </button>
    </form>
  );
}
