ALTER TABLE public.shop_products
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS handle text;

ALTER TABLE public.rooms
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

ALTER TABLE public.treatments
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;
