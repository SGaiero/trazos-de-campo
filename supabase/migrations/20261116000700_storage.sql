-- =============================================================================
-- Storefront · 007 · Supabase Storage para fotos de productos
--
-- Bucket público `product-images`:
--   - lectura pública (la usa el catálogo y next/image)
--   - escritura solo para administradores (public.is_admin())
--
-- Las fotos se suben desde el panel ya recortadas a 4:3 y comprimidas a JPEG,
-- así que el límite de 6 MB es un resguardo, no el tamaño esperado (~200 KB).
--
-- Ejecutá esta migración después de 006_settings.sql. Es idempotente: se puede
-- correr varias veces sin duplicar el bucket ni las políticas.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  6 * 1024 * 1024,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- -----------------------------------------------------------------------------
-- Lectura pública del bucket. Los objetos igual se sirven por URL pública, pero
-- esta política permite listarlos y descargarlos también por la API de Storage.
-- -----------------------------------------------------------------------------
drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'product-images');

-- -----------------------------------------------------------------------------
-- Escritura exclusiva para administradores.
-- -----------------------------------------------------------------------------
drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'product-images' and public.is_admin())
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'product-images' and public.is_admin());

-- -----------------------------------------------------------------------------
-- Limpieza: una versión anterior de esta migración creaba las mismas reglas con
-- nombres en español. Si ya se ejecutó, las borramos para no dejar políticas
-- duplicadas sobre el bucket.
-- -----------------------------------------------------------------------------
drop policy if exists "Lectura pública de imágenes de productos" on storage.objects;
drop policy if exists "Admins pueden subir imágenes de productos" on storage.objects;
drop policy if exists "Admins pueden actualizar imágenes de productos" on storage.objects;
drop policy if exists "Admins pueden borrar imágenes de productos" on storage.objects;
