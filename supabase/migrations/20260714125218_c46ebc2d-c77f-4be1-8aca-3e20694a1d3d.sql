
ALTER TABLE public.provider_services
  ADD COLUMN IF NOT EXISTS commission numeric NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'provider_services_provider_service_key'
  ) THEN
    ALTER TABLE public.provider_services
      ADD CONSTRAINT provider_services_provider_service_key UNIQUE (provider_id, service_id);
  END IF;
END $$;
