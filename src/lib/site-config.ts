import { queryOptions } from "@tanstack/react-query";
import { getSiteConfig } from "./site-config.functions";

export const siteConfigQueryOptions = queryOptions({
  queryKey: ["site-config"],
  queryFn: () => getSiteConfig(),
  staleTime: 60_000,
});

export type SiteConfig = NonNullable<Awaited<ReturnType<typeof getSiteConfig>>>;

export const FALLBACK_SITE_CONFIG = {
  brand_name: "Your Hotel",
  tagline: "A place to unwind, curated for you.",
  primary_color: "#0f766e",
  font_display: "Cormorant Garamond",
  font_sans: "Inter",
  currency: "USD",
  locale: "en-US",
  timezone: "UTC",
  logo_url: null,
  favicon_url: null,
  og_image_url: null,
  hero: {},
  sections: [],
  gallery: [],
  footer: {},
  social_links: {},
  features: { spa: true, dining: true, activities: true, shop: true, marketing_site: true },
} as const;
