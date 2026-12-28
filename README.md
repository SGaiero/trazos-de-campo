# Pi cookies

Plataforma de venta y gestión de cookies artesanales. Incluye una tienda pública con catálogo, carrito y reserva de retiro sin pasarela de pago, más un panel privado de administración con economía, productos, combos, calendario y tablero de pedidos.

> **Plantilla white-label.** La marca, el contacto, el idioma, la moneda, la zona horaria y la capacidad de los turnos se configuran con variables `NEXT_PUBLIC_*` y con `public.app_settings`; no hace falta editar componentes. Ver [5.1 Variables de entorno](#51-variables-de-entorno).

Stack: **Next.js 16 (App Router) · React 19 · TypeScript · Supabase (PostgreSQL + Auth + RLS) · Tailwind CSS 4**.

---

## 1. Funcionalidades

### Tienda pública
- Catálogo de cookies individuales y combos con stock en tiempo real.
- Carrito persistido en `localStorage`.
- Checkout de reserva con datos del cliente, día de retiro (sábado o domingo) y notas. Sin pago online.
- Stock y capacidad del día validados **dentro de una transacción PostgreSQL**.
- Confirmación con código de pedido y página pública de seguimiento en `/pedido/[code]`.
- Recuperación de pedidos en `/mis-pedidos` con el email y el teléfono del checkout (sin cuenta ni contraseña), más un atajo local por dispositivo.
- Los combos descuentan el stock de cada cookie que los compone.

### Panel de administración (`/admin`)
- **Dashboard**: balance, ingresos, ganancia bruta, por entregar, stock bajo y próximos retiros.
- **Pedidos**: tablero Kanban con estados `pending → preparing → ready → delivered` y cancelación con restauración de stock.
- **Calendario**: reservas agrupadas por día de retiro.
- **Productos**: CRUD de cookies y combos, imágenes, alérgenos, disponibilidad desde una fecha, costo privado y stock.
- **Disponibilidad**: generación masiva de días de retiro (fines de semana) con capacidad por día.
- **Economía**: ingresos entregados, costo de mercadería, ganancia bruta, balance neto y detalle diario.

### Seguridad
- Autenticación con Supabase Auth (email + contraseña).
- Lista blanca de administradores en `admin_users`; tener sesión no alcanza para entrar al panel.
- RLS en todas las tablas: el catálogo público nunca puede leer costos ni pedidos.
- Búsqueda de pedidos con email + teléfono, limitada por IP y sin exponer datos de contacto.
- Server Actions revalidan la autorización en cada llamada. Ocultar un botón no es una barrera de seguridad.
- Las imágenes y datos del catálogo se leen desde una vista pública (`catalog_items`) que excluye columnas privadas.

---

## 2. Arquitectura del proyecto

```
app/
├── (auth)/login/                 # Login del equipo
├── (store)/                      # Tienda pública
│   ├── page.tsx                  # Home + catálogo
│   ├── checkout/                 # Reserva
│   ├── mis-pedidos/              # Recuperar reservas por email + teléfono
│   └── pedido/[code]/            # Seguimiento público por código
├── admin/                        # Panel privado
│   ├── page.tsx                  # Dashboard
│   ├── orders/                   # Kanban de pedidos
│   ├── calendar/                 # Calendario de reservas
│   ├── products/                 # CRUD + new + [id]/edit
│   ├── availability/             # Generador de días de retiro
│   └── finance/                  # Economía
├── globals.css                   # Tailwind + clases base
└── layout.tsx                    # Fuentes y metadata

components/
├── admin/                        # Sidebar, formularios, Kanban, calendario, gráficos
├── store/                        # Carrito, catálogo, checkout, seguimiento
└── ui/                           # Button, Badge, Inputs, StatCard, EmptyState…

lib/
├── actions/                      # Server Actions (auth, products, checkout, orders…)
├── auth/                         # requireAdmin + lookup de sesión
├── data/                         # Lecturas tipadas y mapeo snake_case → dominio
├── supabase/                     # Clientes server/proxy y configuración
├── types/domain.ts               # Tipos de dominio
├── utils/                        # Formato de moneda/fechas, slugs, errores
└── validation/schemas.ts         # Zod schemas compartidos

supabase/
├── migrations/
│   ├── 20261116000100_schema.sql # Tablas, enums, triggers, índices
│   ├── 20261116000200_rls.sql    # RLS, grants, is_admin()
│   ├── 20261116000300_views.sql  # catalog_items, financial_summary…
│   ├── 20261116000400_rpc.sql    # create_order, update_order_status…
│   ├── 20261116000500_slots_public_availability.sql # cupos públicos
│   ├── 20261116000600_settings.sql # app_settings (zona + prefijo de pedido)
│   ├── 20261126000300_active_reservation_check.sql # aviso de reserva duplicada
│   └── 20261127000100_weekend_pickup_days.sql # retiro sábado/domingo, sin horas
└── seed.sql                      # Datos demo opcionales (borrables)
```

### Decisiones de diseño
- **Una sola tabla `products`** con `kind` (`cookie` | `combo`) y una tabla puente `combo_items`. Evita duplicar stock y permite combos flexibles.
- **Stock de combos derivado**: `min(floor(stock_cookie / cantidad_requerida))`. Los combos no tienen stock físico propio (`stock IS NULL`, validado por constraint).
- **Costos aislados** en `product_costs`, con RLS solo para administradores.
- **Dinero en centavos** (`integer`) para evitar errores de punto flotante.
- **Snapshots históricos** en `order_items` y `order_item_components`: cambiar precios o costos no reescribe pedidos anteriores.
- **Fechas de negocio** en la zona configurada con `NEXT_PUBLIC_TIMEZONE` (por defecto `America/Argentina/Buenos_Aires`).
- **Retiro en fin de semana**: un turno por sábado/domingo, sin hora ni anticipación mínima; se puede reservar hasta el final del día elegido.

---

## 3. Modelo de datos

| Tabla | Rol |
| --- | --- |
| `products` | Cookies y combos, precio, stock, disponibilidad, alérgenos. |
| `product_costs` | Costo unitario privado (solo admin). |
| `product_images` | Imágenes ordenadas por producto. |
| `combo_items` | Composición combo → cookie con cantidad. |
| `pickup_slots` | Días de retiro (sábado/domingo), sin hora ni cupo de pedidos. |
| `orders` | Reservas, estado, totales, pago y datos del cliente. |
| `order_items` | Líneas con snapshot de nombre, precio y costo. |
| `order_item_components` | Snapshot de las cookies usadas por cada combo vendido. |
| `stock_movements` | Auditoría de reservas, cancelaciones y ajustes. |

| `admin_users` | Lista blanca de acceso al panel. |
| `app_settings` | Reglas de negocio en la base: `business_timezone` y `order_prefix` (solo admin), leídas por `create_order`. |

Vistas:
- `catalog_items`: catálogo público con stock derivado, imágenes y componentes; sin costos.
- `pickup_slots_availability`: días de retiro con ocupación actual.
- `financial_summary`: ingresos, COGS, ganancia bruta, balance y ticket promedio.
- `daily_financials`: serie diaria de los últimos 30 días para el gráfico.

---

## 4. Transacción de checkout (anti race conditions)

`create_order` es una función PL/pgSQL `SECURITY DEFINER` que se ejecuta como una única transacción:

1. Bloquea el día con `SELECT … FOR UPDATE` y verifica que esté activo y que no haya terminado. No hay cupo de pedidos por día: el límite es el stock.
2. Ordena los IDs de productos y los bloquea con `FOR UPDATE` en orden estable de UUID (evita deadlocks).
3. Valida que cada producto esté activo, publicado y con stock suficiente.
4. Para combos, verifica y descuenta el stock de **cada cookie componente**.
5. Calcula precios y costos en el servidor (nunca confía en el cliente).
6. Escribe el pedido, sus líneas, snapshots de componentes y movimientos de stock.
7. Si cualquier paso falla, lanza una excepción y **todo se revierte**.

Server Action: `lib/actions/checkout.ts` → `supabase.rpc("create_order", …)`.

La cancelación usa `update_order_status`, que restaura el stock exactamente una vez (protegido por `stock_restored`) y registra el movimiento de devolución. Los ajustes manuales pasan por `adjust_stock`, que también audita cada delta.

---

## 5. Puesta en marcha

### Requisitos
- Node.js 20+
- Proyecto de Supabase (o Supabase CLI local)

### 5.1 Variables de entorno

Copiá el ejemplo y completá las credenciales:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

El resto de la configuración es opcional y vive en `.env.example` / `lib/config.ts`:

| Grupo | Variables |
| --- | --- |
| Marca | `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_SITE_TAGLINE`, `NEXT_PUBLIC_SITE_DESCRIPTION`, `NEXT_PUBLIC_HERO_IMAGE_URL` |
| Contacto | `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_INSTAGRAM`, `NEXT_PUBLIC_PICKUP_LOCATION` |
| Idioma y moneda | `NEXT_PUBLIC_LOCALE`, `NEXT_PUBLIC_CURRENCY`, `NEXT_PUBLIC_TIMEZONE` |
| Turnos | `NEXT_PUBLIC_SLOT_GENERATOR_DAYS`, `NEXT_PUBLIC_BOOKING_WINDOW_DAYS` (retiro siempre sábado/domingo, sin hora ni cupo de pedidos) |
| Búsqueda de pedidos | `ORDER_LOOKUP_SALT` (opcional, solo servidor; sal para hashear IPs en el rate limit) |

> La aplicación degrada con elegancia si faltan las credenciales: muestra catálogo/admin vacíos y avisos de configuración en lugar de romper el build. Los `NEXT_PUBLIC_*` se inyectan en el build, así que reiniciá `next dev` o redeployá después de cambiarlos.

### 5.2 Base de datos

Con Supabase CLI:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

O ejecutá manualmente en el SQL Editor, en este orden:

1. `supabase/migrations/20261116000100_schema.sql`
2. `supabase/migrations/20261116000200_rls.sql`
3. `supabase/migrations/20261116000300_views.sql`
4. `supabase/migrations/20261116000400_rpc.sql`
5. `supabase/migrations/20261116000500_slots_public_availability.sql`
6. `supabase/migrations/20261116000600_settings.sql`
7. `supabase/migrations/20261116000700_storage.sql`
8. `supabase/migrations/20261122000100_order_lookup.sql`
9. `supabase/migrations/20261123000100_fix_finance_views.sql`
10. `supabase/migrations/20261124000100_finance_timezone.sql`
11. `supabase/migrations/20261125000100_product_delete_fks.sql`
12. `supabase/migrations/20261125000200_product_delete_fks_fix.sql`
13. `supabase/migrations/20261125000300_product_delete_fks_repair.sql`
14. `supabase/migrations/20261126000100_delete_order.sql`
15. `supabase/migrations/20261126000200_daily_financials_include_future.sql`
16. `supabase/migrations/20261126000300_active_reservation_check.sql`
17. `supabase/migrations/20261128000100_delete_pickup_slot.sql`
18. `supabase/migrations/20261128000200_create_order_stock_only.sql`
19. `supabase/seed.sql` (opcional: carga productos, combos, turnos y pedidos de ejemplo; podés saltearlo y crear tu catálogo desde el panel)

Si **solo** querés habilitar el borrado de productos (por ejemplo en una base que ya tenía las migraciones anteriores), alcanza con ejecutar una vez `supabase/product_delete_all_in_one.sql`. Reemplaza a los pasos 11–13, es idempotente e incluye al final una consulta que muestra el estado de las FKs hacia `products`.

Para habilitar el borrado de pedidos desde el panel, ejecutá `supabase/migrations/20261126000100_delete_order.sql`. Sin esa RPC el botón igual funciona (usa la lógica de cancelación + borrado), pero los movimientos de stock del pedido quedan con `order_id` nulo en la auditoría.

Para habilitar el borrado de días de retiro, ejecutá `supabase/migrations/20261128000100_delete_pickup_slot.sql`. Sin esa RPC el botón igual funciona (verifica los pedidos antes de borrar), pero la comprobación no es atómica. Un día con pedidos nunca se borra: el panel muestra cuántos hay y sugiere desactivarlo.

No hay límite de pedidos por día: `supabase/migrations/20261128000200_create_order_stock_only.sql` reemplaza `create_order` para que el único límite sea el stock de cookies (incluidos los componentes de los combos) y la fecha de publicación. Si no aplicás esa migración, la RPC anterior sigue aplicando el cupo de 8 pedidos por día aunque la UI ya no lo muestre.

El checkout valida y normaliza el celular a E.164 (`+54...`) y pide una confirmación explícita. No usa SMS: la verificación por OTP se descartó porque agrega fricción y costo por pedido sin resolver un problema real en esta etapa.

La migración `20261126000300_active_reservation_check.sql` agrega la RPC del aviso de reserva duplicada (muestra el pedido anterior y permite continuar); si no está aplicada, el aviso simplemente no aparece y el checkout sigue funcionando.

Si ya ejecutaste el seed y querés que el panel arranque en cero (sin pedidos demo), ejecutá una vez:

```sql
-- contenido de supabase/reset_demo_orders.sql
```

Ese script borra solo los pedidos de ejemplo, restaura el stock que tenían reservado y conserva catálogo, turnos y usuarios admin.

Después de migrar, ajustá las reglas que viven en la base (opcional):

```sql
update public.app_settings
set business_timezone = 'America/Argentina/Buenos_Aires',
    order_prefix = 'CP'
where id;
```

### 5.3 Crear el administrador

1. En Supabase → **Authentication → Users**, creá el usuario administrador (email + contraseña).
2. Insertá su `user_id` en la lista blanca, reemplazando el email por el tuyo:

```sql
insert into public.admin_users (user_id, email)
select id, email
from auth.users
where email = 'tu-email@ejemplo.com'
on conflict (user_id) do nothing;
```

No hay registro público: solo los emails de `admin_users` pueden entrar al panel.

### 5.4 Desarrollo

```bash
npm install
npm run dev
```

- Tienda: `http://localhost:3000`
- Panel: `http://localhost:3000/admin`
- Login: `http://localhost:3000/login`

```bash
npm run lint    # ESLint
npm run build   # Build de producción + type check
npm start       # Servidor de producción
```

### 5.5 Deploy en Vercel

1. Subí el repo a GitHub y conectalo en Vercel (o usá `npx vercel`).
2. En **Settings → Environment Variables**, agregá para **Production y Preview**:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   ```

3. Build command `npm run build`, framework Next.js (autodetectado). Vercel usa Node 22; no hace falta configuración extra.
4. Ejecutá **todas** las migraciones de `supabase/migrations` (incluidas `20261116000500_slots_public_availability.sql` y `20261116000600_settings.sql`) antes de probar el checkout.
5. En **Supabase → Authentication → URL Configuration**, poné la URL de Vercel como *Site URL*.

> `NEXT_PUBLIC_*` se inlinea en el build: si cambiás estas variables o el `.env.local`, volvé a desplegar. El archivo `.env.local` no se sube (está en `.gitignore`).

---

## 6. Diseño y Tailwind

Todos los colores viven en `tailwind.config.js` y se cargan desde `app/globals.css` con `@config` (Tailwind 4):

- `primary` — café/marrón de marca.
- `secondary` — crema/arena para superficies.
- `tertiary` — taupe para textos de apoyo.
- `accent` — caramelo para precios, foco y destacados.
- `background`, `surface`, `foreground`, `muted`, `border`, `success`, `warning`, `danger`, `info`.

Cambiar un valor en ese archivo actualiza toda la aplicación. Las clases reutilizables (`.card`, `.field-input`, `.container-page`, `.table-head`) están en `app/globals.css`.

---

## 7. Notas de producción

- Configurá las variables de entorno en el hosting antes del build.
- Las imágenes aceptan URLs HTTPS externas (Unsplash/Supabase Storage en la demo). Si querés restringirlas, ajustá `images.remotePatterns` en `next.config.ts`.
- El código de pedido es el identificador público: no expongas datos sensibles adicionales en la vista de seguimiento.
- Ejecutá los ajustes de stock y cambios de estado desde el panel para conservar la auditoría en `stock_movements`.
- Si tu negocio no está en `America/Argentina/Buenos_Aires`, además de `NEXT_PUBLIC_TIMEZONE` actualizá `business_timezone` en `public.app_settings` (la validación de disponibilidad y el `seed.sql` la leen de ahí). El prefijo público de los pedidos se cambia con `order_prefix` en la misma tabla.
- El seed es contenido de ejemplo: podés borrar los productos/pedidos demo desde el panel o no ejecutarlo.
# trazos-de-campo
