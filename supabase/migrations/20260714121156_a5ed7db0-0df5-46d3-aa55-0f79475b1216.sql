CREATE OR REPLACE FUNCTION public.clear_all_demo_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can clear data';
  END IF;

  DELETE FROM public.strategy_executions;
  DELETE FROM public.strategy_runs;
  DELETE FROM public.strategy_versions;
  DELETE FROM public.strategy_schedules;
  DELETE FROM public.strategies;
  DELETE FROM public.workflow_steps;
  DELETE FROM public.workflow_status;
  DELETE FROM public.workflow_runs;
  DELETE FROM public.workflows;
  DELETE FROM public.api_config_runs;
  DELETE FROM public.field_mappings;
  DELETE FROM public.table_mappings;
  DELETE FROM public.api_configs;
  DELETE FROM public.provider_services;
  DELETE FROM public.provider_availability;
  DELETE FROM public.provider_leave;
  DELETE FROM public.service_rooms;
  DELETE FROM public.service_availability;
  DELETE FROM public.service_bookings;
  DELETE FROM public.treatments;
  DELETE FROM public.activities;
  DELETE FROM public.service_categories;
  DELETE FROM public.dining_reservations;
  DELETE FROM public.menu_items;
  DELETE FROM public.menu_sections;
  DELETE FROM public.dining_tables;
  DELETE FROM public.restaurant_availability;
  DELETE FROM public.restaurants;
  DELETE FROM public.room_availability;
  DELETE FROM public.room_provider_priority;
  DELETE FROM public.rooms;
  DELETE FROM public.room_categories;
  DELETE FROM public.shop_products;
  DELETE FROM public.guest_cart_items;
  DELETE FROM public.guest_notifications;
  DELETE FROM public.guest_vitals;
  DELETE FROM public.guest_checkouts;
  DELETE FROM public.itinerary_items;
  DELETE FROM public.stay_curations;
  DELETE FROM public.bookings;
  DELETE FROM public.pms_customer_info;
  DELETE FROM public.dashboard_metrics;
  DELETE FROM public.ai_suggestions;
  DELETE FROM public.team_categories;
  DELETE FROM public.teams;
END;
$$;

GRANT EXECUTE ON FUNCTION public.clear_all_demo_data() TO authenticated;

INSERT INTO public.api_configs (id,name,active,method,base_url,auth_type,auth_config,description,query_params,body_template,response_path,default_headers) VALUES ('4bbaf04a-2bd6-457f-9456-7dc09fe9deac','Maestro SALT',TRUE,'POST','https://example.com/api/public/maestro','none','{}'::jsonb,'Maestro PMS','{}'::jsonb,E'<?xml version="1.0" encoding="utf-8"?>\n<Request>\n  <Version>1.0</Version>\n  <HotelId>233</HotelId>\n  <GetSalt/>\n</Request>','','{"Content-Type": "application/xml"}'::jsonb) ON CONFLICT DO NOTHING;
INSERT INTO public.api_configs (id,name,active,method,base_url,auth_type,auth_config,description,query_params,body_template,response_path,default_headers) VALUES ('1a5a911d-80ec-41e9-b2df-3c98de5f05a5','Maestro ReservationList',TRUE,'POST','https://example.com/api/public/maestro','none','{}'::jsonb,'Get reservation details by number','{}'::jsonb,E'<?xml version="1.0" encoding="utf-8"?>\n<Request>\n  <Version>1.0</Version>\n  <HotelId>233</HotelId>\n  <PasswordHash>{{password_hash}}</PasswordHash>\n  <Action>ReservationList</Action>\n  <ReservationNumber>{{reservation_number}}</ReservationNumber>\n</Request>','','{"Content-Type": "application/xml"}'::jsonb) ON CONFLICT DO NOTHING;

INSERT INTO public.bookings (id,property,arrival_date,guest_surname,departure_date,booking_reference) VALUES ('12fbc7c2-3bae-4cd5-a736-87e7cc6620b6','Anse Chastanet','2026-01-10','Patel','2026-01-17','SEN-1003') ON CONFLICT DO NOTHING;
INSERT INTO public.bookings (id,property,arrival_date,guest_surname,departure_date,booking_reference) VALUES ('a58dcb1f-1662-48f8-a952-df13479a902f','Anse Chastanet','2026-01-12','Laurent','2026-01-19','SEN-1001') ON CONFLICT DO NOTHING;
INSERT INTO public.bookings (id,property,arrival_date,guest_surname,departure_date,booking_reference) VALUES ('2fa1c80b-23e4-4506-8df4-4304fb85e7ab','Anse Chastanet','2026-01-14','Chen','2026-01-21','SEN-1002') ON CONFLICT DO NOTHING;

