import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/services")({
  component: ServicesAdmin,
  head: () => ({ meta: [{ title: "All services — Operator Console" }] }),
});

type Service = {
  id: string;
  name: string;
  service_code: string | null;
  posting_code: string | null;
  description: string | null;
  category_id: string | null;
  duration_minutes: number;
  setup_minutes: number;
  cleanup_minutes: number;
  min_notice_hrs: number;
  max_participants: number;
  price: number;
  image_url: string | null;
  active: boolean;
  is_special: boolean;
  special_price: number | null;
  group_bookable: boolean;
};

type Category = { id: string; name: string; sort_order: number; parent_id: string | null; code: string | null };

type Draft = {
  id?: string;
  name: string;
  service_code: string;
  posting_code: string;
  category_id: string | null;
  duration_minutes: number;
  setup_minutes: number;
  cleanup_minutes: number;
  min_notice_hrs: number;
  max_participants: number;
  price: number;
  description: string;
  image_url: string | null;
  active: boolean;
  is_special: boolean;
  special_price: number | null;
  group_bookable: boolean;
};

const emptyDraft: Draft = {
  name: "",
  service_code: "",
  posting_code: "",
  category_id: null,
  duration_minutes: 60,
  setup_minutes: 0,
  cleanup_minutes: 0,
  min_notice_hrs: 24,
  max_participants: 1,
  price: 0,
  description: "",
  image_url: null,
  active: true,
  is_special: false,
  special_price: null,
  group_bookable: false,
};

type CatDraft = {
  id?: string;
  name: string;
  code: string;
  parent_id: string | null;
};

