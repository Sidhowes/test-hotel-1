import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { ChevronDown, Plus, Trash2, DoorOpen, ArrowUp, ArrowDown } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/rooms")({
  component: RoomsAdmin,
  head: () => ({ meta: [{ title: "Rooms — Operator Console" }] }),
});

type Room = { id: string; name: string; description: string | null; capacity: number; active: boolean };
type Treatment = { id: string; name: string; duration_minutes: number; category_id: string | null };
type Provider = { id: string; full_name: string; title: string | null; active: boolean };
type RoomProviderPriority = { id: string; room_id: string; provider_id: string; position: number };
type Category = { id: string; name: string; parent_id: string | null; sort_order: number };
type RoomAvail = {
  id: string;
  room_id: string;
  day_of_week: number | null;
  specific_date: string | null;
  start_time: string | null;
  end_time: string | null;
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function RoomsAdmin() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [serviceRooms, setServiceRooms] = useState<{ service_id: string; room_id: string }[]>([]);
  const [roomCats, setRoomCats] = useState<{ room_id: string; category_id: string }[]>([]);
  const [availability, setAvailability] = useState<RoomAvail[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [priorities, setPriorities] = useState<RoomProviderPriority[]>([]);
  const [providerServices, setProviderServices] = useState<{ provider_id: string; service_id: string }[]>([]);
  const [search, setSearch] = useState("");

  const refresh = async () => {
    const [r, t, c, sr, rc, av, p, rpp, ps] = await Promise.all([
      supabase.from("rooms").select("id,name,description,capacity,active").order("name"),
      supabase.from("treatments").select("id,name,duration_minutes,category_id").eq("active", true).order("name"),
      supabase.from("service_categories").select("id,name,parent_id,sort_order").order("sort_order"),
      supabase.from("service_rooms").select("service_id,room_id"),
      supabase.from("room_service_categories").select("room_id,category_id"),
      supabase.from("room_availability").select("id,room_id,day_of_week,specific_date,start_time,end_time"),
      supabase.from("providers").select("id,full_name,title,active").eq("active", true).order("full_name"),
      supabase.from("room_provider_priority").select("id,room_id,provider_id,position").order("position"),
      supabase.from("provider_services").select("provider_id,service_id").eq("allowed", true),
    ]);
    setRooms((r.data ?? []) as Room[]);
    setTreatments((t.data ?? []) as Treatment[]);
    setCategories((c.data ?? []) as Category[]);
    setServiceRooms((sr.data ?? []) as { service_id: string; room_id: string }[]);
    setRoomCats((rc.data ?? []) as { room_id: string; category_id: string }[]);
    setAvailability((av.data ?? []) as RoomAvail[]);
    setProviders((p.data ?? []) as Provider[]);
    setPriorities((rpp.data ?? []) as RoomProviderPriority[]);
    setProviderServices((ps.data ?? []) as { provider_id: string; service_id: string }[]);
  };

  useEffect(() => { void refresh(); }, []);

  const createRoom = async () => {
    const name = window.prompt("Room name?");
    if (!name) return;
    const { error } = await supabase.from("rooms").insert({ name });
    if (error) return toast.error(error.message);
    toast.success("Room created");
    void refresh();
  };

  return (
    <main className="p-6 lg:p-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-luxe text-muted-foreground">Spaces & Availability</p>
          <h1 className="mt-2 font-display text-4xl">Rooms</h1>
          <p className="mt-2 max-w-2xl text-xs text-muted-foreground">
            A service is only bookable when both a qualified provider <em>and</em> an allowed room are free.
          </p>
        </div>
        <button onClick={createRoom} className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2 text-[10px] tracking-luxe text-background">
          <Plus className="h-3 w-3" /> New room
        </button>
      </div>

      <div className="mt-6">
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search rooms…"
          className="w-full max-w-sm rounded border border-border bg-background px-3 py-2 text-sm" />
      </div>

      <div className="mt-4 space-y-3">
        {rooms.length === 0 && (
          <div className="rounded border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            <DoorOpen className="mx-auto mb-3 h-6 w-6" />
            No rooms yet. Create one to start mapping services and hours.
          </div>
        )}
        {(() => {
          const q = search.trim().toLowerCase();
          const filtered = q
            ? rooms.filter((rm) => rm.name.toLowerCase().includes(q) || (rm.description ?? "").toLowerCase().includes(q))
            : rooms;
          if (rooms.length > 0 && filtered.length === 0) {
            return <p className="text-xs text-muted-foreground">No rooms match "{search}".</p>;
          }
          return filtered.map((rm) => (
            <RoomRow
              key={rm.id}
              room={rm}
              treatments={treatments}
              categories={categories}
              allowedTreatmentIds={serviceRooms.filter((s) => s.room_id === rm.id).map((s) => s.service_id)}
              roomCategoryIds={roomCats.filter((rc) => rc.room_id === rm.id).map((rc) => rc.category_id)}
              availability={availability.filter((a) => a.room_id === rm.id)}
              providers={providers}
              providerServices={providerServices}
              priorities={priorities.filter((pp) => pp.room_id === rm.id).sort((a, b) => a.position - b.position)}
              onChanged={refresh}
            />
          ));
        })()}
      </div>
    </main>
  );
}

function RoomRow({
  room, treatments, categories, allowedTreatmentIds, roomCategoryIds, availability, providers, providerServices, priorities, onChanged,
}: {
  room: Room;
  treatments: Treatment[];
  categories: Category[];
  allowedTreatmentIds: string[];
  roomCategoryIds: string[];
  availability: RoomAvail[];
  providers: Provider[];
  providerServices: { provider_id: string; service_id: string }[];
  priorities: RoomProviderPriority[];
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(room.name);
  const [description, setDescription] = useState(room.description ?? "");
  const [capacity, setCapacity] = useState(room.capacity);
  const [active, setActive] = useState(room.active);

  useEffect(() => {
    setName(room.name);
    setDescription(room.description ?? "");
    setCapacity(room.capacity);
    setActive(room.active);
  }, [room.id, room.name, room.description, room.capacity, room.active]);

  const allowedSet = new Set(allowedTreatmentIds);

  const save = async () => {
    const { error } = await supabase.from("rooms").update({
      name, description: description || null, capacity, active,
    }).eq("id", room.id);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    onChanged();
  };

  const remove = async () => {
    if (!confirm(`Delete room "${room.name}"?`)) return;
    const { error } = await supabase.from("rooms").delete().eq("id", room.id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    onChanged();
  };

  const toggleService = async (serviceId: string, on: boolean) => {
    if (on) {
      const { error } = await supabase.from("service_rooms").insert({ room_id: room.id, service_id: serviceId });
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("service_rooms").delete().eq("room_id", room.id).eq("service_id", serviceId);
      if (error) return toast.error(error.message);
    }
    onChanged();
  };

  const toggleCategory = async (categoryId: string, on: boolean) => {
    if (on) {
      const { error } = await supabase.from("room_service_categories").insert({ room_id: room.id, category_id: categoryId });
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("room_service_categories").delete().eq("room_id", room.id).eq("category_id", categoryId);
      if (error) return toast.error(error.message);
    }
    onChanged();
  };

  const explicitRoomCatSet = new Set(roomCategoryIds);
  const parents = categories.filter((c) => !c.parent_id);
  const childrenOf = (pid: string) => categories.filter((c) => c.parent_id === pid);
  const treatmentById = new Map(treatments.map((t) => [t.id, t]));
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const derivedCatSet = new Set<string>();
  allowedTreatmentIds.forEach((tid) => {
    const t = treatmentById.get(tid);
    if (!t?.category_id) return;
    derivedCatSet.add(t.category_id);
    const cat = categoryById.get(t.category_id);
    if (cat?.parent_id) derivedCatSet.add(cat.parent_id);
  });
  const roomCatSet = new Set<string>([...explicitRoomCatSet, ...derivedCatSet]);
  const expandedCatIds = new Set<string>(roomCatSet);
  roomCatSet.forEach((cid) => childrenOf(cid).forEach((ch) => expandedCatIds.add(ch.id)));
  const roomTreatments = treatments.filter((t) => t.category_id && expandedCatIds.has(t.category_id));

  const addSlot = async () => {
    const { error } = await supabase.from("room_availability").insert({
      room_id: room.id, the_date: null as unknown as string, day_of_week: 1, start_time: "09:00", end_time: "17:00",
    });
    if (error) return toast.error(error.message);
    onChanged();
  };

  const updateSlot = async (id: string, patch: Partial<RoomAvail>) => {
    const { error } = await supabase.from("room_availability").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    onChanged();
  };

  const deleteSlot = async (id: string) => {
    const { error } = await supabase.from("room_availability").delete().eq("id", id);
    if (error) return toast.error(error.message);
    onChanged();
  };

  const byDay = (d: number) => availability.filter((a) => a.day_of_week === d);

  const priorityProviderIds = new Set(priorities.map((p) => p.provider_id));
  const qualifiedProviderIds = new Set(
    providerServices.filter((ps) => allowedSet.has(ps.service_id)).map((ps) => ps.provider_id),
  );
  const addableProviders = providers.filter(
    (p) => !priorityProviderIds.has(p.id) && qualifiedProviderIds.has(p.id),
  );

  const addPriority = async (providerId: string) => {
    if (!providerId) return;
    const nextPos = priorities.length ? Math.max(...priorities.map((p) => p.position)) + 1 : 0;
    const { error } = await supabase.from("room_provider_priority").insert({
      room_id: room.id, provider_id: providerId, position: nextPos,
    });
    if (error) return toast.error(error.message);
    onChanged();
  };

  const removePriority = async (id: string) => {
    const { error } = await supabase.from("room_provider_priority").delete().eq("id", id);
    if (error) return toast.error(error.message);
    onChanged();
  };

  const movePriority = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= priorities.length) return;
    const a = priorities[index];
    const b = priorities[target];
    const [r1, r2] = await Promise.all([
      supabase.from("room_provider_priority").update({ position: b.position }).eq("id", a.id),
      supabase.from("room_provider_priority").update({ position: a.position }).eq("id", b.id),
    ]);
    if (r1.error || r2.error) return toast.error((r1.error ?? r2.error)!.message);
    onChanged();
  };

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded border border-border bg-background">
      <CollapsibleTrigger className="flex w-full items-center justify-between px-4 py-3 text-left">
        <div>
          <p className="text-sm font-medium">{room.name}</p>
          <p className="text-xs text-muted-foreground">
            cap {room.capacity} · {allowedSet.size} services · {availability.length} availability rule(s)
            {!room.active && " · inactive"}
          </p>
        </div>
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-border bg-secondary/20 p-4 space-y-6">
        <div className="grid gap-3 sm:grid-cols-4">
          <label className="text-sm sm:col-span-2"><span className="text-[10px] tracking-luxe text-muted-foreground">Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm" />
          </label>
          <label className="text-sm"><span className="text-[10px] tracking-luxe text-muted-foreground">Capacity</span>
            <input type="number" min={1} value={capacity} onChange={(e) => setCapacity(parseInt(e.target.value) || 1)} className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            Active
          </label>
          <label className="text-sm sm:col-span-4"><span className="text-[10px] tracking-luxe text-muted-foreground">Description</span>
            <input value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm" />
          </label>
        </div>
        <div className="flex gap-3">
          <button onClick={save} className="rounded-full bg-foreground px-5 py-2 text-[10px] tracking-luxe text-background">Save</button>
          <button onClick={remove} className="rounded-full border border-border px-5 py-2 text-[10px] tracking-luxe text-destructive">Delete</button>
        </div>

        <div>
          <p className="font-display text-base">Categories this room serves</p>
          <p className="mt-1 text-xs text-muted-foreground">Pick the categories (and sub-categories) this room supports. Only services in these categories can be assigned.</p>
          <div className="mt-3 space-y-3">
            {parents.length === 0 && <p className="text-xs text-muted-foreground">No categories yet.</p>}
            {parents.map((p) => (
              <div key={p.id} className="rounded border border-border p-3">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={roomCatSet.has(p.id)} onChange={(e) => toggleCategory(p.id, e.target.checked)} />
                  {p.name}
                </label>
                {childrenOf(p.id).length > 0 && (
                  <div className="mt-2 ml-6 flex flex-wrap gap-3">
                    {childrenOf(p.id).map((ch) => (
                      <label key={ch.id} className="flex items-center gap-2 text-xs">
                        <input type="checkbox" checked={roomCatSet.has(ch.id)} onChange={(e) => toggleCategory(ch.id, e.target.checked)} />
                        {ch.name}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="font-display text-base">Services allowed in this room</p>
          <p className="mt-1 text-xs text-muted-foreground">A service can only be booked here if it's checked. Pick categories above to expand the list.</p>
          <div className="mt-3 space-y-4">
            {roomTreatments.length === 0 && <p className="text-xs text-muted-foreground">No services available — choose a category above.</p>}
            {(() => {
              const groups: { label: string; items: Treatment[] }[] = [];
              parents.forEach((p) => {
                const childIds = childrenOf(p.id).map((c) => c.id);
                const ids = new Set<string>([p.id, ...childIds]);
                const items = roomTreatments.filter((t) => t.category_id && ids.has(t.category_id));
                if (items.length) groups.push({ label: p.name, items });
              });
              return groups.map((g) => (
                <div key={g.label}>
                  <p className="text-[10px] tracking-luxe text-muted-foreground">{g.label}</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {g.items.map((t) => (
                      <label key={t.id} className="flex items-center gap-2 rounded border border-border bg-background px-3 py-2 text-sm">
                        <input type="checkbox" checked={allowedSet.has(t.id)} onChange={(e) => toggleService(t.id, e.target.checked)} />
                        <span className="truncate">{t.name}</span>
                        <span className="ml-auto text-xs text-muted-foreground">{t.duration_minutes}m</span>
                      </label>
                    ))}
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>

        <div>
          <p className="font-display text-base">Preferred provider order</p>
          <p className="mt-1 text-xs text-muted-foreground">
            When this room is booked, providers are tried in this order. If the first is unavailable the next is tried, and so on.
            If none of the listed providers are free, any other qualified provider may still book the room.
          </p>
          <div className="mt-3 space-y-2">
            {priorities.length === 0 && (
              <p className="text-xs text-muted-foreground">No preferred order set — any qualified provider can book this room.</p>
            )}
            {priorities.map((pp, i) => {
              const prov = providers.find((p) => p.id === pp.provider_id);
              return (
                <div key={pp.id} className="flex items-center gap-2 rounded border border-border bg-background px-3 py-2 text-sm">
                  <span className="w-6 text-xs text-muted-foreground">#{i + 1}</span>
                  <span className="flex-1 truncate">
                    {prov?.full_name ?? "(unknown provider)"}
                    {prov?.title && <span className="ml-2 text-xs text-muted-foreground">{prov.title}</span>}
                  </span>
                  <button onClick={() => movePriority(i, -1)} disabled={i === 0}
                    className="rounded p-1 text-muted-foreground hover:bg-secondary disabled:opacity-30">
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button onClick={() => movePriority(i, 1)} disabled={i === priorities.length - 1}
                    className="rounded p-1 text-muted-foreground hover:bg-secondary disabled:opacity-30">
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button onClick={() => removePriority(pp.id)} className="rounded p-1 text-destructive hover:bg-secondary">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
            <div className="flex items-center gap-2 pt-1">
              <select
                onChange={(e) => { const v = e.target.value; e.currentTarget.value = ""; void addPriority(v); }}
                defaultValue=""
                className="flex-1 rounded border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="" disabled>
                  {addableProviders.length ? "Add provider…" : "No more qualified providers"}
                </option>
                {addableProviders.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}{p.title ? ` — ${p.title}` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="font-display text-base">Weekly availability</p>
            <button onClick={addSlot} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[10px] tracking-luxe">
              <Plus className="h-3 w-3" /> Add slot
            </button>
          </div>
          <div className="mt-3 space-y-2">
            {DAYS.map((d, i) => {
              const slots = byDay(i);
              if (slots.length === 0) return null;
              return (
                <div key={i} className="rounded border border-border bg-background p-3">
                  <p className="text-[10px] tracking-luxe text-muted-foreground">{d}</p>
                  <div className="mt-2 space-y-2">
                    {slots.map((s) => (
                      <div key={s.id} className="flex flex-wrap items-center gap-2 text-sm">
                        <select value={s.day_of_week ?? 0} onChange={(e) => updateSlot(s.id, { day_of_week: parseInt(e.target.value) })}
                          className="rounded border border-border bg-background px-2 py-1 text-xs">
                          {DAYS.map((dd, di) => <option key={di} value={di}>{dd}</option>)}
                        </select>
                        <input type="time" value={(s.start_time ?? "09:00").slice(0, 5)} onChange={(e) => updateSlot(s.id, { start_time: e.target.value })}
                          className="rounded border border-border bg-background px-2 py-1 text-xs" />
                        <span className="text-muted-foreground">→</span>
                        <input type="time" value={(s.end_time ?? "17:00").slice(0, 5)} onChange={(e) => updateSlot(s.id, { end_time: e.target.value })}
                          className="rounded border border-border bg-background px-2 py-1 text-xs" />
                        <button onClick={() => deleteSlot(s.id)} className="ml-auto text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {availability.length === 0 && (
              <p className="text-xs text-muted-foreground">No availability yet. Add a slot to open this room for bookings.</p>
            )}
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
