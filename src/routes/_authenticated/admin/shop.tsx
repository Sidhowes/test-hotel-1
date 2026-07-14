import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/shop")({
  component: ShopAdmin,
  head: () => ({ meta: [{ title: "Shop — Operator Console" }] }),
});

type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number;
  currency: string;
  image_url: string | null;
  source_url: string | null;
  handle: string | null;
  active: boolean;
  sort_order: number;
};

const emptyDraft = {
  name: "",
  description: "",
  category: "",
  price: 0,
  currency: "USD",
  image_url: "",
  source_url: "",
  active: true,
};

function ShopAdmin() {
  const [products, setProducts] = useState<Product[]>([]);
  const [draft, setDraft] = useState<typeof emptyDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const refresh = async () => {
    const { data, error } = await supabase
      .from("shop_products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) return toast.error(error.message);
    setProducts((data ?? []) as Product[]);
  };

  useEffect(() => { void refresh(); }, []);

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setDraft({
      name: p.name,
      description: p.description ?? "",
      category: p.category ?? "",
      price: Number(p.price),
      currency: p.currency || "USD",
      image_url: p.image_url ?? "",
      source_url: p.source_url ?? "",
      active: p.active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => { setEditingId(null); setDraft(emptyDraft); };

  const save = async () => {
    if (!draft.name.trim()) return toast.error("Name is required");
    const payload = {
      name: draft.name.trim(),
      description: draft.description.trim() || null,
      category: draft.category.trim() || null,
      price: Number(draft.price) || 0,
      currency: draft.currency.trim() || "USD",
      image_url: draft.image_url.trim() || null,
      source_url: draft.source_url.trim() || null,
      active: draft.active,
    };
    if (editingId) {
      const { error } = await supabase.from("shop_products").update(payload).eq("id", editingId);
      if (error) return toast.error(error.message);
      toast.success("Product updated");
    } else {
      const { error } = await supabase.from("shop_products").insert([{ ...payload, sort_order: products.length }]);
      if (error) return toast.error(error.message);
      toast.success("Product added");
    }
    reset();
    void refresh();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this product?")) return;
    const { error } = await supabase.from("shop_products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    void refresh();
  };

  const toggleActive = async (p: Product) => {
    const { error } = await supabase.from("shop_products").update({ active: !p.active }).eq("id", p.id);
    if (error) return toast.error(error.message);
    void refresh();
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || (p.category ?? "").toLowerCase().includes(q) || (p.description ?? "").toLowerCase().includes(q);
  });

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] tracking-luxe text-muted-foreground">Operator</p>
          <h1 className="mt-2 font-display text-3xl">Shop</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Curate retail products for guests. When at least one active product exists, a Shop tab appears in the guest portal.
          </p>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products"
          className="w-64 rounded border border-border bg-background px-3 py-2 text-sm"
        />
      </div>

      <section className="mt-8 rounded border border-border bg-background p-6">
        <h2 className="font-display text-lg">{editingId ? "Edit product" : "Add product"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-xs tracking-luxe text-muted-foreground">
            Name
            <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <label className="text-xs tracking-luxe text-muted-foreground">
            Category
            <input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <label className="text-xs tracking-luxe text-muted-foreground sm:col-span-2">
            Description
            <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={3}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <label className="text-xs tracking-luxe text-muted-foreground">
            Price
            <input type="number" step="0.01" value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <label className="text-xs tracking-luxe text-muted-foreground">
            Currency
            <input value={draft.currency} onChange={(e) => setDraft({ ...draft, currency: e.target.value.toUpperCase() })}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <label className="text-xs tracking-luxe text-muted-foreground sm:col-span-2">
            Image URL
            <input value={draft.image_url} onChange={(e) => setDraft({ ...draft, image_url: e.target.value })}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <label className="text-xs tracking-luxe text-muted-foreground sm:col-span-2">
            Source / buy URL
            <input value={draft.source_url} onChange={(e) => setDraft({ ...draft, source_url: e.target.value })}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <label className="flex items-center gap-2 text-xs tracking-luxe text-muted-foreground">
            <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
            Active
          </label>
        </div>
        <div className="mt-6 flex gap-3">
          <button onClick={save} className="rounded bg-foreground px-4 py-2 text-xs tracking-luxe text-background">
            {editingId ? "Save changes" : (<span className="inline-flex items-center gap-1"><Plus className="h-3 w-3" /> Add product</span>)}
          </button>
          {editingId && (
            <button onClick={reset} className="rounded border border-border px-4 py-2 text-xs tracking-luxe text-foreground">Cancel</button>
          )}
        </div>
      </section>

      <section className="mt-10">
        <p className="text-[10px] tracking-luxe text-muted-foreground">{filtered.length} products</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article key={p.id} className={`rounded border border-border bg-background overflow-hidden ${!p.active ? "opacity-60" : ""}`}>
              {p.image_url && (
                <div className="aspect-square bg-secondary/30">
                  <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-base">{p.name}</h3>
                  <p className="text-sm">{p.currency} {Number(p.price).toFixed(2)}</p>
                </div>
                {p.category && <p className="mt-1 text-[10px] tracking-luxe text-muted-foreground">{p.category}</p>}
                {p.description && <p className="mt-2 text-xs text-muted-foreground line-clamp-3">{p.description}</p>}
                <div className="mt-4 flex items-center justify-between text-[10px] tracking-luxe">
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(p)} className="text-foreground hover:underline">Edit</button>
                    <button onClick={() => toggleActive(p)} className="text-muted-foreground hover:text-foreground">
                      {p.active ? "Hide" : "Show"}
                    </button>
                    <button onClick={() => remove(p.id)} className="text-destructive hover:underline inline-flex items-center gap-1">
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                  {p.source_url && (
                    <a href={p.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <p className="text-sm text-muted-foreground">No products yet. Add your first product above.</p>
          )}
        </div>
      </section>
    </main>
  );
}
