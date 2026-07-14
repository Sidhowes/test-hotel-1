
-- saved_reports extensions
ALTER TABLE public.saved_reports
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS chart_type text DEFAULT 'bar',
  ADD COLUMN IF NOT EXISTS is_stock boolean DEFAULT false;

-- provider_availability: add specific_date for one-off overrides
ALTER TABLE public.provider_availability
  ADD COLUMN IF NOT EXISTS specific_date date;

-- providers: extra staff fields
ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS provider_code text,
  ADD COLUMN IF NOT EXISTS gender text,
  ADD COLUMN IF NOT EXISTS employment_status text DEFAULT 'active';

-- team_categories: allow hierarchy + code
ALTER TABLE public.team_categories
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.team_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS code text;

-- Link table: which service_categories a team owns
CREATE TABLE IF NOT EXISTS public.team_service_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.service_categories(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (team_id, category_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_service_categories TO authenticated;
GRANT ALL ON public.team_service_categories TO service_role;
ALTER TABLE public.team_service_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage team_service_categories" ON public.team_service_categories
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'));

-- restaurant_availability aliases
ALTER TABLE public.restaurant_availability
  ADD COLUMN IF NOT EXISTS day_of_week integer,
  ADD COLUMN IF NOT EXISTS start_time time,
  ADD COLUMN IF NOT EXISTS end_time time;

-- Admin-only read-only SQL runner for the Reports page
CREATE OR REPLACE FUNCTION public.execute_report_select(_sql text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
  cleaned text;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can run reports';
  END IF;

  cleaned := btrim(_sql);
  -- Remove trailing semicolons for the check
  cleaned := regexp_replace(cleaned, ';+\s*$', '');

  IF cleaned !~* '^\s*(select|with)\s' THEN
    RAISE EXCEPTION 'Only SELECT/WITH queries are allowed';
  END IF;

  IF cleaned ~* '\;' THEN
    RAISE EXCEPTION 'Multiple statements are not allowed';
  END IF;

  IF cleaned ~* '\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|copy|call|do)\b' THEN
    RAISE EXCEPTION 'Query contains a forbidden keyword';
  END IF;

  EXECUTE 'SELECT coalesce(jsonb_agg(t), ''[]''::jsonb) FROM (' || cleaned || ') t'
    INTO result;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.execute_report_select(text) FROM public;
GRANT EXECUTE ON FUNCTION public.execute_report_select(text) TO authenticated;