function ServicesAdmin() {
  const [selectedParent, setSelectedParent] = useState<string | "all" | "uncat">("all");
  const [selectedSub, setSelectedSub] = useState<string | "all">("all");
  const [search, setSearch] = useState("");
  const [openParents, setOpenParents] = useState<Set<string>>(new Set());
  const [items, setItems] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [catDraft, setCatDraft] = useState<CatDraft | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { void load(); }, []);

  async function load() {
    const [{ data: t, error: te }, { data: c, error: ce }] = await Promise.all([
      supabase.from("treatments").select("id, name, service_code, posting_code, description, category_id, duration_minutes, setup_minutes, cleanup_minutes, min_notice_hrs, max_participants, price, image_url, active, is_special, special_price, group_bookable").order("created_at", { ascending: false }),
      supabase.from("service_categories").select("id, name, sort_order, parent_id, code").order("sort_order").order("name"),
    ]);
    if (te) toast.error(te.message); else setItems((t ?? []) as Service[]);
    if (ce) toast.error(ce.message); else setCategories((c ?? []) as Category[]);
  }

  async function saveCategory() {
    if (!catDraft) return;
    const name = catDraft.name.trim();
    if (!name) return toast.error("Enter a category name");
    const payload = {
      name,
      code: catDraft.code.trim() || null,
      parent_id: catDraft.parent_id,
    };
    const op = catDraft.id
      ? supabase.from("service_categories").update(payload).eq("id", catDraft.id)
      : supabase.from("service_categories").insert({ ...payload, sort_order: categories.length }).select("id").single();
    const { data, error } = await op as any;
    if (error) return toast.error(error.message);
    toast.success(catDraft.id ? "Category updated" : "Category added");
    if (!catDraft.id && data?.id && draft) setDraft({ ...draft, category_id: data.id });
    setCatDraft(null);
    void load();
  }

  function openNewCategory(parentId: string | null = null) {
    setCatDraft({ name: "", code: "", parent_id: parentId });
  }

  function openEditCategory(cat: Category) {
    setCatDraft({ id: cat.id, name: cat.name, code: cat.code ?? "", parent_id: cat.parent_id });
  }

  async function deleteCategory(cat: Category) {
    if (!confirm(`Delete category "${cat.name}"? Services in it will become Uncategorised.`)) return;
    const { error } = await supabase.from("service_categories").delete().eq("id", cat.id);
    if (error) return toast.error(error.message);
    toast.success("Category deleted");
    void load();
  }

  async function save() {
    if (!draft) return;
    setBusy(true);
    const payload = {
      name: draft.name,
      service_code: draft.service_code || null,
      posting_code: draft.posting_code || null,
      category_id: draft.category_id,
      duration_minutes: draft.duration_minutes,
      setup_minutes: draft.setup_minutes,
      cleanup_minutes: draft.cleanup_minutes,
      min_notice_hrs: draft.min_notice_hrs,
      max_participants: draft.max_participants,
      price: draft.price,
      description: draft.description || null,
      image_url: draft.image_url,
      active: draft.active,
      is_special: draft.is_special,
      special_price: draft.is_special ? draft.special_price : null,
      group_bookable: draft.group_bookable,
    };
    const op = draft.id
      ? supabase.from("treatments").update(payload).eq("id", draft.id)
      : supabase.from("treatments").insert(payload);
    const { error } = await op;
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(draft.id ? "Service updated" : "Service added");
    setDraft(null);
    void load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this service?")) return;
    const { error } = await supabase.from("treatments").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    void load();
  }

  const grouped = useMemo(() => {
    const m = new Map<string | null, Service[]>();
    for (const it of items) {
      const k = it.category_id;
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(it);
    }
    return m;
  }, [items]);

  const specials = useMemo(() => items.filter((i) => i.is_special), [items]);
  const SPECIALS_ID = "__specials__";

  const parents = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);
  const subsByParent = useMemo(() => {
    const m = new Map<string, Category[]>();
    for (const c of categories) {
      if (c.parent_id) {
        if (!m.has(c.parent_id)) m.set(c.parent_id, []);
        m.get(c.parent_id)!.push(c);
      }
    }
    return m;
  }, [categories]);

  return (
    <div className="p-6 lg:p-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-luxe text-muted-foreground">All services</p>
          <h1 className="mt-2 font-display text-4xl">Service menu</h1>
        </div>
        <button
          onClick={() => setDraft({ ...emptyDraft, category_id: categories[0]?.id ?? null })}
          className="rounded-full bg-foreground px-5 py-2 text-[10px] tracking-luxe text-background"
        >
          + New service
        </button>
      </div>

      <section className="mt-8 rounded border border-border bg-background p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-luxe text-muted-foreground">Step 1 — Categories</p>
            <h2 className="mt-1 font-display text-2xl">Manage categories</h2>
            <p className="mt-1 text-xs text-muted-foreground">These become the sections guests see in the app.</p>
          </div>
          <button
            type="button"
            onClick={() => openNewCategory(null)}
            className="rounded-full bg-foreground px-4 py-2 text-[10px] tracking-luxe text-background hover:opacity-90"
          >
            + Add category
          </button>
        </div>
        {parents.length > 0 || specials.length > 0 ? (
          <div className="mt-5 space-y-3">
            {specials.length > 0 && (
              <div className="rounded border border-accent/40 bg-accent/5">
                <div className="flex w-full items-center justify-between gap-4 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-base">Specials</span>
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] text-accent-foreground">AUTO</span>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">{specials.length}</span>
                  </div>
                  <span className="text-[10px] tracking-luxe text-muted-foreground">Any service marked Special</span>
                </div>
              </div>
            )}
            {parents.map((p) => {
              const subs = subsByParent.get(p.id) ?? [];
              const parentServices = (grouped.get(p.id) ?? []).length;
              const subServices = subs.reduce((sum, s) => sum + (grouped.get(s.id) ?? []).length, 0);
              const totalServices = parentServices + subServices;
              const isOpen = openParents.has(p.id);
              return (
                <Collapsible
                  key={p.id}
                  open={isOpen}
                  onOpenChange={(open) => {
                    setOpenParents((prev) => {
                      const next = new Set(prev);
                      if (open) next.add(p.id); else next.delete(p.id);
                      return next;
                    });
                  }}
                >
                  <div className="rounded border border-border">
                    <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-secondary/30">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-base">{p.name}</span>
                        {p.code && <span className="font-mono text-[10px] text-muted-foreground">[{p.code}]</span>}
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">{totalServices}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={(e) => { e.stopPropagation(); openNewCategory(p.id); }}
                          className="rounded-full border border-border px-3 py-1 text-[10px] tracking-luxe hover:bg-background">
                          + Add subcategory
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); openEditCategory(p); }} className="text-[10px] tracking-luxe text-muted-foreground hover:text-foreground">edit</button>
                        <button onClick={(e) => { e.stopPropagation(); deleteCategory(p); }} className="text-[10px] tracking-luxe text-destructive">×</button>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      {subs.length > 0 ? (
                        <div className="border-t border-border px-4 py-3">
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {subs.map((s) => {
                              const count = (grouped.get(s.id) ?? []).length;
                              return (
                                <div key={s.id} className="flex items-center justify-between rounded border border-border px-3 py-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm">{s.name}</span>
                                    {s.code && <span className="font-mono text-[10px] text-muted-foreground">[{s.code}]</span>}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">{count}</span>
                                    <button onClick={() => openEditCategory(s)} className="text-[10px] tracking-luxe text-muted-foreground hover:text-foreground">edit</button>
                                    <button onClick={() => deleteCategory(s)} className="text-[10px] tracking-luxe text-destructive">×</button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="border-t border-border px-4 py-3 text-[11px] text-muted-foreground">No subcategories yet — add one above. Services are assigned to subcategories.</div>
                      )}
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              );
            })}
          </div>
        ) : (
          <p className="mt-5 text-xs text-muted-foreground">No categories yet — add your first one above.</p>
        )}
      </section>

      <section className="mt-8 rounded border border-border bg-background p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-luxe text-muted-foreground">Step 2 — Browse services</p>
            <h2 className="mt-1 font-display text-2xl">Services</h2>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-xs">
              <span className="tracking-luxe text-muted-foreground">Main category</span>
              <select
                className="min-w-[200px] rounded border border-border bg-background px-3 py-2 text-sm"
                value={selectedParent}
                onChange={(e) => { setSelectedParent(e.target.value as any); setSelectedSub("all"); }}
              >
                <option value="all">All categories</option>
                {specials.length > 0 && <option value={SPECIALS_ID}>Specials ({specials.length})</option>}
                {parents.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                {(grouped.get(null)?.length ?? 0) > 0 && <option value="uncat">Uncategorised</option>}
              </select>
            </label>
            {selectedParent !== "all" && selectedParent !== "uncat" && selectedParent !== SPECIALS_ID && (subsByParent.get(selectedParent as string)?.length ?? 0) > 0 && (
              <label className="grid gap-1 text-xs">
                <span className="tracking-luxe text-muted-foreground">Sub-category</span>
                <select className="min-w-[200px] rounded border border-border bg-background px-3 py-2 text-sm"
                  value={selectedSub} onChange={(e) => setSelectedSub(e.target.value)}>
                  <option value="all">All sub-categories</option>
                  {(subsByParent.get(selectedParent as string) ?? []).map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({(grouped.get(s.id) ?? []).length})</option>
                  ))}
                </select>
              </label>
            )}
            <label className="grid gap-1 text-xs">
              <span className="tracking-luxe text-muted-foreground">Search</span>
              <input className="min-w-[200px] rounded border border-border bg-background px-3 py-2 text-sm"
                placeholder="Name or code…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
          </div>
        </div>

        <div className="mt-6">
          {(() => {
            const q = search.trim().toLowerCase();
            const matches = (s: Service) =>
              !q || s.name.toLowerCase().includes(q) || (s.service_code ?? "").toLowerCase().includes(q);

            const sections: { key: string; title: string; subtitle?: string; list: Service[] }[] = [];

            if (selectedParent === "all") {
              const sp = specials.filter(matches);
              if (sp.length) sections.push({ key: "specials", title: "Specials", subtitle: `${sp.length} services`, list: sp });
              for (const p of parents) {
                const subs = subsByParent.get(p.id) ?? [];
                const all = [
                  ...(grouped.get(p.id) ?? []),
                  ...subs.flatMap((s) => grouped.get(s.id) ?? []),
                ].filter(matches);
                if (all.length) sections.push({ key: p.id, title: p.name, subtitle: `${all.length} services`, list: all });
              }
              const uncat = (grouped.get(null) ?? []).filter(matches);
              if (uncat.length) sections.push({ key: "uncat", title: "Uncategorised", subtitle: `${uncat.length} services`, list: uncat });
            } else if (selectedParent === SPECIALS_ID) {
              const sp = specials.filter(matches);
              sections.push({ key: "specials", title: "Specials", subtitle: `${sp.length} services`, list: sp });
            } else if (selectedParent === "uncat") {
              const uncat = (grouped.get(null) ?? []).filter(matches);
              sections.push({ key: "uncat", title: "Uncategorised", subtitle: `${uncat.length} services`, list: uncat });
            } else {
              const parent = parents.find((p) => p.id === selectedParent);
              const subs = subsByParent.get(selectedParent as string) ?? [];
              if (selectedSub === "all") {
                const direct = (grouped.get(selectedParent as string) ?? []).filter(matches);
                if (direct.length) sections.push({ key: `${selectedParent}-direct`, title: `${parent?.name} — direct`, subtitle: `${direct.length} services`, list: direct });
                for (const s of subs) {
                  const list = (grouped.get(s.id) ?? []).filter(matches);
                  if (list.length) sections.push({ key: s.id, title: s.name, subtitle: `${list.length} services`, list });
                }
              } else {
                const sub = subs.find((s) => s.id === selectedSub);
                const list = (grouped.get(selectedSub) ?? []).filter(matches);
                sections.push({ key: selectedSub, title: sub?.name ?? "", subtitle: `${list.length} services`, list });
              }
            }

            if (sections.length === 0) {
              return <p className="rounded border border-dashed border-border p-8 text-center text-xs text-muted-foreground">No services found.</p>;
            }

            return (
              <div className="space-y-10">
                {sections.map((sec) => (
                  <div key={sec.key}>
                    <div className="flex items-end justify-between">
                      <div>
                        {sec.subtitle && <p className="text-[10px] tracking-luxe text-muted-foreground">{sec.subtitle}</p>}
                        <h3 className="mt-1 font-display text-xl">{sec.title}</h3>
                      </div>
                      {selectedParent !== "all" && selectedSub !== "all" && (
                        <button
                          onClick={() => setDraft({ ...emptyDraft, category_id: selectedSub })}
                          className="rounded-full border border-border px-4 py-1 text-[10px] tracking-luxe"
                        >
                          + Add service
                        </button>
                      )}
                    </div>
                    <ServiceGrid list={sec.list} onEdit={setDraft} onDelete={remove} />
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </section>

      {items.length === 0 && categories.length === 0 && (
        <div className="mt-10 rounded border border-dashed border-border bg-background p-12 text-center text-sm text-muted-foreground">
          Start by adding a main category, then a subcategory, then services.
        </div>
      )}

      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded border border-border bg-background p-8">
            <div className="flex items-center justify-between">
              <p className="font-display text-2xl">{draft.id ? "Edit service" : "New service"}</p>
              <button onClick={() => setDraft(null)} className="text-[10px] tracking-luxe text-muted-foreground">Close</button>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[2fr_1fr]">
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Name</span>
                  <input className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                </label>
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Service Code</span>
                  <input className="rounded border border-border bg-background px-3 py-2 text-sm font-mono"
                    placeholder="PMS code" value={draft.service_code}
                    onChange={(e) => setDraft({ ...draft, service_code: e.target.value })} />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Posting Code</span>
                  <input className="rounded border border-border bg-background px-3 py-2 text-sm font-mono uppercase"
                    placeholder="e.g. OASI" value={draft.posting_code}
                    onChange={(e) => setDraft({ ...draft, posting_code: e.target.value })} />
                </label>
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Special</span>
                  <select className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.is_special ? "Y" : "N"}
                    onChange={(e) => setDraft({ ...draft, is_special: e.target.value === "Y", special_price: e.target.value === "Y" ? (draft.special_price ?? 0) : null })}>
                    <option value="N">N</option><option value="Y">Y</option>
                  </select>
                </label>
                {draft.is_special && (
                  <label className="grid gap-1 text-xs">
                    <span className="tracking-luxe text-muted-foreground">Special Price</span>
                    <input type="number" step="0.01" className="rounded border border-border bg-background px-3 py-2 text-sm"
                      value={draft.special_price ?? 0} onChange={(e) => setDraft({ ...draft, special_price: Number(e.target.value) })} />
                  </label>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <label className="grid gap-1 text-xs">
                  <span className="flex items-center justify-between tracking-luxe text-muted-foreground">
                    <span>Category</span>
                    <button type="button" onClick={() => openNewCategory(null)} className="text-[10px] tracking-luxe text-accent">+ New</button>
                  </span>
                  <select className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.category_id ?? ""} onChange={(e) => setDraft({ ...draft, category_id: e.target.value || null })}>
                    <option value="">— Uncategorised —</option>
                    {parents.map((p) => {
                      const subs = subsByParent.get(p.id) ?? [];
                      if (subs.length === 0) return <option key={p.id} value={p.id}>{p.name}</option>;
                      return (
                        <optgroup key={p.id} label={p.name}>
                          {subs.map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
                        </optgroup>
                      );
                    })}
                  </select>
                </label>
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Duration (min)</span>
                  <input type="number" className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.duration_minutes} onChange={(e) => setDraft({ ...draft, duration_minutes: Number(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Price ($)</span>
                  <input type="number" className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Setup (min)</span>
                  <input type="number" className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.setup_minutes} onChange={(e) => setDraft({ ...draft, setup_minutes: Number(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Cleanup (min)</span>
                  <input type="number" className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.cleanup_minutes} onChange={(e) => setDraft({ ...draft, cleanup_minutes: Number(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Min notice (hrs)</span>
                  <input type="number" className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.min_notice_hrs} onChange={(e) => setDraft({ ...draft, min_notice_hrs: Number(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-xs">
                  <span className="tracking-luxe text-muted-foreground">Max participants</span>
                  <input type="number" className="rounded border border-border bg-background px-3 py-2 text-sm"
                    value={draft.max_participants} onChange={(e) => setDraft({ ...draft, max_participants: Number(e.target.value) })} />
                </label>
              </div>

              <label className="grid gap-1 text-xs">
                <span className="tracking-luxe text-muted-foreground">Description</span>
                <textarea rows={5} className="rounded border border-border bg-background px-3 py-2 text-sm"
                  value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Describe how this service makes guests feel…" />
              </label>

              <label className="grid gap-1 text-xs">
                <span className="tracking-luxe text-muted-foreground">Image URL</span>
                {draft.image_url && <img src={draft.image_url} alt="" className="mb-2 h-40 w-full rounded object-cover" />}
                <input className="rounded border border-border bg-background px-3 py-2 text-sm"
                  value={draft.image_url ?? ""} onChange={(e) => setDraft({ ...draft, image_url: e.target.value || null })}
                  placeholder="https://…" />
              </label>

              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
                <span className="tracking-luxe text-muted-foreground">Visible to guests</span>
              </label>

              <label className="flex items-start gap-2 text-xs">
                <input type="checkbox" className="mt-0.5" checked={draft.group_bookable}
                  onChange={(e) => setDraft({ ...draft, group_bookable: e.target.checked })} />
                <span className="grid gap-0.5">
                  <span className="tracking-luxe text-muted-foreground">Can be booked as a group / daily series</span>
                  <span className="text-[10px] text-muted-foreground/70">Guests can opt to book this service at the same time every day of their stay.</span>
                </span>
              </label>

              {draft.id ? (
                <AvailabilityEditor serviceId={draft.id} durationMinutes={draft.duration_minutes} />
              ) : (
                <div className="rounded border border-dashed border-border bg-secondary/30 p-4 text-[11px] text-muted-foreground">
                  Save this service first, then re-open it to set availability (days and time ranges).
                </div>
              )}
            </div>

            <div className="mt-8 flex justify-end gap-2">
              <button onClick={() => setDraft(null)} className="rounded-full border border-border px-5 py-2 text-[10px] tracking-luxe">Cancel</button>
              <button onClick={save} disabled={busy || !draft.name}
                className="rounded-full bg-foreground px-5 py-2 text-[10px] tracking-luxe text-background disabled:opacity-50">
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {catDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4">
          <div className="w-full max-w-md rounded border border-border bg-background p-6">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl">
                {catDraft.id ? "Edit category" : catDraft.parent_id ? "New subcategory" : "New category"}
              </p>
              <button onClick={() => setCatDraft(null)} className="text-[10px] tracking-luxe text-muted-foreground">Close</button>
            </div>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-1 text-xs">
                <span className="tracking-luxe text-muted-foreground">Name</span>
                <input autoFocus className="rounded border border-border bg-background px-3 py-2 text-sm"
                  value={catDraft.name} onChange={(e) => setCatDraft({ ...catDraft, name: e.target.value })}
                  placeholder="e.g. Personalised Services" />
              </label>
              <label className="grid gap-1 text-xs">
                <span className="tracking-luxe text-muted-foreground">Category code (tag)</span>
                <input className="rounded border border-border bg-background px-3 py-2 text-sm font-mono"
                  value={catDraft.code} onChange={(e) => setCatDraft({ ...catDraft, code: e.target.value })}
                  placeholder="e.g. DIVE, GYM, water" />
              </label>
              <label className="grid gap-1 text-xs">
                <span className="tracking-luxe text-muted-foreground">Parent category</span>
                <select className="rounded border border-border bg-background px-3 py-2 text-sm"
                  value={catDraft.parent_id ?? ""}
                  onChange={(e) => setCatDraft({ ...catDraft, parent_id: e.target.value || null })}>
                  <option value="">— Top-level (main category) —</option>
                  {parents.filter((p) => p.id !== catDraft.id).map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                </select>
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setCatDraft(null)} className="rounded-full border border-border px-5 py-2 text-[10px] tracking-luxe">Cancel</button>
              <button onClick={saveCategory} disabled={!catDraft.name.trim()}
                className="rounded-full bg-foreground px-5 py-2 text-[10px] tracking-luxe text-background disabled:opacity-50">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ServiceGrid({ list, onEdit, onDelete }: { list: Service[]; onEdit: (d: Draft) => void; onDelete: (id: string) => void }) {
  if (!list.length) return <p className="mt-4 text-xs text-muted-foreground">No services in this category yet.</p>;
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((t) => (
        <div key={t.id} className="overflow-hidden rounded border border-border bg-background">
          {t.image_url ? (
            <img src={t.image_url} alt={t.name} className="h-44 w-full object-cover" />
          ) : (
            <div className="flex h-44 w-full items-center justify-center bg-secondary/40 text-[10px] tracking-luxe text-muted-foreground">No image</div>
          )}
          <div className="p-5">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl">{t.name}</p>
              <span className="text-[10px] tracking-luxe text-muted-foreground">{t.duration_minutes} min</span>
            </div>
            {(t.service_code || t.posting_code) && (
              <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                {t.service_code}
                {t.posting_code && <span className="ml-2 rounded bg-secondary px-1.5 py-0.5">{t.posting_code}</span>}
              </p>
            )}
            <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{t.description}</p>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                {t.is_special && t.special_price != null ? (
                  <>
                    <span className="font-display text-lg text-accent">${Number(t.special_price).toFixed(0)}</span>
                    <span className="text-xs text-muted-foreground line-through">${Number(t.price).toFixed(0)}</span>
                    <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[10px] tracking-luxe text-accent">SPECIAL</span>
                  </>
                ) : (
                  <span className="font-display text-lg">${Number(t.price).toFixed(0)}</span>
                )}
              </div>
              <div className="flex gap-2 text-[10px] tracking-luxe">
                <button
                  onClick={() => onEdit({
                    id: t.id, name: t.name, service_code: t.service_code ?? "", posting_code: t.posting_code ?? "",
                    category_id: t.category_id, duration_minutes: t.duration_minutes,
                    setup_minutes: t.setup_minutes ?? 0, cleanup_minutes: t.cleanup_minutes ?? 0,
                    min_notice_hrs: t.min_notice_hrs ?? 24, max_participants: t.max_participants ?? 1,
                    price: Number(t.price), description: t.description ?? "", image_url: t.image_url,
                    active: t.active, is_special: t.is_special ?? false,
                    special_price: t.special_price != null ? Number(t.special_price) : null,
                    group_bookable: t.group_bookable ?? false,
                  })}
                  className="rounded-full border border-border px-3 py-1"
                >Edit</button>
                <button onClick={() => onDelete(t.id)} className="rounded-full border border-border px-3 py-1 text-destructive">Delete</button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type AvailRow = {
  id: string;
  service_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
};

function AvailabilityEditor({ serviceId, durationMinutes }: { serviceId: string; durationMinutes: number }) {
  const [rows, setRows] = useState<AvailRow[]>([]);
  const [days, setDays] = useState<Set<number>>(new Set());
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:00");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("service_availability")
      .select("id, service_id, weekday, start_time, end_time, slot_minutes")
      .eq("service_id", serviceId)
      .order("weekday", { ascending: true })
      .order("start_time", { ascending: true });
    if (error) return toast.error(error.message);
    setRows((data ?? []) as AvailRow[]);
  }

  useEffect(() => { void load(); }, [serviceId]);

  function toggleDay(d: number) {
    setDays((prev) => {
      const next = new Set(prev);
      if (next.has(d)) next.delete(d); else next.add(d);
      return next;
    });
  }

  async function addRows() {
    if (!start || !end || end <= start) return toast.error("End time must be after start time");
    if (days.size === 0) return toast.error("Pick at least one day");
    setBusy(true);
    const payload = Array.from(days).map((d) => ({
      service_id: serviceId,
      weekday: d,
      start_time: start,
      end_time: end,
      slot_minutes: Math.max(5, durationMinutes || 60),
    }));
    const { error } = await supabase.from("service_availability").insert(payload);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Availability added");
    setDays(new Set());
    void load();
  }

  async function removeRow(id: string) {
    const { error } = await supabase.from("service_availability").delete().eq("id", id);
    if (error) return toast.error(error.message);
    void load();
  }

  return (
    <div className="rounded border border-border bg-secondary/20 p-4">
      <p className="font-display text-base">Availability</p>
      <p className="mt-1 text-[11px] text-muted-foreground">When can guests book this service?</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {DAY_NAMES.map((n, i) => (
          <label key={i} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${days.has(i) ? "border-foreground bg-foreground text-background" : "border-border"}`}>
            <input type="checkbox" className="hidden" checked={days.has(i)} onChange={() => toggleDay(i)} />
            {n}
          </label>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="grid gap-1 text-xs">
          <span className="tracking-luxe text-muted-foreground">Start</span>
          <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className="rounded border border-border bg-background px-3 py-2 text-sm" />
        </label>
        <label className="grid gap-1 text-xs">
          <span className="tracking-luxe text-muted-foreground">End</span>
          <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="rounded border border-border bg-background px-3 py-2 text-sm" />
        </label>
      </div>

      <div className="mt-3 flex justify-end">
        <button type="button" onClick={addRows} disabled={busy}
          className="rounded-full bg-foreground px-4 py-2 text-[10px] tracking-luxe text-background disabled:opacity-50">
          {busy ? "Adding…" : "+ Add availability"}
        </button>
      </div>

      {rows.length > 0 && (
        <div className="mt-4 space-y-1">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded border border-border bg-background px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-secondary px-2 py-0.5 font-mono">{DAY_NAMES[r.weekday]}</span>
                <span>{r.start_time.slice(0, 5)} – {r.end_time.slice(0, 5)}</span>
                <span className="text-muted-foreground">· {r.slot_minutes}m slots</span>
              </div>
              <button onClick={() => removeRow(r.id)} className="text-destructive">×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
