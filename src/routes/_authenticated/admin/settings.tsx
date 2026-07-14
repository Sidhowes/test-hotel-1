import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { siteConfigQueryOptions } from "@/lib/site-config";
import { updateSiteConfig } from "@/lib/site-config.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteConfigQueryOptions),
  component: SiteSettings,
  head: () => ({ meta: [{ title: "Company settings — Operator Console" }] }),
});

function SiteSettings() {
  const { data: cfg } = useSuspenseQuery(siteConfigQueryOptions);
  const queryClient = useQueryClient();
  const update = useServerFn(updateSiteConfig);

  const [brandName, setBrandName] = useState(cfg?.brand_name ?? "");
  const [tagline, setTagline] = useState(cfg?.tagline ?? "");
  const [logoUrl, setLogoUrl] = useState(cfg?.logo_url ?? "");
  const [primaryColor, setPrimaryColor] = useState(cfg?.primary_color ?? "#0f766e");
  const [contactEmail, setContactEmail] = useState(cfg?.contact_email ?? "");
  const [contactPhone, setContactPhone] = useState(cfg?.contact_phone ?? "");
  const [heroTitle, setHeroTitle] = useState((cfg?.hero as any)?.title ?? "");
  const [heroSubtitle, setHeroSubtitle] = useState((cfg?.hero as any)?.subtitle ?? "");
  const [heroImage, setHeroImage] = useState((cfg?.hero as any)?.image_url ?? "");
  const [heroVideo, setHeroVideo] = useState((cfg?.hero as any)?.video_url ?? "");
  const [sectionsJson, setSectionsJson] = useState(JSON.stringify(cfg?.sections ?? [], null, 2));
  const [galleryJson, setGalleryJson] = useState(JSON.stringify(cfg?.gallery ?? [], null, 2));
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      let sections: unknown = [];
      let gallery: unknown = [];
      try { sections = JSON.parse(sectionsJson); } catch { throw new Error("Sections JSON is invalid"); }
      try { gallery = JSON.parse(galleryJson); } catch { throw new Error("Gallery JSON is invalid"); }
      await update({
        data: {
          brand_name: brandName,
          tagline: tagline || null,
          logo_url: logoUrl || null,
          primary_color: primaryColor,
          contact_email: contactEmail || null,
          contact_phone: contactPhone || null,
          hero: {
            title: heroTitle || null,
            subtitle: heroSubtitle || null,
            image_url: heroImage || null,
            video_url: heroVideo || null,
          },
          sections: sections as any,
          gallery: gallery as any,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["site-config"] });
      toast.success("Site settings saved");
    } catch (err: any) {
      toast.error(err.message ?? "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p-6 lg:p-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="tracking-luxe text-[10px] text-muted-foreground">Configure</p>
          <h1 className="mt-2 font-display text-4xl">Company settings</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            White-label your portal. Everything on your public marketing site and guest portal reads from this record.
          </p>
        </div>
        <button
          onClick={save}
          disabled={busy}
          className="tracking-luxe rounded-full bg-foreground px-6 py-2 text-[10px] text-background disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save changes"}
        </button>
      </div>

      <div className="mt-10 space-y-6">
        <Section title="Brand">
          <div className="grid gap-6 sm:grid-cols-2">
            <UnderlineField label="Brand name" value={brandName} onChange={setBrandName} />
            <UnderlineField label="Tagline" value={tagline} onChange={setTagline} />
            <UnderlineField label="Logo URL" value={logoUrl} onChange={setLogoUrl} placeholder="https://…" />
            <ColorField label="Primary color" value={primaryColor} onChange={setPrimaryColor} fallback="#0f766e" />
          </div>
          {logoUrl && (
            <div className="mt-6 rounded border border-border bg-secondary/30 p-4">
              <img src={logoUrl} alt="Logo preview" className="h-16 w-auto object-contain" />
            </div>
          )}
        </Section>

        <Section title="Contact">
          <div className="grid gap-6 sm:grid-cols-2">
            <UnderlineField label="Email" value={contactEmail} onChange={setContactEmail} type="email" />
            <UnderlineField label="Phone" value={contactPhone} onChange={setContactPhone} />
          </div>
        </Section>

        <Section title="Hero" description="Top of the public marketing site.">
          <div className="grid gap-6 sm:grid-cols-2">
            <UnderlineField label="Title" value={heroTitle} onChange={setHeroTitle} />
            <UnderlineField label="Subtitle" value={heroSubtitle} onChange={setHeroSubtitle} />
            <UnderlineField label="Background image URL" value={heroImage} onChange={setHeroImage} placeholder="https://…" />
            <UnderlineField label="Background video URL" value={heroVideo} onChange={setHeroVideo} placeholder="https://… .mp4" />
          </div>
          {heroImage && (
            <div className="mt-6 overflow-hidden rounded border border-border">
              <img src={heroImage} alt="Hero preview" className="h-48 w-full object-cover" />
            </div>
          )}
        </Section>

        <Section title="Sections" description={'JSON array. Each: { "id","title","body","image_url","cta_label","cta_href" }'}>
          <textarea rows={10} value={sectionsJson} onChange={(e) => setSectionsJson(e.target.value)} className="w-full rounded border border-border bg-background px-3 py-2 font-mono text-xs" />
        </Section>

        <Section title="Gallery" description={'JSON array. Each: { "url","alt","caption" }'}>
          <textarea rows={8} value={galleryJson} onChange={(e) => setGalleryJson(e.target.value)} className="w-full rounded border border-border bg-background px-3 py-2 font-mono text-xs" />
        </Section>
      </div>
    </div>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded border border-border bg-background p-6">
      <div className="pb-4">
        <p className="font-display text-xl">{title}</p>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function UnderlineField({ label, value, onChange, placeholder, type }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <label className="block">
      <span className="tracking-luxe text-[10px] text-muted-foreground">{label}</span>
      <input
        type={type ?? "text"}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full border-b border-border bg-transparent py-2 font-display text-lg outline-none focus:border-foreground"
      />
    </label>
  );
}

function ColorField({ label, value, onChange, fallback }: { label: string; value: string; onChange: (v: string) => void; fallback: string }) {
  return (
    <label className="block">
      <span className="tracking-luxe text-[10px] text-muted-foreground">{label}</span>
      <div className="mt-2 flex items-center gap-3">
        <input
          type="color"
          value={hexFromAny(value) || fallback}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-14 cursor-pointer rounded border border-border bg-transparent p-1"
          aria-label={`Pick ${label}`}
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`${fallback} or oklch(...)`}
          className="flex-1 border-b border-border bg-transparent py-2 font-display text-lg outline-none focus:border-foreground"
        />
        <div
          className="h-10 w-10 rounded-full border border-border"
          style={value ? { background: value } : undefined}
          aria-label="Color preview"
        />
      </div>
    </label>
  );
}

function hexFromAny(v: string): string | null {
  const s = (v || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s;
  if (/^#[0-9a-fA-F]{3}$/.test(s)) return "#" + s.slice(1).split("").map((c) => c + c).join("");
  return null;
}
