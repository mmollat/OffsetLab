-- Extend LC250 applicability only where the model-year documents agree.
begin;

update public.torque_specs spec
set notes = case
      when category.slug = 'wheels' then
        '2024–2026 U.S. factory wheels. Applies to 1958 and Land Cruiser, and to First Edition for 2024.'
      else replace(spec.notes, '2024 U.S. Land Cruiser 250.', '2024–2025 U.S. Land Cruiser 250.')
    end,
    source_name = case
      when category.slug = 'wheels' then 'Toyota 2026 Land Cruiser Owner’s Manual (OM60Y03U, U.S. and Canada)'
      else replace(spec.source_name, '2024 Land Cruiser', '2025 Land Cruiser')
    end,
    source_url = case
      when category.slug = 'wheels' then 'https://www.toyota.ca/content/dam/toyota/documents/manuals/en/om60y03u/OM60Y03U.pdf#page=637'
      else replace(spec.source_url, '/Toyota/2024/', '/Toyota/2025/')
    end,
    source_note = case
      when category.slug = 'wheels' then 'Toyota’s 2024 (OM60U35U), 2025, and 2026 North American owner manuals all list 97 ft-lb (131 N·m).'
      else 'Compared the 2024 and 2025 model-year Toyota repair procedures and confirmed the same torque.'
    end,
    source_checked_at = now()
from public.torque_vehicle_generations generation
join public.torque_vehicle_models model on model.id = generation.model_id
join public.torque_vehicle_makes make on make.id = model.make_id,
public.torque_categories category
where spec.generation_id = generation.id
  and spec.category_id = category.id
  and make.slug = 'toyota' and model.slug = 'land-cruiser'
  and generation.slug = 'land-cruiser-250'
  and spec.source_status = 'verified'
  and (
    (category.slug = 'wheels' and spec.component = 'Wheels' and spec.fastener = 'Wheel lug nuts'
      and spec.torque_ft_lb = 97 and spec.torque_nm = 131
      and spec.source_url like '%OM60U35U.pdf%')
    or (category.slug in ('brakes', 'fluids')
      and spec.source_url like 'https://lemon-manuals.la/Toyota/2024/%'
      and spec.notes like '2024 U.S. Land Cruiser 250.%')
  );

commit;