INSERT INTO public.dashboard_metrics (id,label,value,subtitle,sort_order) VALUES ('5b212ba5-5ef8-4e53-9da5-2fdccaf3b1c8','AI Acceptance','81%','Itineraries accepted',3) ON CONFLICT DO NOTHING;
INSERT INTO public.dashboard_metrics (id,label,value,subtitle,sort_order) VALUES ('fbe2755f-d657-4de3-a7e0-8021c0a9fd3e','Revenue (24h)','$184k','+12% MoM',4) ON CONFLICT DO NOTHING;
INSERT INTO public.dashboard_metrics (id,label,value,subtitle,sort_order) VALUES ('acb1cf0a-7a7f-42f5-a310-b36d2d8a699e','Bookings today','148','32 spa · 64 dining',2) ON CONFLICT DO NOTHING;
INSERT INTO public.dashboard_metrics (id,label,value,subtitle,sort_order) VALUES ('dce79a67-902c-4dd2-96a9-3bfab437d1aa','Occupancy','92%','+4% vs last wk',1) ON CONFLICT DO NOTHING;

INSERT INTO public.restaurants (id,name,description) VALUES ('fa1c2d0d-9d54-40c9-acf7-b80329cfb442','Tao','Thai Cuisine') ON CONFLICT DO NOTHING;

INSERT INTO public.service_categories (id,name,sort_order) VALUES ('a64d6aa5-b335-495d-a4b6-a9fb7e2a7731','Fitness',1) ON CONFLICT DO NOTHING;
INSERT INTO public.service_categories (id,name,sort_order) VALUES ('c73a8d9a-6792-43f3-b86c-c707365a4bd8','Water Sports',0) ON CONFLICT DO NOTHING;

INSERT INTO public.shop_products (id,name,price,active,category,currency,image_url,description) VALUES ('71df80c7-c3b3-4f0a-9b55-cc9368afbd94','The Centring Body Oil',87.00,TRUE,'Body Oil','USD','https://cdn.shopify.com/s/files/1/0631/0802/2431/files/centering-bodyoil-3.jpg?v=1742342931','Ease. Release. Realign. A sweet-scented, silky body oil.') ON CONFLICT DO NOTHING;
INSERT INTO public.shop_products (id,name,price,active,category,currency,image_url,description) VALUES ('661e5712-09c3-4adb-a537-d380d320bf2e','The Face Oil',163.00,TRUE,'Skincare','USD','https://cdn.shopify.com/s/files/1/0631/0802/2431/files/face-oil-bottle2.jpg?v=1742782663','Calm. Defend. Brighten. A restorative face oil.') ON CONFLICT DO NOTHING;
INSERT INTO public.shop_products (id,name,price,active,category,currency,image_url,description) VALUES ('90c07628-4ff0-4321-9a10-164cc2d452ac','The Brightening Serum',119.00,TRUE,'Skincare','USD','https://cdn.shopify.com/s/files/1/0631/0802/2431/files/brightening-serum-bottle2.jpg?v=1736208735','Rehydrate. Balance. Luminate.') ON CONFLICT DO NOTHING;
INSERT INTO public.shop_products (id,name,price,active,category,currency,image_url,description) VALUES ('e637dd58-c87c-456f-a313-6ac1fdc1c42b','The Lotion',37.00,TRUE,'Body Care','USD','https://cdn.shopify.com/s/files/1/0631/0802/2431/files/hand-body-lotion2.jpg?v=1734913273','Nourish. Rehydrate. Calm.') ON CONFLICT DO NOTHING;
INSERT INTO public.shop_products (id,name,price,active,category,currency,image_url,description) VALUES ('92e6e24e-f8b7-4824-9412-7f790d80b64f','The Breakfast Tea',28.00,TRUE,'Black Tea','USD','https://cdn.shopify.com/s/files/1/0631/0802/2431/files/tea-breakfast-tea.jpg?v=1742673599','A reviving black breakfast tea.') ON CONFLICT DO NOTHING;

INSERT INTO public.strategies (id,name,active,description) VALUES ('2320c28d-a287-4e52-86bb-548f3da0f6d6','Get Reservation by Number',TRUE,'Salt to sha256 to ReservationList.') ON CONFLICT DO NOTHING;
