-- =============================================================================
-- Trazos de campo · Seed inicial de ejemplo
-- Dibujos, láminas y días de retiro de muestra (idempotente).
-- =============================================================================

insert into public.products (
  kind,
  slug,
  name,
  description,
  price_cents,
  stock,
  available_from,
  is_active,
  artwork_type,
  technique,
  dimensions,
  framed
) values
  (
    'cookie',
    'caballo-en-la-estepa',
    'Caballo en la estepa',
    'Estudio a mano alzada de caballo criollo en paisaje patagónico. Pieza única firmada.',
    4500000,
    1,
    current_date,
    true,
    'original',
    'Grafito y tinta sobre papel de algodón',
    '21 × 29,7 cm (A4)',
    false
  ),
  (
    'cookie',
    'retrato-criollo-lamina',
    'Retrato criollo (Lámina)',
    'Reproducción fine art impresa en papel mate de alto gramaje. Lista para enmarcar.',
    1800000,
    10,
    current_date,
    true,
    'print',
    'Impresión giclée sobre papel 250g',
    '21 × 29,7 cm (A4)',
    false
  ),
  (
    'cookie',
    'pinares-de-neuquen',
    'Pinares de Neuquén',
    'Boceto de araucarias y sendero de montaña al atardecer en Junín de los Andes.',
    3200000,
    1,
    current_date,
    true,
    'original',
    'Acuarela y estilógrafo sobre papel',
    '29,7 × 42 cm (A3)',
    true
  ),
  (
    'cookie',
    'potrillo-en-movimiento',
    'Potrillo en movimiento (Lámina)',
    'Ilustración suelta con trazos dinámicos de tinta y lápiz sepia.',
    1600000,
    8,
    current_date,
    true,
    'print',
    'Impresión fine art mate',
    '21 × 29,7 cm (A4)',
    false
  )
on conflict (slug) do nothing;

-- Costos internos de ejemplo (sólo visibles en /admin)
update public.product_costs pc
set cost_cents = case p.slug
  when 'caballo-en-la-estepa' then 900000
  when 'retrato-criollo-lamina' then 450000
  when 'pinares-de-neuquen' then 1100000
  when 'potrillo-en-movimiento' then 400000
  else 0
end
from public.products p
where pc.product_id = p.id
  and p.slug in (
    'caballo-en-la-estepa',
    'retrato-criollo-lamina',
    'pinares-de-neuquen',
    'potrillo-en-movimiento'
  );

-- Dúo de láminas (combo)
insert into public.products (
  kind,
  slug,
  name,
  description,
  price_cents,
  stock,
  available_from,
  is_active,
  artwork_type,
  technique,
  dimensions,
  framed
) values (
  'combo',
  'duo-laminas-campo',
  'Dúo de láminas de campo',
  'Combinación de dos láminas A4 (Retrato criollo + Potrillo en movimiento) a precio especial.',
  3000000,
  null,
  current_date,
  true,
  'print',
  'Impresión fine art mate',
  '2 × (21 × 29,7 cm)',
  false
)
on conflict (slug) do nothing;

insert into public.combo_items (combo_id, component_id, quantity)
select combo.id, comp.id, 1
from public.products combo
join public.products comp on comp.slug in ('retrato-criollo-lamina', 'potrillo-en-movimiento')
where combo.slug = 'duo-laminas-campo'
on conflict do nothing;
