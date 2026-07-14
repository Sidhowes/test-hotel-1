
-- treatments
ALTER TABLE public.treatments
  ADD COLUMN IF NOT EXISTS posting_code text,
  ADD COLUMN IF NOT EXISTS setup_minutes integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cleanup_minutes integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS min_notice_hrs integer NOT NULL DEFAULT 24,
  ADD COLUMN IF NOT EXISTS max_participants integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS is_special boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS special_price numeric,
  ADD COLUMN IF NOT EXISTS group_bookable boolean NOT NULL DEFAULT false;

-- service_categories: allow parent + code
ALTER TABLE public.service_categories
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.service_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS code text;
CREATE INDEX IF NOT EXISTS idx_service_categories_parent ON public.service_categories(parent_id);

-- room ↔ service_category junction
CREATE TABLE IF NOT EXISTS public.room_service_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.service_categories(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, category_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_service_categories TO authenticated;
GRANT ALL ON public.room_service_categories TO service_role;
ALTER TABLE public.room_service_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage room_service_categories" ON public.room_service_categories
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff'));

-- room_availability: add day-of-week style slots (existing date rows still work)
ALTER TABLE public.room_availability
  ADD COLUMN IF NOT EXISTS day_of_week integer,
  ADD COLUMN IF NOT EXISTS specific_date date,
  ADD COLUMN IF NOT EXISTS start_time time,
  ADD COLUMN IF NOT EXISTS end_time time;

-- room_provider_priority: add position for ordering
ALTER TABLE public.room_provider_priority
  ADD COLUMN IF NOT EXISTS position integer NOT NULL DEFAULT 0;

-- provider_services: allowed flag
ALTER TABLE public.provider_services
  ADD COLUMN IF NOT EXISTS allowed boolean NOT NULL DEFAULT true;

-- providers: title
ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS title text;
