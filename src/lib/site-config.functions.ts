import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Public read of the singleton site_config row.
 * Anyone (including anon visitors) can read this — needed to render the
 * public marketing site, login page, favicon, and OG tags.
 */
export const getSiteConfig = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  const supabase = createClient<Database>(process.env.SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });

  const { data, error } = await supabase
    .from("site_config")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("getSiteConfig failed", error);
    return null;
  }
  return data;
});

const patchSchema = z.object({
  brand_name: z.string().min(1).max(200).optional(),
  legal_name: z.string().max(200).nullable().optional(),
  tagline: z.string().max(300).nullable().optional(),
  logo_url: z.string().url().nullable().optional(),
  logo_dark_url: z.string().url().nullable().optional(),
  favicon_url: z.string().url().nullable().optional(),
  og_image_url: z.string().url().nullable().optional(),
  primary_color: z.string().max(32).optional(),
  font_display: z.string().max(80).optional(),
  font_sans: z.string().max(80).optional(),
  currency: z.string().length(3).optional(),
  locale: z.string().max(16).optional(),
  timezone: z.string().max(64).optional(),
  contact_email: z.string().email().nullable().optional(),
  contact_phone: z.string().max(40).nullable().optional(),
  address: z.record(z.string(), z.any()).nullable().optional(),
  hero: z.record(z.string(), z.any()).optional(),
  sections: z.array(z.record(z.string(), z.any())).optional(),
  gallery: z.array(z.record(z.string(), z.any())).optional(),
  footer: z.record(z.string(), z.any()).optional(),
  social_links: z.record(z.string(), z.any()).optional(),
  features: z.record(z.string(), z.any()).optional(),
  integrations: z.record(z.string(), z.any()).optional(),
  ai_config: z.record(z.string(), z.any()).optional(),
});

export const updateSiteConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => patchSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { data: existing } = await context.supabase
      .from("site_config")
      .select("id")
      .limit(1)
      .maybeSingle();
    if (!existing) throw new Error("site_config row missing");

    const { data: updated, error } = await context.supabase
      .from("site_config")
      .update({ ...data, updated_by: context.userId })
      .eq("id", existing.id)
      .select("*")
      .single();
    if (error) throw error;
    return updated;
  });
