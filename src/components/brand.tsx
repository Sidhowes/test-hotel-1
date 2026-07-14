import { useSuspenseQuery } from "@tanstack/react-query";
import { siteConfigQueryOptions, FALLBACK_SITE_CONFIG } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function useBrand() {
  const { data } = useSuspenseQuery(siteConfigQueryOptions);
  return data ?? (FALLBACK_SITE_CONFIG as unknown as NonNullable<typeof data>);
}

/**
 * <Brand /> — text logo. Falls back to brand_name when no logo_url set.
 */
export function Brand({ className, variant = "auto" }: { className?: string; variant?: "auto" | "light" | "dark" }) {
  const b = useBrand();
  const logo = variant === "dark" ? b.logo_dark_url || b.logo_url : b.logo_url;
  if (logo) {
    return <img src={logo} alt={b.brand_name} className={cn("h-8 w-auto", className)} />;
  }
  return (
    <span className={cn("font-display text-xl font-semibold tracking-tight", className)}>
      {b.brand_name}
    </span>
  );
}

/**
 * ThemeVars — inject brand color / fonts as CSS vars on <html>.
 * Mount once near root.
 */
export function ThemeVars() {
  const b = useBrand();
  const style = `:root{--brand-primary:${b.primary_color ?? "#0f766e"};--brand-font-display:'${b.font_display ?? "Cormorant Garamond"}';--brand-font-sans:'${b.font_sans ?? "Inter"}';}`;
  return <style dangerouslySetInnerHTML={{ __html: style }} />;
}
