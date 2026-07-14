
-- =========================================================================
-- 0. Enums
-- =========================================================================
CREATE TYPE public.app_role AS ENUM ('admin', 'staff', 'team_leader', 'provider', 'guest');

-- =========================================================================
-- 1. profiles (one row per auth.users row)
-- =========================================================================
CREATE TABLE public.profiles (
  id                  uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email               text,
  full_name           text,
  avatar_url          text,
  phone               text,
  booking_reference   text,          -- for guests
  preferences         jsonb NOT NULL DEFAULT '{}'::jsonb,
  onboarded_at        timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX profiles_booking_reference_idx ON public.profiles(booking_reference);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 2. user_roles + has_role (security-definer)
-- =========================================================================
CREATE TABLE public.user_roles (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role        public.app_role NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
CREATE INDEX user_roles_user_id_idx ON public.user_roles(user_id);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

-- =========================================================================
-- 3. staff_invites
-- =========================================================================
CREATE TABLE public.staff_invites (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email        text NOT NULL,
  role         public.app_role NOT NULL,
  invited_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  token        uuid NOT NULL DEFAULT gen_random_uuid(),
  accepted_at  timestamptz,
  accepted_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  expires_at   timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email, role)
);
CREATE INDEX staff_invites_email_idx ON public.staff_invites(lower(email));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_invites TO authenticated;
GRANT ALL ON public.staff_invites TO service_role;
ALTER TABLE public.staff_invites ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 4. site_config (singleton — one row per deployment)
-- =========================================================================
CREATE TABLE public.site_config (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton         boolean NOT NULL DEFAULT true,
  brand_name        text NOT NULL DEFAULT 'Your Hotel',
  legal_name        text,
  tagline           text,
  logo_url          text,
  logo_dark_url     text,
  favicon_url       text,
  og_image_url      text,
  primary_color     text DEFAULT '#0f766e',
  theme_tokens      jsonb NOT NULL DEFAULT '{}'::jsonb,
  font_display      text DEFAULT 'Cormorant Garamond',
  font_sans         text DEFAULT 'Inter',
  currency          text NOT NULL DEFAULT 'USD',
  locale            text NOT NULL DEFAULT 'en-US',
  timezone          text NOT NULL DEFAULT 'UTC',
  address           jsonb,
  contact_email     text,
  contact_phone     text,
  -- Marketing/public website — copied from hotel's real site during onboarding
  hero              jsonb NOT NULL DEFAULT '{}'::jsonb,   -- { title, subtitle, image_url, video_url, cta }
  sections          jsonb NOT NULL DEFAULT '[]'::jsonb,   -- [{ id, type, title, body, image_url, cta }]
  gallery           jsonb NOT NULL DEFAULT '[]'::jsonb,   -- [{ url, alt, caption }]
  footer            jsonb NOT NULL DEFAULT '{}'::jsonb,
  social_links      jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- Feature toggles + integration configs
  features          jsonb NOT NULL DEFAULT '{"spa":true,"dining":true,"activities":true,"shop":true,"concierge_ai":true,"marketing_site":true}'::jsonb,
  integrations      jsonb NOT NULL DEFAULT '{}'::jsonb,
  ai_config         jsonb NOT NULL DEFAULT '{"model":"google/gemini-2.5-flash"}'::jsonb,
  updated_at        timestamptz NOT NULL DEFAULT now(),
  updated_by        uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX site_config_singleton_idx ON public.site_config((singleton));

GRANT SELECT ON public.site_config TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_config TO authenticated;
GRANT ALL ON public.site_config TO service_role;
ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;

-- Seed the singleton row so the frontend always has something to read
INSERT INTO public.site_config (brand_name, tagline, primary_color)
VALUES ('Your Hotel', 'A place to unwind, curated for you.', '#0f766e');

-- =========================================================================
-- 5. feature_flags
-- =========================================================================
CREATE TABLE public.feature_flags (
  key         text PRIMARY KEY,
  enabled     boolean NOT NULL DEFAULT false,
  config      jsonb NOT NULL DEFAULT '{}'::jsonb,
  description text,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.feature_flags TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.feature_flags TO authenticated;
GRANT ALL ON public.feature_flags TO service_role;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 6. audit_logs
-- =========================================================================
CREATE TABLE public.audit_logs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action       text NOT NULL,        -- e.g. 'insert', 'update', 'delete', 'login'
  entity       text NOT NULL,        -- table or logical entity name
  entity_id    text,
  before       jsonb,
  after        jsonb,
  metadata     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_entity_idx ON public.audit_logs(entity, entity_id);
CREATE INDEX audit_logs_created_at_idx ON public.audit_logs(created_at DESC);
CREATE INDEX audit_logs_actor_idx ON public.audit_logs(actor_user_id);

GRANT SELECT, INSERT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 7. updated_at helper trigger
-- =========================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_site_config_updated_at BEFORE UPDATE ON public.site_config
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_feature_flags_updated_at BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =========================================================================
-- 8. handle_new_user — auto-create profile and assign role
-- =========================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invited_role public.app_role;
  meta         jsonb := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
BEGIN
  -- Create profile
  INSERT INTO public.profiles (id, email, full_name, avatar_url, booking_reference)
  VALUES (
    NEW.id,
    NEW.email,
    meta->>'full_name',
    meta->>'avatar_url',
    meta->>'booking_reference'
  )
  ON CONFLICT (id) DO NOTHING;

  -- Consume any matching invite
  SELECT role INTO invited_role
  FROM public.staff_invites
  WHERE lower(email) = lower(NEW.email)
    AND accepted_at IS NULL
    AND expires_at > now()
  ORDER BY created_at DESC
  LIMIT 1;

  IF invited_role IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, invited_role)
    ON CONFLICT (user_id, role) DO NOTHING;

    UPDATE public.staff_invites
    SET accepted_at = now(), accepted_by = NEW.id
    WHERE lower(email) = lower(NEW.email)
      AND accepted_at IS NULL;
  ELSE
    -- Default: guest
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'guest')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================================================================
-- 9. RLS policies
-- =========================================================================

-- profiles
CREATE POLICY "own profile read"
  ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff'));
CREATE POLICY "own profile insert"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());
CREATE POLICY "own profile update"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- user_roles
CREATE POLICY "read own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin manages roles"
  ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- staff_invites
CREATE POLICY "admin manages invites"
  ON public.staff_invites FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "invitee reads own invite"
  ON public.staff_invites FOR SELECT TO authenticated
  USING (lower(email) = lower(coalesce((auth.jwt() ->> 'email'), '')));

-- site_config
CREATE POLICY "anyone reads site_config"
  ON public.site_config FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin updates site_config"
  ON public.site_config FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- feature_flags
CREATE POLICY "anyone reads flags"
  ON public.feature_flags FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "admin manages flags"
  ON public.feature_flags FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- audit_logs
CREATE POLICY "admin reads audit"
  ON public.audit_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "system writes audit"
  ON public.audit_logs FOR INSERT TO authenticated
  WITH CHECK (actor_user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
