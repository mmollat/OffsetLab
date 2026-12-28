-- Toyota Land Cruiser 250 verified wheel and service torques.
begin;

insert into public.torque_vehicle_models (make_id, name, slug)
select id, 'Land Cruiser', 'land-cruiser' from public.torque_vehicle_makes where slug = 'toyota'
on conflict (make_id, slug) do nothing;

insert into public.torque_vehicle_generations (model_id, name, slug, start_year)
select model.id, '250 Series', 'land-cruiser-250', 2024
from public.torque_vehicle_models model
join public.torque_vehicle_makes make on make.id = model.make_id
where make.slug = 'toyota' and model.slug = 'land-cruiser'
on conflict (model_id, slug) do nothing;

with seed(category_slug, component, fastener, torque_ft_lb, torque_nm, source_name, source_url, notes, warning) as (
  values
    ('wheels', 'Wheels', 'Wheel lug nuts', 97, 131, 'Toyota 2024 Land Cruiser Owner’s Manual (OM60U35U)', 'https://www.landcruiserforum.com/manuals/2024-toyota-landcruiser/OM60U35U.pdf#page=614', '2024 U.S. factory wheels, including 1958, Land Cruiser and First Edition. See the flat-tire and tire/wheel sections.', 'Keep the wheel studs and nuts free of oil and grease.'),
    ('brakes', 'Front caliper', 'Caliper mounting bolts', 151, 205, 'Toyota 2024 Land Cruiser Repair Manual — Front Brake: Installation', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Brakes/Mechanical%20-%20Hydraulic/Brake%20System%20%28Front%29%20-%20Service%20Information/Front%20Brake/Installation%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. See the linked Toyota service procedure.', null),
    ('brakes', 'Rear caliper bracket', 'Bracket mounting bolts', 151, 205, 'Toyota 2024 Land Cruiser Repair Manual — Rear Brake: Installation', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Brakes/Mechanical%20-%20Hydraulic/Brake%20System%20%28Rear%29%20-%20Service%20Information/Rear%20Brake/Installation%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. See the linked Toyota service procedure.', null),
    ('brakes', 'Rear caliper', 'Slide pin bolts', 41, 55, 'Toyota 2024 Land Cruiser Repair Manual — Rear Brake: Installation', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Brakes/Mechanical%20-%20Hydraulic/Brake%20System%20%28Rear%29%20-%20Service%20Information/Rear%20Brake/Installation%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Follow the factory procedure for bolt replacement and brake bleeding.', null),
    ('brakes', 'Rear caliper', 'Brake hose union bolt', 22, 30, 'Toyota 2024 Land Cruiser Repair Manual — Rear Brake: Installation', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Brakes/Mechanical%20-%20Hydraulic/Brake%20System%20%28Rear%29%20-%20Service%20Information/Rear%20Brake/Installation%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Use a new union bolt and gasket per Toyota.', null),
    ('brakes', 'Front and rear brakes', 'Caliper bleeder screws', 8, 10.8, 'Toyota 2024 Land Cruiser Repair Manual — Brake Fluid: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/Brake%20Fluid/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Follow Toyota’s electronically controlled brake service procedure.', null),
    ('fluids', 'Engine oil (T24A-FTS)', 'Oil pan drain plug', 30, 40, 'Toyota 2024 Land Cruiser Repair Manual — Engine Oil and Filter: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/T24A-FTS%20Oil%20And%20Oil%20Filter/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Use a new drain plug gasket.', null),
    ('fluids', 'Engine oil (T24A-FTS)', 'Oil filter', 13, 17.5, 'Toyota 2024 Land Cruiser Repair Manual — Engine Oil and Filter: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/T24A-FTS%20Oil%20And%20Oil%20Filter/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Toyota also specifies three-quarters of a turn after gasket contact when tool access is limited.', null),
    ('fluids', 'Front differential', 'Drain plug', 48, 64.7, 'Toyota 2024 Land Cruiser Repair Manual — Differential Oil: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/Differential%20Oil/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Use a new plug gasket.', null),
    ('fluids', 'Front differential', 'Fill plug', 29, 39.2, 'Toyota 2024 Land Cruiser Repair Manual — Differential Oil: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/Differential%20Oil/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Use a new plug gasket.', null),
    ('fluids', 'Rear differential', 'Drain plug', 36, 49, 'Toyota 2024 Land Cruiser Repair Manual — Differential Oil: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/Differential%20Oil/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Use a new plug gasket.', null),
    ('fluids', 'Rear differential', 'Fill plug', 36, 49, 'Toyota 2024 Land Cruiser Repair Manual — Differential Oil: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/Differential%20Oil/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Use a new plug gasket.', null),
    ('fluids', 'Transfer case (VF4CM)', 'Drain plug', 27, 37, 'Toyota 2024 Land Cruiser Repair Manual — VF4CM Transfer Oil: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/VF4CM%20Transfer%20Oil/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Use a new plug gasket.', null),
    ('fluids', 'Transfer case (VF4CM)', 'Fill plug', 27, 37, 'Toyota 2024 Land Cruiser Repair Manual — VF4CM Transfer Oil: Replacement', 'https://lemon-manuals.la/Toyota/2024/Land%20Cruiser%20Base/Repair%20and%20Diagnosis/Maintenance/Procedures/Maintenance%20-%20Service%20Information/VF4CM%20Transfer%20Oil/Replacement%20%5B02%2F2024%20-%20%5D/Procedure/', '2024 U.S. Land Cruiser 250. Use a new plug gasket.', null)
)
insert into public.torque_specs (generation_id, category_id, component, fastener, torque_ft_lb, torque_nm, source_status, source_name, source_url, notes, warning, source_checked_at)
select generation.id, category.id, seed.component, seed.fastener, seed.torque_ft_lb, seed.torque_nm,
       'verified', seed.source_name, seed.source_url, seed.notes, seed.warning, now()
from seed
join public.torque_categories category on category.slug = seed.category_slug
join public.torque_vehicle_makes make on make.slug = 'toyota'
join public.torque_vehicle_models model on model.make_id = make.id and model.slug = 'land-cruiser'
join public.torque_vehicle_generations generation on generation.model_id = model.id and generation.slug = 'land-cruiser-250'
on conflict (generation_id, category_id, component, fastener) do nothing;

commit;
