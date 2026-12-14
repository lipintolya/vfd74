-- Supabase SQL Editor. Requires 2026-11-sekret-catalog.sql.
-- Catalog SKU per opening direction and box. The site uses REFLEX_PRICES
-- in src/data/skrytye-dveri-products.ts, keyed by these stable model IDs.
-- Black edge, single mirror. Photos resolve to public/media/invisible/.
begin;

insert into public.models (id, series_id, name, sku, has_glass, trim) values
  ('4c8cb911-286d-49e4-aad1-f7e0dba7d479', 'd805f916-afd8-476e-abb2-93c9cc49ba0d', 'Рефлекс Секрет Стандарт',        'REFLEX-SEKRET-BLACK-STANDARD',        false, 'Чёрная'),
  ('c41852cc-4620-4d5d-aad2-016965aa45c2', 'd805f916-afd8-476e-abb2-93c9cc49ba0d', 'Рефлекс Секрет Лайт',            'REFLEX-SEKRET-BLACK-LITE',            false, 'Чёрная'),
  ('d5056cab-2f0b-4070-a5c9-edadc91e72b0', 'd805f916-afd8-476e-abb2-93c9cc49ba0d', 'Рефлекс Секрет Реверс Стандарт', 'REFLEX-SEKRET-REVERS-BLACK-STANDARD', false, 'Чёрная'),
  ('2479bd2f-a10c-4357-a2b9-44adfb3eca2d', 'd805f916-afd8-476e-abb2-93c9cc49ba0d', 'Рефлекс Секрет Реверс Лайт',     'REFLEX-SEKRET-REVERS-BLACK-LITE',     false, 'Чёрная')
on conflict (id) do nothing;

insert into public.model_colors (model_id, color_id, price_rrp, photo_url) values
  ('4c8cb911-286d-49e4-aad1-f7e0dba7d479', '23bf1f50-02af-4eef-b40c-d750f08d2475', 19790, 'https://storage.yandexcloud.net/vfd74ru/invisible/invisible_door.webp'),
  ('c41852cc-4620-4d5d-aad2-016965aa45c2', '23bf1f50-02af-4eef-b40c-d750f08d2475', 19790, 'https://storage.yandexcloud.net/vfd74ru/invisible/invisible_door.webp'),
  ('d5056cab-2f0b-4070-a5c9-edadc91e72b0', '23bf1f50-02af-4eef-b40c-d750f08d2475', 24620, 'https://storage.yandexcloud.net/vfd74ru/invisible/A158F8FC-901B-4262-BDF6-D68E573300C8.webp'),
  ('2479bd2f-a10c-4357-a2b9-44adfb3eca2d', '23bf1f50-02af-4eef-b40c-d750f08d2475', 24620, 'https://storage.yandexcloud.net/vfd74ru/invisible/A158F8FC-901B-4262-BDF6-D68E573300C8.webp')
on conflict (model_id, color_id) do nothing;

commit;

-- Expected result: four variants, each with a price and a render.
select m.name, m.trim, c.name as finish, mc.price_rrp, mc.photo_url
from public.models m
join public.model_colors mc on mc.model_id = m.id
join public.colors c on c.id = mc.color_id
where m.sku like 'REFLEX-SEKRET-%'
order by mc.price_rrp, m.name;
