-- Schema dump for public schema (structure only, no data)
-- Generated 2026-07-14T09:41:31Z

-- Enums
-- app_role enum already exists from foundation migration

-- ============================================
-- Table: activities
-- ============================================
CREATE TABLE public.activities (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  category text,
  duration_minutes integer DEFAULT 60 NOT NULL,
  price numeric DEFAULT 0 NOT NULL,
  image_url text,
  active boolean DEFAULT true NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  service_code text,
  category_id uuid
);
ALTER TABLE public.activities ADD CONSTRAINT activities_pkey PRIMARY KEY (id);
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activities TO authenticated;
GRANT ALL ON public.activities TO service_role;

CREATE TABLE public.ai_suggestions (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  audience text DEFAULT 'admin'::text NOT NULL,
  target_label text,
  target_booking_ref text,
  title text NOT NULL,
  body text,
  sort_order integer DEFAULT 0 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.ai_suggestions ADD CONSTRAINT ai_suggestions_pkey PRIMARY KEY (id);
ALTER TABLE public.ai_suggestions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_suggestions TO authenticated;
GRANT ALL ON public.ai_suggestions TO service_role;

CREATE TABLE public.api_config_runs (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  api_config_id uuid NOT NULL,
  status text NOT NULL,
  request_payload jsonb,
  response_status integer,
  response_body jsonb,
  error text,
  duration_ms integer,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.api_config_runs ADD CONSTRAINT api_config_runs_pkey PRIMARY KEY (id);
ALTER TABLE public.api_config_runs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.api_config_runs TO authenticated;
GRANT ALL ON public.api_config_runs TO service_role;

CREATE TABLE public.api_configs (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  base_url text NOT NULL,
  method text DEFAULT 'GET'::text NOT NULL,
  auth_type text DEFAULT 'none'::text NOT NULL,
  auth_config jsonb DEFAULT '{}'::jsonb NOT NULL,
  default_headers jsonb DEFAULT '{}'::jsonb NOT NULL,
  query_params jsonb DEFAULT '{}'::jsonb NOT NULL,
  body_template text,
  response_path text,
  active boolean DEFAULT true NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.api_configs ADD CONSTRAINT api_configs_pkey PRIMARY KEY (id);
ALTER TABLE public.api_configs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.api_configs TO authenticated;
GRANT ALL ON public.api_configs TO service_role;

CREATE TABLE public.bookings (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  booking_reference text NOT NULL,
  guest_surname text NOT NULL,
  arrival_date date,
  departure_date date,
  property text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.bookings ADD CONSTRAINT bookings_pkey PRIMARY KEY (id);
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;

CREATE TABLE public.comm_templates (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  kind text NOT NULL,
  name text NOT NULL,
  subject text,
  html_content text,
  sms_content text,
  preview_text text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.comm_templates ADD CONSTRAINT comm_templates_pkey PRIMARY KEY (id);
ALTER TABLE public.comm_templates ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.comm_templates TO authenticated;
GRANT ALL ON public.comm_templates TO service_role;

CREATE TABLE public.dashboard_metrics (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  label text NOT NULL,
  value text NOT NULL,
  subtitle text,
  sort_order integer DEFAULT 0 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.dashboard_metrics ADD CONSTRAINT dashboard_metrics_pkey PRIMARY KEY (id);
ALTER TABLE public.dashboard_metrics ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dashboard_metrics TO authenticated;
GRANT ALL ON public.dashboard_metrics TO service_role;

CREATE TABLE public.dining_reservations (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  table_id uuid,
  booking_reference text,
  guest_name text NOT NULL,
  reservation_date date DEFAULT CURRENT_DATE NOT NULL,
  reservation_time time without time zone NOT NULL,
  party_size integer DEFAULT 2 NOT NULL,
  notes text,
  status text DEFAULT 'reserved'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  restaurant_id uuid
);
ALTER TABLE public.dining_reservations ADD CONSTRAINT dining_reservations_pkey PRIMARY KEY (id);
ALTER TABLE public.dining_reservations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dining_reservations TO authenticated;
GRANT ALL ON public.dining_reservations TO service_role;

CREATE TABLE public.dining_tables (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  table_number integer NOT NULL,
  label text,
  seats integer DEFAULT 4 NOT NULL,
  x numeric DEFAULT 0 NOT NULL,
  y numeric DEFAULT 0 NOT NULL,
  rotation integer DEFAULT 0 NOT NULL,
  shape text DEFAULT 'rect'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  restaurant_id uuid,
  join_group uuid,
  reserved_for_date date,
  reserved_note text,
  reserved_from_time time without time zone,
  reserved_to_time time without time zone,
  join_for_date date,
  join_from_time time without time zone,
  join_to_time time without time zone
);
ALTER TABLE public.dining_tables ADD CONSTRAINT dining_tables_pkey PRIMARY KEY (id);
ALTER TABLE public.dining_tables ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dining_tables TO authenticated;
GRANT ALL ON public.dining_tables TO service_role;

CREATE TABLE public.field_mappings (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  api_config_id uuid NOT NULL,
  json_path text NOT NULL,
  table_name text NOT NULL,
  column_name text NOT NULL,
  data_type text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.field_mappings ADD CONSTRAINT field_mappings_pkey PRIMARY KEY (id);
ALTER TABLE public.field_mappings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.field_mappings TO authenticated;
GRANT ALL ON public.field_mappings TO service_role;

CREATE TABLE public.guest_cart_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  guest_id uuid NOT NULL,
  product_id uuid NOT NULL,
  quantity integer DEFAULT 1 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.guest_cart_items ADD CONSTRAINT guest_cart_items_pkey PRIMARY KEY (id);
ALTER TABLE public.guest_cart_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guest_cart_items TO authenticated;
GRANT ALL ON public.guest_cart_items TO service_role;

CREATE TABLE public.guest_checkouts (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  guest_id uuid NOT NULL,
  booking_reference text,
  items_snapshot jsonb DEFAULT '[]'::jsonb NOT NULL,
  subtotal_prebooked numeric DEFAULT 0 NOT NULL,
  subtotal_booked numeric DEFAULT 0 NOT NULL,
  subtotal_shop numeric DEFAULT 0 NOT NULL,
  total numeric DEFAULT 0 NOT NULL,
  currency text DEFAULT 'USD'::text NOT NULL,
  status text DEFAULT 'pending'::text NOT NULL,
  stripe_session_id text,
  paid_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.guest_checkouts ADD CONSTRAINT guest_checkouts_pkey PRIMARY KEY (id);
ALTER TABLE public.guest_checkouts ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guest_checkouts TO authenticated;
GRANT ALL ON public.guest_checkouts TO service_role;

CREATE TABLE public.guest_notifications (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  guest_id uuid,
  booking_reference text,
  kind text NOT NULL,
  title text NOT NULL,
  body text,
  read_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.guest_notifications ADD CONSTRAINT guest_notifications_pkey PRIMARY KEY (id);
ALTER TABLE public.guest_notifications ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guest_notifications TO authenticated;
GRANT ALL ON public.guest_notifications TO service_role;

CREATE TABLE public.guest_vitals (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  guest_id uuid NOT NULL,
  recorded_at timestamp with time zone DEFAULT now() NOT NULL,
  heart_rate integer,
  systolic integer,
  diastolic integer,
  weight_kg numeric,
  notes text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.guest_vitals ADD CONSTRAINT guest_vitals_pkey PRIMARY KEY (id);
ALTER TABLE public.guest_vitals ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guest_vitals TO authenticated;
GRANT ALL ON public.guest_vitals TO service_role;

CREATE TABLE public.itinerary_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  guest_id uuid,
  booking_reference text,
  scheduled_for timestamp with time zone,
  kind text NOT NULL,
  title text NOT NULL,
  description text,
  status text DEFAULT 'scheduled'::text NOT NULL,
  meta jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.itinerary_items ADD CONSTRAINT itinerary_items_pkey PRIMARY KEY (id);
ALTER TABLE public.itinerary_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.itinerary_items TO authenticated;
GRANT ALL ON public.itinerary_items TO service_role;

CREATE TABLE public.menu_sections (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  restaurant_id uuid,
  name text NOT NULL,
  sort_order integer DEFAULT 0 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.menu_sections ADD CONSTRAINT menu_sections_pkey PRIMARY KEY (id);
ALTER TABLE public.menu_sections ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.menu_sections TO authenticated;
GRANT ALL ON public.menu_sections TO service_role;

CREATE TABLE public.menu_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  section_id uuid,
  restaurant_id uuid,
  name text NOT NULL,
  description text,
  price numeric DEFAULT 0 NOT NULL,
  currency text DEFAULT 'USD'::text NOT NULL,
  image_url text,
  active boolean DEFAULT true NOT NULL,
  sort_order integer DEFAULT 0 NOT NULL,
  allergens text[],
  tags text[],
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.menu_items ADD CONSTRAINT menu_items_pkey PRIMARY KEY (id);
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.menu_items TO authenticated;
GRANT ALL ON public.menu_items TO service_role;

CREATE TABLE public.pms_customer_info (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  booking_reference text,
  data jsonb DEFAULT '{}'::jsonb NOT NULL,
  fetched_at timestamp with time zone DEFAULT now() NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.pms_customer_info ADD CONSTRAINT pms_customer_info_pkey PRIMARY KEY (id);
ALTER TABLE public.pms_customer_info ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pms_customer_info TO authenticated;
GRANT ALL ON public.pms_customer_info TO service_role;

CREATE TABLE public.providers (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  user_id uuid,
  full_name text NOT NULL,
  email text,
  phone text,
  avatar_url text,
  role text,
  active boolean DEFAULT true NOT NULL,
  bio text,
  team_id uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.providers ADD CONSTRAINT providers_pkey PRIMARY KEY (id);
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.providers TO authenticated;
GRANT ALL ON public.providers TO service_role;

CREATE TABLE public.provider_availability (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  provider_id uuid NOT NULL,
  weekday integer NOT NULL,
  start_time time without time zone NOT NULL,
  end_time time without time zone NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.provider_availability ADD CONSTRAINT provider_availability_pkey PRIMARY KEY (id);
ALTER TABLE public.provider_availability ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.provider_availability TO authenticated;
GRANT ALL ON public.provider_availability TO service_role;

CREATE TABLE public.provider_leave (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  provider_id uuid NOT NULL,
  starts_at timestamp with time zone NOT NULL,
  ends_at timestamp with time zone NOT NULL,
  reason text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.provider_leave ADD CONSTRAINT provider_leave_pkey PRIMARY KEY (id);
ALTER TABLE public.provider_leave ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.provider_leave TO authenticated;
GRANT ALL ON public.provider_leave TO service_role;

CREATE TABLE public.provider_services (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  provider_id uuid NOT NULL,
  service_id uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.provider_services ADD CONSTRAINT provider_services_pkey PRIMARY KEY (id);
ALTER TABLE public.provider_services ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.provider_services TO authenticated;
GRANT ALL ON public.provider_services TO service_role;

CREATE TABLE public.restaurants (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  image_url text,
  active boolean DEFAULT true NOT NULL,
  sort_order integer DEFAULT 0 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.restaurants ADD CONSTRAINT restaurants_pkey PRIMARY KEY (id);
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.restaurants TO authenticated;
GRANT ALL ON public.restaurants TO service_role;

CREATE TABLE public.restaurant_availability (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  restaurant_id uuid NOT NULL,
  weekday integer NOT NULL,
  open_time time without time zone NOT NULL,
  close_time time without time zone NOT NULL,
  seating_capacity integer,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.restaurant_availability ADD CONSTRAINT restaurant_availability_pkey PRIMARY KEY (id);
ALTER TABLE public.restaurant_availability ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.restaurant_availability TO authenticated;
GRANT ALL ON public.restaurant_availability TO service_role;

CREATE TABLE public.rooms (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  category_id uuid,
  name text NOT NULL,
  code text,
  capacity integer DEFAULT 2 NOT NULL,
  description text,
  image_url text,
  active boolean DEFAULT true NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.rooms ADD CONSTRAINT rooms_pkey PRIMARY KEY (id);
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rooms TO authenticated;
GRANT ALL ON public.rooms TO service_role;

CREATE TABLE public.room_availability (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  room_id uuid NOT NULL,
  the_date date NOT NULL,
  status text DEFAULT 'available'::text NOT NULL,
  price numeric,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.room_availability ADD CONSTRAINT room_availability_pkey PRIMARY KEY (id);
ALTER TABLE public.room_availability ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_availability TO authenticated;
GRANT ALL ON public.room_availability TO service_role;

CREATE TABLE public.room_categories (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  image_url text,
  sort_order integer DEFAULT 0 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.room_categories ADD CONSTRAINT room_categories_pkey PRIMARY KEY (id);
ALTER TABLE public.room_categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_categories TO authenticated;
GRANT ALL ON public.room_categories TO service_role;

CREATE TABLE public.room_provider_priority (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  room_id uuid NOT NULL,
  provider_id uuid NOT NULL,
  priority integer DEFAULT 0 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.room_provider_priority ADD CONSTRAINT room_provider_priority_pkey PRIMARY KEY (id);
ALTER TABLE public.room_provider_priority ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_provider_priority TO authenticated;
GRANT ALL ON public.room_provider_priority TO service_role;

CREATE TABLE public.saved_reports (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  query_text text NOT NULL,
  chart_config jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.saved_reports ADD CONSTRAINT saved_reports_pkey PRIMARY KEY (id);
ALTER TABLE public.saved_reports ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_reports TO authenticated;
GRANT ALL ON public.saved_reports TO service_role;

CREATE TABLE public.service_categories (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  image_url text,
  sort_order integer DEFAULT 0 NOT NULL,
  active boolean DEFAULT true NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.service_categories ADD CONSTRAINT service_categories_pkey PRIMARY KEY (id);
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_categories TO authenticated;
GRANT ALL ON public.service_categories TO service_role;

CREATE TABLE public.service_availability (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  service_id uuid NOT NULL,
  weekday integer NOT NULL,
  start_time time without time zone NOT NULL,
  end_time time without time zone NOT NULL,
  slot_minutes integer DEFAULT 60 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.service_availability ADD CONSTRAINT service_availability_pkey PRIMARY KEY (id);
ALTER TABLE public.service_availability ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_availability TO authenticated;
GRANT ALL ON public.service_availability TO service_role;

CREATE TABLE public.service_bookings (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  service_id uuid NOT NULL,
  provider_id uuid,
  room_id uuid,
  guest_id uuid,
  booking_reference text,
  starts_at timestamp with time zone NOT NULL,
  ends_at timestamp with time zone NOT NULL,
  status text DEFAULT 'booked'::text NOT NULL,
  notes text,
  price numeric,
  currency text DEFAULT 'USD'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.service_bookings ADD CONSTRAINT service_bookings_pkey PRIMARY KEY (id);
ALTER TABLE public.service_bookings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_bookings TO authenticated;
GRANT ALL ON public.service_bookings TO service_role;

CREATE TABLE public.service_rooms (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  service_id uuid NOT NULL,
  room_id uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.service_rooms ADD CONSTRAINT service_rooms_pkey PRIMARY KEY (id);
ALTER TABLE public.service_rooms ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_rooms TO authenticated;
GRANT ALL ON public.service_rooms TO service_role;

CREATE TABLE public.shop_products (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  price numeric DEFAULT 0 NOT NULL,
  currency text DEFAULT 'USD'::text NOT NULL,
  image_url text,
  category text,
  stock integer,
  active boolean DEFAULT true NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.shop_products ADD CONSTRAINT shop_products_pkey PRIMARY KEY (id);
ALTER TABLE public.shop_products ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shop_products TO authenticated;
GRANT ALL ON public.shop_products TO service_role;

CREATE TABLE public.stay_curations (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  booking_reference text,
  guest_id uuid,
  title text NOT NULL,
  body text,
  status text DEFAULT 'draft'::text NOT NULL,
  meta jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.stay_curations ADD CONSTRAINT stay_curations_pkey PRIMARY KEY (id);
ALTER TABLE public.stay_curations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stay_curations TO authenticated;
GRANT ALL ON public.stay_curations TO service_role;

CREATE TABLE public.strategies (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  active boolean DEFAULT false NOT NULL,
  latest_version_id uuid,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.strategies ADD CONSTRAINT strategies_pkey PRIMARY KEY (id);
ALTER TABLE public.strategies ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.strategies TO authenticated;
GRANT ALL ON public.strategies TO service_role;

CREATE TABLE public.strategy_versions (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  strategy_id uuid NOT NULL,
  version integer NOT NULL,
  graph jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.strategy_versions ADD CONSTRAINT strategy_versions_pkey PRIMARY KEY (id);
ALTER TABLE public.strategy_versions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.strategy_versions TO authenticated;
GRANT ALL ON public.strategy_versions TO service_role;

CREATE TABLE public.strategy_schedules (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  strategy_id uuid NOT NULL,
  cron text NOT NULL,
  active boolean DEFAULT true NOT NULL,
  next_run_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.strategy_schedules ADD CONSTRAINT strategy_schedules_pkey PRIMARY KEY (id);
ALTER TABLE public.strategy_schedules ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.strategy_schedules TO authenticated;
GRANT ALL ON public.strategy_schedules TO service_role;

CREATE TABLE public.strategy_runs (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  strategy_id uuid NOT NULL,
  version_id uuid,
  status text DEFAULT 'pending'::text NOT NULL,
  started_at timestamp with time zone,
  finished_at timestamp with time zone,
  input jsonb DEFAULT '{}'::jsonb NOT NULL,
  output jsonb DEFAULT '{}'::jsonb NOT NULL,
  error text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.strategy_runs ADD CONSTRAINT strategy_runs_pkey PRIMARY KEY (id);
ALTER TABLE public.strategy_runs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.strategy_runs TO authenticated;
GRANT ALL ON public.strategy_runs TO service_role;

CREATE TABLE public.strategy_executions (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  run_id uuid NOT NULL,
  node_id text NOT NULL,
  status text NOT NULL,
  input jsonb DEFAULT '{}'::jsonb NOT NULL,
  output jsonb DEFAULT '{}'::jsonb NOT NULL,
  error text,
  started_at timestamp with time zone,
  finished_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.strategy_executions ADD CONSTRAINT strategy_executions_pkey PRIMARY KEY (id);
ALTER TABLE public.strategy_executions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.strategy_executions TO authenticated;
GRANT ALL ON public.strategy_executions TO service_role;

CREATE TABLE public.table_mappings (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  source_table text NOT NULL,
  target_table text NOT NULL,
  mapping jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.table_mappings ADD CONSTRAINT table_mappings_pkey PRIMARY KEY (id);
ALTER TABLE public.table_mappings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.table_mappings TO authenticated;
GRANT ALL ON public.table_mappings TO service_role;

CREATE TABLE public.team_categories (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  sort_order integer DEFAULT 0 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.team_categories ADD CONSTRAINT team_categories_pkey PRIMARY KEY (id);
ALTER TABLE public.team_categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_categories TO authenticated;
GRANT ALL ON public.team_categories TO service_role;

CREATE TABLE public.teams (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  category_id uuid,
  leader_user_id uuid,
  description text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.teams ADD CONSTRAINT teams_pkey PRIMARY KEY (id);
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.teams TO authenticated;
GRANT ALL ON public.teams TO service_role;

CREATE TABLE public.treatments (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  category_id uuid,
  duration_minutes integer DEFAULT 60 NOT NULL,
  price numeric DEFAULT 0 NOT NULL,
  currency text DEFAULT 'USD'::text NOT NULL,
  image_url text,
  active boolean DEFAULT true NOT NULL,
  service_code text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.treatments ADD CONSTRAINT treatments_pkey PRIMARY KEY (id);
ALTER TABLE public.treatments ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.treatments TO authenticated;
GRANT ALL ON public.treatments TO service_role;

CREATE TABLE public.workflows (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  description text,
  active boolean DEFAULT false NOT NULL,
  definition jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.workflows ADD CONSTRAINT workflows_pkey PRIMARY KEY (id);
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflows TO authenticated;
GRANT ALL ON public.workflows TO service_role;

CREATE TABLE public.workflow_runs (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  workflow_id uuid NOT NULL,
  status text DEFAULT 'pending'::text NOT NULL,
  input jsonb DEFAULT '{}'::jsonb NOT NULL,
  output jsonb DEFAULT '{}'::jsonb NOT NULL,
  started_at timestamp with time zone,
  finished_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.workflow_runs ADD CONSTRAINT workflow_runs_pkey PRIMARY KEY (id);
ALTER TABLE public.workflow_runs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_runs TO authenticated;
GRANT ALL ON public.workflow_runs TO service_role;

CREATE TABLE public.workflow_status (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  workflow_id uuid,
  key text NOT NULL,
  value text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.workflow_status ADD CONSTRAINT workflow_status_pkey PRIMARY KEY (id);
ALTER TABLE public.workflow_status ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_status TO authenticated;
GRANT ALL ON public.workflow_status TO service_role;

CREATE TABLE public.workflow_steps (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  workflow_run_id uuid NOT NULL,
  step_key text NOT NULL,
  status text NOT NULL,
  input jsonb DEFAULT '{}'::jsonb NOT NULL,
  output jsonb DEFAULT '{}'::jsonb NOT NULL,
  error text,
  started_at timestamp with time zone,
  finished_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.workflow_steps ADD CONSTRAINT workflow_steps_pkey PRIMARY KEY (id);
ALTER TABLE public.workflow_steps ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_steps TO authenticated;
GRANT ALL ON public.workflow_steps TO service_role;

-- Default RLS policies: staff/admin can do anything; any authenticated user can read.
-- Per-role/guest-ownership refinements will be layered on as the UI is ported.
DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'activities','ai_suggestions','api_config_runs','api_configs','bookings','comm_templates',
    'dashboard_metrics','dining_reservations','dining_tables','field_mappings','guest_cart_items',
    'guest_checkouts','guest_notifications','guest_vitals','itinerary_items','menu_items','menu_sections',
    'pms_customer_info','providers','provider_availability','provider_leave','provider_services',
    'restaurants','restaurant_availability','rooms','room_availability','room_categories','room_provider_priority',
    'saved_reports','service_availability','service_bookings','service_categories','service_rooms',
    'shop_products','stay_curations','strategies','strategy_versions','strategy_schedules','strategy_runs',
    'strategy_executions','table_mappings','team_categories','teams','treatments',
    'workflows','workflow_runs','workflow_status','workflow_steps'
  ]) LOOP
    EXECUTE format($f$CREATE POLICY "admins manage %1$s" ON public.%1$I FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff')) WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'))$f$, t);
    EXECUTE format($f$CREATE POLICY "authenticated read %1$s" ON public.%1$I FOR SELECT TO authenticated USING (true)$f$, t);
  END LOOP;
END$$;
