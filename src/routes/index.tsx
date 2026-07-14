import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { siteConfigQueryOptions } from "@/lib/site-config";
import { SiteHeader } from "@/components/site-header";
import { ThemeVars } from "@/components/brand";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteConfigQueryOptions),
  component: Marketing,
});

function Marketing() {
  const { data: cfg } = useSuspenseQuery(siteConfigQueryOptions);
  const hero = (cfg?.hero ?? {}) as {
    title?: string;
    subtitle?: string;
    image_url?: string;
    video_url?: string;
    cta_label?: string;
    cta_href?: string;
  };
  const sections = (cfg?.sections ?? []) as Array<{
    id?: string;
    type?: string;
    title?: string;
    body?: string;
    image_url?: string;
    cta_label?: string;
    cta_href?: string;
  }>;
  const gallery = (cfg?.gallery ?? []) as Array<{ url: string; alt?: string; caption?: string }>;
  const footer = (cfg?.footer ?? {}) as { note?: string };
  const social = (cfg?.social_links ?? {}) as Record<string, string>;

  return (
    <div className="min-h-screen bg-background">
      <ThemeVars />
      <SiteHeader />

      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        {hero.video_url ? (
          <video
            src={hero.video_url}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
        ) : hero.image_url ? (
          <img
            src={hero.image_url}
            alt=""
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-accent via-background to-background" />
        )}
        {(hero.image_url || hero.video_url) && (
          <div className="absolute inset-0 -z-10 bg-black/35" />
        )}
        <div className="mx-auto max-w-4xl px-6 py-32 text-center sm:py-40 lg:py-56">
          <h1
            className={`font-display text-5xl font-semibold leading-tight sm:text-6xl lg:text-7xl ${hero.image_url || hero.video_url ? "text-white" : "text-foreground"}`}
          >
            {hero.title ?? cfg?.brand_name ?? "Your Hotel"}
          </h1>
          <p
            className={`mx-auto mt-6 max-w-2xl text-lg ${hero.image_url || hero.video_url ? "text-white/85" : "text-muted-foreground"}`}
          >
            {hero.subtitle ?? cfg?.tagline ?? "A place to unwind, curated for you."}
          </p>
          <div className="mt-10 flex justify-center gap-3">
            <Button asChild size="lg">
              <a href={hero.cta_href ?? "/auth"}>{hero.cta_label ?? "Book your stay"}</a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href="#stay">Explore</a>
            </Button>
          </div>
        </div>
      </section>

      {/* SECTIONS (driven by site_config.sections) */}
      {sections.length > 0 ? (
        sections.map((s, i) => (
          <section
            key={s.id ?? i}
            id={s.type ?? `section-${i}`}
            className={`mx-auto max-w-7xl px-6 py-24 lg:px-8 ${i % 2 === 0 ? "" : "bg-muted/30"}`}
          >
            <div className={`grid items-center gap-12 lg:grid-cols-2 ${i % 2 === 0 ? "" : "lg:[&>div:first-child]:order-2"}`}>
              <div>
                <h2 className="font-display text-4xl font-semibold sm:text-5xl">{s.title}</h2>
                <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
                {s.cta_href && (
                  <Button asChild className="mt-8" variant="outline">
                    <a href={s.cta_href}>{s.cta_label ?? "Learn more"}</a>
                  </Button>
                )}
              </div>
              {s.image_url && (
                <div className="overflow-hidden rounded-lg">
                  <img src={s.image_url} alt={s.title ?? ""} className="h-full w-full object-cover" />
                </div>
              )}
            </div>
          </section>
        ))
      ) : (
        <PlaceholderSections />
      )}

      {/* GALLERY */}
      {gallery.length > 0 && (
        <section id="gallery" className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
          <h2 className="font-display text-4xl font-semibold">Gallery</h2>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {gallery.map((g, i) => (
              <figure key={i} className="overflow-hidden rounded-lg">
                <img src={g.url} alt={g.alt ?? ""} className="aspect-square w-full object-cover" />
                {g.caption && <figcaption className="mt-2 text-xs text-muted-foreground">{g.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="border-t border-border/60 bg-muted/20 py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="font-display text-2xl">{cfg?.brand_name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{footer.note ?? cfg?.tagline}</p>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              {cfg?.contact_email && <a href={`mailto:${cfg.contact_email}`} className="hover:text-foreground">{cfg.contact_email}</a>}
              {cfg?.contact_phone && <a href={`tel:${cfg.contact_phone}`} className="hover:text-foreground">{cfg.contact_phone}</a>}
              {Object.entries(social).map(([k, v]) => (
                <a key={k} href={v} className="capitalize hover:text-foreground">{k}</a>
              ))}
            </div>
          </div>
          <p className="mt-8 text-xs text-muted-foreground">
            © {new Date().getFullYear()} {cfg?.legal_name ?? cfg?.brand_name}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function PlaceholderSections() {
  return (
    <>
      <section id="stay" className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm uppercase tracking-widest text-muted-foreground">The stay</p>
            <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
              Rooms carved from the shoreline
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              Configure this section from the admin console. Add hero copy, imagery, and CTAs that mirror your existing website — the master template pulls every word and photograph from your <code>site_config</code>.
            </p>
          </div>
          <div className="aspect-[4/5] rounded-lg bg-gradient-to-br from-accent to-secondary" />
        </div>
      </section>
      <section id="dining" className="bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">Dining</p>
          <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Kitchens that taste of place</h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Your onboarding form will populate this section with restaurants, menus, hours, and reservation copy — one for one with the source site you paste in.
          </p>
        </div>
      </section>
      <section id="experiences" className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">Experiences</p>
        <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">A calendar shaped around you</h2>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Spa, activities, retreats — each with a curated itinerary drafted by your on-site team.
        </p>
      </section>
    </>
  );
}
