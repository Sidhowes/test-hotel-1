DO $$
DECLARE
  new_uid uuid := gen_random_uuid();
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'sidadmin@mail.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      new_uid,
      'authenticated', 'authenticated',
      'sidadmin@mail.com',
      crypt('Test123', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Site Admin"}'::jsonb,
      now(), now(), '', '', '', ''
    );

    INSERT INTO auth.identities (
      id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), new_uid, new_uid::text,
      jsonb_build_object('sub', new_uid::text, 'email', 'sidadmin@mail.com', 'email_verified', true),
      'email', now(), now(), now()
    );
  ELSE
    SELECT id INTO new_uid FROM auth.users WHERE email = 'sidadmin@mail.com';
  END IF;

  -- Ensure profile + admin role (handle_new_user trigger may have already run)
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new_uid, 'sidadmin@mail.com', 'Site Admin')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (new_uid, 'admin'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;
END $$;