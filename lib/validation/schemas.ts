import { z } from "zod";
import { normalizeArgentinePhone } from "@/lib/utils/phone";

const dateString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usá una fecha válida");
export const loginSchema = z.object({
  email: z.email("Ingresá un email válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Ingresá tu nombre")
    .max(80, "El nombre es demasiado largo"),
  customerEmail: z.email("Ingresá un email válido"),
  customerPhone: z
    .string()
    .trim()
    .refine((value) => normalizeArgentinePhone(value) !== null, {
      message:
        "Ingresá un celular argentino válido, con código de área (ej.: 11 5555 0100)",
    })
    .transform((value) => normalizeArgentinePhone(value) ?? value),
  phoneConfirmed: z
    .boolean()
    .refine((value) => value, {
      message: "Confirmá que el celular es correcto",
    }),
  notes: z.string().trim().max(500, "Máximo 500 caracteres").optional(),
  slotId: z.uuid("Elegí un día de retiro"),
  items: z
    .array(
      z.object({
        productId: z.uuid(),
        quantity: z.coerce.number().int().min(1).max(20),
      }),
    )
    .min(1, "Tu carrito está vacío")
    .max(20, "Demasiados productos en un mismo pedido"),
});

export const orderLookupSchema = z.object({
  email: z.email("Ingresá el email que usaste al reservar"),
  phone: z
    .string()
    .trim()
    .min(6, "Ingresá el teléfono que usaste al reservar")
    .max(30, "El teléfono es demasiado largo")
    .refine(
      (value) => value.replace(/\D/g, "").length >= 8,
      "Ingresá el teléfono completo, con código de área",
    ),
});

export const productIdSchema = z.uuid("Producto inválido");
export const orderIdSchema = z.uuid("Pedido inválido");

export const productSchema = z.object({
  id: z.uuid().optional(),
  kind: z.enum(["cookie", "combo"]),
  name: z.string().trim().min(2, "Ingresá un nombre").max(120),
  slug: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().max(1200).optional().default(""),
  price: z.coerce.number().min(0, "El precio no puede ser negativo").max(50_000_000),
  cost: z.coerce.number().min(0, "El costo no puede ser negativo").max(50_000_000),
  stock: z.coerce.number().int().min(0).max(100_000).optional(),
  availableFrom: dateString,
  isActive: z.boolean(),
  allergens: z.array(z.string().trim().min(1).max(40)).max(20),
  artworkType: z.enum(["original", "print"]).nullable().optional(),
  technique: z.string().trim().max(160).optional().default(""),
  dimensions: z.string().trim().max(120).optional().default(""),
  framed: z.boolean().optional().default(false),
  images: z.array(z.url("Cada imagen debe ser una URL válida")).max(6),
  components: z
    .array(
      z.object({
        productId: z.uuid(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .max(30),
});



export const orderStatusSchema = z.enum([
  "pending",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
]);

export const slotGenerationSchema = z
  .object({
    from: dateString,
    to: dateString,
  })
  .superRefine((value, ctx) => {
    if (value.to < value.from) {
      ctx.addIssue({
        code: "custom",
        message: "La fecha final debe ser posterior a la inicial",
        path: ["to"],
      });
    }

    const days =
      (new Date(`${value.to}T00:00:00`).getTime() -
        new Date(`${value.from}T00:00:00`).getTime()) /
      86_400_000;

    if (days > 90) {
      ctx.addIssue({
        code: "custom",
        message: "Generá como máximo 90 días por vez",
        path: ["to"],
      });
    }
  });

export type ProductInput = z.infer<typeof productSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type SlotGenerationInput = z.infer<typeof slotGenerationSchema>;
