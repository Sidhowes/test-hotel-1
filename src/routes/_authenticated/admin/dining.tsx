import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/admin/dining")({
  component: DiningFloor,
  head: () => ({ meta: [{ title: "Dining Floor — Admin" }] }),
});

type Restaurant = { id: string; name: string; description: string | null };

type DTable = {
  id: string;
  restaurant_id: string | null;
  table_number: number;
  label: string | null;
  seats: number;
  x: number;
  y: number;
  rotation: number;
  shape: string;
  join_group: string | null;
  join_for_date: string | null;
  join_from_time: string | null;
  join_to_time: string | null;
  reserved_for_date: string | null;
  reserved_from_time: string | null;
  reserved_to_time: string | null;
  reserved_note: string | null;
};

type DReservation = {
  id: string;
  restaurant_id: string | null;
  table_id: string | null;
  guest_name: string;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  status: string;
  booking_reference: string | null;
  notes: string | null;
};

type Availability = {
  id: string;
  restaurant_id: string;
  weekday: number | null;
  open_time: string;
  close_time: string;
};

const TABLE_UNIT = 56;
const CHAIR = 18;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dimsFor(seats: number) {
  const perSide = Math.max(1, Math.ceil(seats / 2));
  const width = Math.max(TABLE_UNIT, perSide * TABLE_UNIT);
  const height = TABLE_UNIT * 1.2;
  return { width, height, perSide };
}

function uuid() {
  return crypto.randomUUID();
}

function DiningFloor() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [tables, setTables] = useState<DTable[]>([]);
  const [reservations, setReservations] = useState<DReservation[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [addTableOpen, setAddTableOpen] = useState(false);
  const [addRestaurantOpen, setAddRestaurantOpen] = useState(false);
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const today = new Date().toISOString().slice(0, 10);

  const loadRestaurants = useCallback(async () => {
    const { data } = await supabase.from("restaurants").select("*").order("created_at");
    const rs = ((data ?? []) as any[]) as Restaurant[];
    setRestaurants(rs);
    setRestaurantId((cur) => cur ?? rs[0]?.id ?? null);
  }, []);

  const loadFloor = useCallback(async () => {
    if (!restaurantId) {
      setTables([]);
      setReservations([]);
      return;
    }
    const [{ data: t }, { data: r }] = await Promise.all([
      supabase
        .from("dining_tables")
        .select("*")
        .eq("restaurant_id", restaurantId)
        .order("table_number"),
      supabase
        .from("dining_reservations")
        .select("*")
        .eq("restaurant_id", restaurantId)
        .eq("reservation_date", today)
        .order("reservation_time"),
    ]);
    setTables(((t ?? []) as any[]) as DTable[]);
    setReservations(((r ?? []) as any[]) as DReservation[]);
  }, [restaurantId, today]);

  useEffect(() => {
    void loadRestaurants();
  }, [loadRestaurants]);
  useEffect(() => {
    void loadFloor();
  }, [loadFloor]);

  const selected =
    selectedIds.length === 1 ? tables.find((t) => t.id === selectedIds[0]) ?? null : null;
  const reservationsByTable = useMemo(() => {
    const m = new Map<string, DReservation[]>();
    for (const r of reservations) {
      if (!r.table_id) continue;
      if (!m.has(r.table_id)) m.set(r.table_id, []);
      m.get(r.table_id)!.push(r);
    }
    return m;
  }, [reservations]);
  const unassigned = reservations.filter((r) => !r.table_id);

  const joinColors = useMemo(() => {
    const map = new Map<string, string>();
    const palette = ["#f59e0b", "#ec4899", "#10b981", "#6366f1", "#ef4444", "#14b8a6"];
    let i = 0;
    for (const t of tables) {
      if (t.join_group && !map.has(t.join_group)) {
        map.set(t.join_group, palette[i % palette.length]);
        i++;
      }
    }
    return map;
  }, [tables]);

  async function createRestaurant(name: string, description: string) {
    if (!name.trim()) return;
    const { data, error } = await supabase
      .from("restaurants")
      .insert({ name, description: description || null } as any)
      .select()
      .single();
    if (!error && data) {
      setRestaurants((arr) => [...arr, data as any]);
      setRestaurantId((data as any).id);
      setAddRestaurantOpen(false);
    } else if (error) alert(error.message);
  }

  async function deleteRestaurant(id: string) {
    if (!confirm("Delete this restaurant and all its tables?")) return;
    await supabase.from("restaurants").delete().eq("id", id);
    setRestaurants((arr) => arr.filter((r) => r.id !== id));
    if (restaurantId === id)
      setRestaurantId(restaurants.find((r) => r.id !== id)?.id ?? null);
  }

  async function createTable(form: {
    table_number: number;
    seats: number;
    label: string;
    reserved_for_date: string;
    reserved_from_time: string;
    reserved_to_time: string;
    reserved_note: string;
  }) {
    if (!restaurantId) return;
    if (tables.some((t) => t.table_number === form.table_number)) {
      alert(`Table ${form.table_number} already exists in this restaurant.`);
      return;
    }
    const { data, error } = await supabase
      .from("dining_tables")
      .insert({
        restaurant_id: restaurantId,
        table_number: form.table_number,
        seats: form.seats,
        label: form.label || null,
        x: 200,
        y: 200,
        rotation: 0,
        shape: "rect",
        reserved_for_date: form.reserved_for_date || null,
        reserved_from_time: form.reserved_from_time || null,
        reserved_to_time: form.reserved_to_time || null,
        reserved_note: form.reserved_note || null,
      } as any)
      .select()
      .single();
    if (!error && data) {
      setTables((arr) => [...arr, data as any]);
      setSelectedIds([(data as any).id]);
      setAddTableOpen(false);
    } else if (error) alert(error.message);
  }

  async function updateTable(id: string, patch: Partial<DTable>) {
    setTables((arr) => arr.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    await supabase.from("dining_tables").update(patch as any).eq("id", id);
  }

  async function deleteTable(id: string) {
    if (!confirm("Delete this table?")) return;
    await supabase.from("dining_tables").delete().eq("id", id);
    setTables((arr) => arr.filter((t) => t.id !== id));
    setSelectedIds((arr) => arr.filter((x) => x !== id));
  }

  function openJoinDialog() {
    if (selectedIds.length < 2) {
      alert("Shift-click 2 or more tables to join.");
      return;
    }
    setJoinOpen(true);
  }

  async function applyJoin(form: { date: string; from: string; to: string }) {
    const group = uuid();
    const picked = selectedIds
      .map((id) => tables.find((t) => t.id === id))
      .filter((t): t is DTable => !!t)
      .sort((a, b) => a.x - b.x);
    if (picked.length < 2) return;
    const baseY = picked[0].y;
    let cursorX = picked[0].x;
    const updates = picked.map((t) => {
      const d = dimsFor(t.seats);
      const newX = cursorX;
      cursorX = newX + d.width;
      return {
        id: t.id,
        x: newX,
        y: baseY,
        rotation: 0,
        join_group: group,
        join_for_date: form.date || null,
        join_from_time: form.from || null,
        join_to_time: form.to || null,
      };
    });
    setTables((arr) =>
      arr.map((t) => {
        const u = updates.find((x) => x.id === t.id);
        return u ? { ...t, ...u } : t;
      }),
    );
    await Promise.all(
      updates.map((u) => {
        const { id, ...patch } = u;
        return supabase.from("dining_tables").update(patch as any).eq("id", id);
      }),
    );
    setJoinOpen(false);
  }

  async function unjoinSelected() {
    if (!selectedIds.length) return;
    const patch = {
      join_group: null,
      join_for_date: null,
      join_from_time: null,
      join_to_time: null,
    };
    await supabase.from("dining_tables").update(patch as any).in("id", selectedIds);
    setTables((arr) =>
      arr.map((t) => (selectedIds.includes(t.id) ? { ...t, ...patch } : t)),
    );
  }

  async function assignReservation(reservationId: string, tableId: string | null) {
    await supabase
      .from("dining_reservations")
      .update({ table_id: tableId } as any)
      .eq("id", reservationId);
    setReservations((arr) =>
      arr.map((r) => (r.id === reservationId ? { ...r, table_id: tableId } : r)),
    );
  }

  // Drag table(s)
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origs: Record<string, { x: number; y: number }>;
  } | null>(null);
  function onTableMouseDown(e: React.MouseEvent, t: DTable) {
    e.stopPropagation();
    const additive = e.shiftKey;
    setSelectedIds((arr) => {
      if (additive)
        return arr.includes(t.id) ? arr.filter((x) => x !== t.id) : [...arr, t.id];
      return arr.includes(t.id) ? arr : [t.id];
    });
    const ids = additive
      ? selectedIds.includes(t.id)
        ? selectedIds
        : [...selectedIds, t.id]
      : selectedIds.includes(t.id)
        ? selectedIds
        : [t.id];
    const origs: Record<string, { x: number; y: number }> = {};
    for (const id of ids) {
      const tt = tables.find((x) => x.id === id);
      if (tt) origs[id] = { x: tt.x, y: tt.y };
    }
    dragRef.current = { startX: e.clientX, startY: e.clientY, origs };
    window.addEventListener("mousemove", onTableMouseMove);
    window.addEventListener("mouseup", onTableMouseUp);
  }
  function onTableMouseMove(e: MouseEvent) {
    const d = dragRef.current;
    if (!d) return;
    const dx = (e.clientX - d.startX) / zoom;
    const dy = (e.clientY - d.startY) / zoom;
    setTables((arr) =>
      arr.map((t) =>
        d.origs[t.id] ? { ...t, x: d.origs[t.id].x + dx, y: d.origs[t.id].y + dy } : t,
      ),
    );
  }
  function onTableMouseUp() {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    window.removeEventListener("mousemove", onTableMouseMove);
    window.removeEventListener("mouseup", onTableMouseUp);
    setTables((arr) => {
      const moved = Object.keys(d.origs)
        .map((id) => arr.find((x) => x.id === id))
        .filter((t): t is DTable => !!t)
        .filter((t) => t.x !== d.origs[t.id].x || t.y !== d.origs[t.id].y);
      if (moved.length) {
        Promise.all(
          moved.map((t) =>
            supabase.from("dining_tables").update({ x: t.x, y: t.y } as any).eq("id", t.id),
          ),
        );
      }
      return arr;
    });
  }

  // Pan
  const panRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  function onCanvasMouseDown(e: React.MouseEvent) {
    if (
      (e.target as HTMLElement).dataset.role === "drop-target" ||
      e.target === canvasRef.current
    ) {
      setSelectedIds([]);
      panRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origX: pan.x,
        origY: pan.y,
      };
      window.addEventListener("mousemove", onPanMove);
      window.addEventListener("mouseup", onPanUp);
    }
  }
  function onPanMove(e: MouseEvent) {
    const p = panRef.current;
    if (!p) return;
    setPan({ x: p.origX + (e.clientX - p.startX), y: p.origY + (e.clientY - p.startY) });
  }
  function onPanUp() {
    panRef.current = null;
    window.removeEventListener("mousemove", onPanMove);
    window.removeEventListener("mouseup", onPanUp);
  }
  function onWheel(e: React.WheelEvent) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    setZoom((z) => Math.max(0.4, Math.min(2.5, z - e.deltaY * 0.002)));
  }

  const currentRestaurant = restaurants.find((r) => r.id === restaurantId) ?? null;

  return (
    <div className="flex min-h-[calc(100vh-0px)]">
      {/* Left rail */}
      <aside className="hidden w-60 shrink-0 border-r border-border bg-background p-6 md:block">
        <p className="font-display text-2xl">Dining floor</p>

        <div className="mt-6 flex items-center justify-between">
          <p className="tracking-luxe text-[10px] text-muted-foreground">Restaurants</p>
          <button
            onClick={() => setAddRestaurantOpen(true)}
            className="text-[10px] text-accent hover:underline"
          >
            + add
          </button>
        </div>
        <div className="mt-2 space-y-1">
          {restaurants.length === 0 && (
            <p className="text-[11px] text-muted-foreground">
              No restaurants yet. Add one to start.
            </p>
          )}
          {restaurants.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setRestaurantId(r.id);
                setSelectedIds([]);
              }}
              className={`group flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs ${
                restaurantId === r.id
                  ? "bg-foreground text-background"
                  : "hover:bg-muted"
              }`}
            >
              <span className="truncate">{r.name}</span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  deleteRestaurant(r.id);
                }}
                className="text-[10px] text-destructive opacity-0 group-hover:opacity-100"
              >
                del
              </span>
            </button>
          ))}
        </div>

        {currentRestaurant && (
          <>
            <div className="mt-6 space-y-2 border-t border-border pt-4">
              <button
                onClick={() => setAddTableOpen(true)}
                className="tracking-luxe w-full rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
              >
                + Add table
              </button>
              <button
                onClick={() => setAvailabilityOpen(true)}
                className="tracking-luxe w-full rounded-full border border-border px-4 py-2 text-[10px] hover:bg-muted"
              >
                Weekly hours
              </button>
            </div>
            <div className="mt-4">
              <p className="tracking-luxe text-[10px] text-muted-foreground">
                Selection ({selectedIds.length})
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={openJoinDialog}
                  disabled={selectedIds.length < 2}
                  className="flex-1 rounded border border-border px-2 py-1 text-[10px] disabled:opacity-40"
                >
                  Join
                </button>
                <button
                  onClick={unjoinSelected}
                  disabled={!selectedIds.length}
                  className="flex-1 rounded border border-border px-2 py-1 text-[10px] disabled:opacity-40"
                >
                  Unjoin
                </button>
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Shift-click tables to multi-select.
              </p>
            </div>
            <div className="tracking-luxe mt-6 text-[10px] text-muted-foreground">View</div>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <button
                onClick={() => setZoom((z) => Math.max(0.4, z - 0.1))}
                className="rounded border border-border px-2"
              >
                −
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))}
                className="rounded border border-border px-2"
              >
                +
              </button>
              <button
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="tracking-luxe ml-auto text-[10px] text-muted-foreground hover:text-foreground"
              >
                reset
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Canvas */}
      <main className="relative flex-1 overflow-hidden">
        {!currentRestaurant ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="font-display text-2xl">No restaurant selected</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Add a restaurant to start mapping the floor.
              </p>
              <button
                onClick={() => setAddRestaurantOpen(true)}
                className="tracking-luxe mt-4 rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
              >
                + Add restaurant
              </button>
            </div>
          </div>
        ) : (
          <div
            ref={canvasRef}
            data-role="drop-target"
            onMouseDown={onCanvasMouseDown}
            onWheel={onWheel}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            style={{
              backgroundImage:
                "radial-gradient(circle, hsl(var(--border)) 1px, transparent 1px)",
              backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
              backgroundPosition: `${pan.x}px ${pan.y}px`,
            }}
          >
            <div
              data-role="drop-target"
              style={{
                position: "absolute",
                left: pan.x,
                top: pan.y,
                transform: `scale(${zoom})`,
                transformOrigin: "0 0",
                width: 4000,
                height: 4000,
              }}
            >
              {tables.map((t) => {
                const d = dimsFor(t.seats);
                const isSel = selectedIds.includes(t.id);
                const occupants = reservationsByTable.get(t.id) ?? [];
                const joinColor = t.join_group ? joinColors.get(t.join_group) : null;
                return (
                  <div
                    key={t.id}
                    onMouseDown={(e) => onTableMouseDown(e, t)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const rid = e.dataTransfer.getData("text/reservation-id");
                      if (rid) assignReservation(rid, t.id);
                    }}
                    style={{
                      position: "absolute",
                      left: t.x,
                      top: t.y,
                      transform: `rotate(${t.rotation}deg)`,
                      width: d.width,
                      height: d.height + CHAIR * 2 + 8,
                      cursor: "move",
                    }}
                  >
                    <div
                      className="absolute left-0 right-0 top-0 flex justify-around"
                      style={{ height: CHAIR }}
                    >
                      {Array.from({ length: d.perSide }).map((_, i) => (
                        <div
                          key={`tc${i}`}
                          className="rounded-t bg-muted-foreground/60"
                          style={{ width: CHAIR * 1.4, height: CHAIR }}
                        />
                      ))}
                    </div>
                    <div
                      className={`absolute left-0 right-0 flex select-none items-center justify-center rounded-md border-2 ${
                        isSel ? "shadow-lg" : ""
                      } ${occupants.length ? "bg-accent/20" : "bg-background"}`}
                      style={{
                        top: CHAIR + 4,
                        height: d.height,
                        borderColor: isSel
                          ? "hsl(var(--accent))"
                          : joinColor ?? "hsl(var(--foreground) / 0.7)",
                        borderWidth: joinColor ? 3 : 2,
                      }}
                    >
                      <div className="text-center">
                        <div className="font-display text-lg leading-none">
                          {t.table_number}
                        </div>
                        <div className="tracking-luxe mt-0.5 text-[9px] text-muted-foreground">
                          {t.seats} seats{t.label ? ` · ${t.label}` : ""}
                        </div>
                        {t.join_group && (
                          <div
                            className="mt-0.5 text-[9px] font-medium"
                            style={{ color: joinColor ?? undefined }}
                          >
                            JOIN
                            {t.join_for_date ? ` · ${t.join_for_date.slice(5)}` : ""}
                            {t.join_from_time
                              ? ` ${t.join_from_time.slice(0, 5)}${
                                  t.join_to_time ? `–${t.join_to_time.slice(0, 5)}` : ""
                                }`
                              : ""}
                          </div>
                        )}
                        {t.reserved_for_date === today && (
                          <div className="mt-0.5 text-[9px] text-amber-600">
                            HELD
                            {t.reserved_from_time
                              ? ` ${t.reserved_from_time.slice(0, 5)}${
                                  t.reserved_to_time
                                    ? `–${t.reserved_to_time.slice(0, 5)}`
                                    : ""
                                }`
                              : ""}
                            {t.reserved_note ? ` · ${t.reserved_note}` : ""}
                          </div>
                        )}
                        {occupants[0] && (
                          <div className="mt-0.5 text-[9px] text-accent">
                            {occupants[0].guest_name} ·{" "}
                            {occupants[0].reservation_time.slice(0, 5)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div
                      className="absolute bottom-0 left-0 right-0 flex justify-around"
                      style={{ height: CHAIR }}
                    >
                      {Array.from({ length: Math.max(1, t.seats - d.perSide) }).map((_, i) => (
                        <div
                          key={`bc${i}`}
                          className="rounded-b bg-muted-foreground/60"
                          style={{ width: CHAIR * 1.4, height: CHAIR }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pointer-events-none absolute left-4 right-4 top-4 flex items-start justify-between gap-4">
              <div className="pointer-events-auto rounded-full border border-border bg-background/90 px-4 py-2 text-xs text-muted-foreground backdrop-blur">
                <span className="font-medium text-foreground">{currentRestaurant.name}</span>{" "}
                · drag to move · shift-click to multi-select · ⌘/Ctrl+scroll to zoom · drag a
                reservation onto a table
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Right rail */}
      <aside className="hidden w-72 shrink-0 overflow-y-auto border-l border-border bg-background p-5 lg:block">
        {selected ? (
          <div>
            <p className="tracking-luxe text-[10px] text-muted-foreground">Selected table</p>
            <p className="mt-1 font-display text-2xl">Table {selected.table_number}</p>
            <label className="tracking-luxe mt-4 block text-[10px] text-muted-foreground">
              Table number
            </label>
            <input
              type="number"
              value={selected.table_number}
              onChange={(e) =>
                updateTable(selected.id, {
                  table_number: parseInt(e.target.value) || 1,
                })
              }
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
            <label className="tracking-luxe mt-3 block text-[10px] text-muted-foreground">
              Seats ({selected.seats})
            </label>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={selected.seats}
              onChange={(e) => updateTable(selected.id, { seats: parseInt(e.target.value) })}
              className="mt-1 w-full"
            />
            <label className="tracking-luxe mt-4 block text-[10px] text-muted-foreground">
              Rotation
            </label>
            <input
              type="range"
              min={0}
              max={360}
              step={15}
              value={selected.rotation}
              onChange={(e) =>
                updateTable(selected.id, { rotation: parseInt(e.target.value) })
              }
              className="mt-1 w-full"
            />
            <label className="tracking-luxe mt-4 block text-[10px] text-muted-foreground">
              Label
            </label>
            <input
              type="text"
              value={selected.label ?? ""}
              onChange={(e) => updateTable(selected.id, { label: e.target.value })}
              placeholder="e.g. Window"
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />

            <div className="mt-5 border-t border-border pt-4">
              <p className="tracking-luxe text-[10px] text-muted-foreground">
                Today's reservations
              </p>
              {(reservationsByTable.get(selected.id) ?? []).length === 0 && (
                <p className="mt-2 text-xs text-muted-foreground">None assigned.</p>
              )}
              {(reservationsByTable.get(selected.id) ?? []).map((r) => (
                <div key={r.id} className="mt-2 rounded border border-border p-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{r.guest_name}</span>
                    <span className="text-muted-foreground">
                      {r.reservation_time.slice(0, 5)}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    Party of {r.party_size} · {r.status}
                  </div>
                  <button
                    onClick={() => assignReservation(r.id, null)}
                    className="mt-1 text-[10px] text-destructive"
                  >
                    unassign
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => deleteTable(selected.id)}
              className="tracking-luxe mt-6 w-full rounded border border-destructive px-3 py-2 text-[10px] text-destructive"
            >
              Delete table
            </button>
          </div>
        ) : (
          <div>
            <p className="tracking-luxe text-[10px] text-muted-foreground">
              Today · {new Date().toLocaleDateString()}
            </p>
            <p className="mt-1 font-display text-xl">Reservations</p>
            {currentRestaurant && (
              <NewReservationForm
                onCreated={loadFloor}
                tables={tables}
                restaurantId={currentRestaurant.id}
              />
            )}
            <div className="tracking-luxe mt-4 text-[10px] text-muted-foreground">
              Unassigned ({unassigned.length})
            </div>
            <div className="mt-2 space-y-2">
              {unassigned.length === 0 && (
                <p className="text-xs text-muted-foreground">All reservations seated.</p>
              )}
              {unassigned.map((r) => (
                <div
                  key={r.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/reservation-id", r.id)}
                  className="cursor-grab rounded border border-dashed border-border p-2 text-xs hover:border-accent active:cursor-grabbing"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{r.guest_name}</span>
                    <span className="text-muted-foreground">
                      {r.reservation_time.slice(0, 5)}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    Party of {r.party_size}
                  </div>
                </div>
              ))}
            </div>
            <div className="tracking-luxe mt-5 border-t border-border pt-4 text-[10px] text-muted-foreground">
              Seated
            </div>
            <div className="mt-2 space-y-1">
              {reservations
                .filter((r) => r.table_id)
                .map((r) => {
                  const t = tables.find((x) => x.id === r.table_id);
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between text-xs"
                    >
                      <span>{r.guest_name}</span>
                      <span className="text-muted-foreground">
                        T{t?.table_number ?? "?"} · {r.reservation_time.slice(0, 5)}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </aside>

      <AddRestaurantDialog
        open={addRestaurantOpen}
        onOpenChange={setAddRestaurantOpen}
        onCreate={createRestaurant}
      />
      <AddTableDialog
        open={addTableOpen}
        onOpenChange={setAddTableOpen}
        suggestedNumber={(tables.reduce((m, t) => Math.max(m, t.table_number), 0) || 0) + 1}
        onCreate={createTable}
      />
      {currentRestaurant && (
        <AvailabilityDialog
          open={availabilityOpen}
          onOpenChange={setAvailabilityOpen}
          restaurant={currentRestaurant}
        />
      )}
      <JoinDialog
        open={joinOpen}
        onOpenChange={setJoinOpen}
        tables={tables.filter((t) => selectedIds.includes(t.id))}
        onConfirm={applyJoin}
      />
    </div>
  );
}

function AddRestaurantDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreate: (name: string, desc: string) => void;
}) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  useEffect(() => {
    if (!open) {
      setName("");
      setDesc("");
    }
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New restaurant</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="tracking-luxe text-[10px] text-muted-foreground">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              placeholder="e.g. Garden Terrace"
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="tracking-luxe text-[10px] text-muted-foreground">
              Description (optional)
            </label>
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            className="tracking-luxe rounded-full border border-border px-4 py-2 text-[10px]"
          >
            Cancel
          </button>
          <button
            onClick={() => onCreate(name, desc)}
            className="tracking-luxe rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
          >
            Create
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddTableDialog({
  open,
  onOpenChange,
  suggestedNumber,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  suggestedNumber: number;
  onCreate: (form: {
    table_number: number;
    seats: number;
    label: string;
    reserved_for_date: string;
    reserved_from_time: string;
    reserved_to_time: string;
    reserved_note: string;
  }) => void;
}) {
  const [tableNumber, setTableNumber] = useState(suggestedNumber);
  const [seats, setSeats] = useState(4);
  const [label, setLabel] = useState("");
  const [date, setDate] = useState("");
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    if (open) {
      setTableNumber(suggestedNumber);
      setSeats(4);
      setLabel("");
      setDate("");
      setFromTime("");
      setToTime("");
      setNote("");
    }
  }, [open, suggestedNumber]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New table</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="tracking-luxe text-[10px] text-muted-foreground">
                Table number
              </label>
              <input
                type="number"
                min={1}
                value={tableNumber}
                onChange={(e) => setTableNumber(parseInt(e.target.value) || 1)}
                className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="tracking-luxe text-[10px] text-muted-foreground">
                Label (optional)
              </label>
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Window, Patio…"
                className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="tracking-luxe text-[10px] text-muted-foreground">
              Seats ({seats})
            </label>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={seats}
              onChange={(e) => setSeats(parseInt(e.target.value))}
              className="mt-1 w-full"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {[2, 4, 6, 8, 10, 12].map((n) => (
                <button
                  key={n}
                  onClick={() => setSeats(n)}
                  className={`rounded-full border px-3 py-1 text-[10px] ${
                    seats === n
                      ? "border-foreground bg-foreground text-background"
                      : "border-border"
                  }`}
                >
                  {n}-top
                </button>
              ))}
            </div>
          </div>
          <div className="border-t border-border pt-3">
            <p className="tracking-luxe text-[10px] text-muted-foreground">
              Reserve for a specific day (optional)
            </p>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <label className="tracking-luxe text-[10px] text-muted-foreground">
                  From
                </label>
                <input
                  type="time"
                  value={fromTime}
                  onChange={(e) => setFromTime(e.target.value)}
                  className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="tracking-luxe text-[10px] text-muted-foreground">To</label>
                <input
                  type="time"
                  value={toTime}
                  onChange={(e) => setToTime(e.target.value)}
                  className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
            <input
              type="text"
              placeholder="Note (e.g. private event)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-2 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            className="tracking-luxe rounded-full border border-border px-4 py-2 text-[10px]"
          >
            Cancel
          </button>
          <button
            onClick={() =>
              onCreate({
                table_number: tableNumber,
                seats,
                label,
                reserved_for_date: date,
                reserved_from_time: fromTime,
                reserved_to_time: toTime,
                reserved_note: note,
              })
            }
            className="tracking-luxe rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
          >
            Create table
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewReservationForm({
  onCreated,
  tables,
  restaurantId,
}: {
  onCreated: () => void;
  tables: DTable[];
  restaurantId: string;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [time, setTime] = useState("19:00");
  const [party, setParty] = useState(2);
  const [tableId, setTableId] = useState<string>("");

  async function submit() {
    if (!name.trim()) return;
    await supabase.from("dining_reservations").insert({
      restaurant_id: restaurantId,
      guest_name: name,
      reservation_time: time,
      reservation_date: new Date().toISOString().slice(0, 10),
      party_size: party,
      table_id: tableId || null,
      status: "reserved",
    } as any);
    setName("");
    setParty(2);
    setTime("19:00");
    setTableId("");
    setOpen(false);
    onCreated();
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="tracking-luxe mt-3 w-full rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
      >
        + New reservation
      </button>
    );
  }
  return (
    <div className="mt-3 space-y-2 rounded border border-border p-3">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Guest name"
        className="w-full rounded border border-border bg-background px-2 py-1.5 text-xs"
      />
      <div className="flex gap-2">
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="flex-1 rounded border border-border bg-background px-2 py-1.5 text-xs"
        />
        <input
          type="number"
          min={1}
          max={20}
          value={party}
          onChange={(e) => setParty(parseInt(e.target.value) || 1)}
          className="w-16 rounded border border-border bg-background px-2 py-1.5 text-xs"
        />
      </div>
      <select
        value={tableId}
        onChange={(e) => setTableId(e.target.value)}
        className="w-full rounded border border-border bg-background px-2 py-1.5 text-xs"
      >
        <option value="">— Assign table (optional) —</option>
        {tables.map((t) => (
          <option key={t.id} value={t.id}>
            Table {t.table_number} ({t.seats} seats)
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <button
          onClick={submit}
          className="tracking-luxe flex-1 rounded-full bg-foreground px-3 py-1.5 text-[10px] text-background"
        >
          Save
        </button>
        <button
          onClick={() => setOpen(false)}
          className="tracking-luxe rounded-full border border-border px-3 py-1.5 text-[10px]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function AvailabilityDialog({
  open,
  onOpenChange,
  restaurant,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  restaurant: Restaurant;
}) {
  const [rows, setRows] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("restaurant_availability")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("weekday")
      .order("open_time");
    setRows(((data ?? []) as any[]) as Availability[]);
    setLoading(false);
  }, [restaurant.id]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  async function addRow(day: number) {
    const { data, error } = await supabase
      .from("restaurant_availability")
      .insert({
        restaurant_id: restaurant.id,
        weekday: day,
        open_time: "12:00",
        close_time: "22:00",
      } as any)
      .select()
      .single();
    if (!error && data) setRows((arr) => [...arr, data as any]);
    else if (error) alert(error.message);
  }

  async function updateRow(id: string, patch: Partial<Availability>) {
    setRows((arr) => arr.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    await supabase.from("restaurant_availability").update(patch as any).eq("id", id);
  }

  async function deleteRow(id: string) {
    await supabase.from("restaurant_availability").delete().eq("id", id);
    setRows((arr) => arr.filter((r) => r.id !== id));
  }

  const byDay = useMemo(() => {
    const m = new Map<number, Availability[]>();
    for (let i = 0; i < 7; i++) m.set(i, []);
    for (const r of rows) {
      if (r.weekday !== null) m.get(r.weekday)!.push(r);
    }
    return m;
  }, [rows]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Weekly hours · {restaurant.name}</DialogTitle>
        </DialogHeader>
        {loading ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : (
          <div className="max-h-[60vh] space-y-2 overflow-y-auto">
            {DAYS.map((day, idx) => {
              const dayRows = byDay.get(idx) ?? [];
              return (
                <div key={idx} className="rounded border border-border p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm">{day}</span>
                    <button
                      onClick={() => addRow(idx)}
                      className="text-[10px] text-accent hover:underline"
                    >
                      + add slot
                    </button>
                  </div>
                  {dayRows.length === 0 ? (
                    <p className="mt-2 text-[11px] text-muted-foreground">Closed</p>
                  ) : (
                    <div className="mt-2 space-y-1.5">
                      {dayRows.map((r) => (
                        <div key={r.id} className="flex items-center gap-2 text-xs">
                          <input
                            type="time"
                            value={r.open_time.slice(0, 5)}
                            onChange={(e) => updateRow(r.id, { open_time: e.target.value })}
                            className="rounded border border-border bg-background px-2 py-1"
                          />
                          <span className="text-muted-foreground">–</span>
                          <input
                            type="time"
                            value={r.close_time.slice(0, 5)}
                            onChange={(e) => updateRow(r.id, { close_time: e.target.value })}
                            className="rounded border border-border bg-background px-2 py-1"
                          />
                          <button
                            onClick={() => deleteRow(r.id)}
                            className="ml-auto text-[10px] text-destructive hover:underline"
                          >
                            remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            className="tracking-luxe rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
          >
            Done
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function JoinDialog({
  open,
  onOpenChange,
  tables,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  tables: DTable[];
  onConfirm: (form: { date: string; from: string; to: string }) => void;
}) {
  const [date, setDate] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  useEffect(() => {
    if (open) {
      setDate("");
      setFrom("");
      setTo("");
    }
  }, [open]);
  const totalSeats = tables.reduce((n, t) => n + t.seats, 0);
  const ordered = [...tables].sort((a, b) => a.x - b.x);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Join tables</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded border border-border p-3 text-sm">
            <p className="tracking-luxe text-[10px] text-muted-foreground">Joining</p>
            <p className="mt-1 font-medium">
              {ordered.map((t) => `T${t.table_number} (${t.seats})`).join(" + ")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Total seats: {totalSeats} · tables will snap together side-by-side.
            </p>
          </div>
          <div>
            <label className="tracking-luxe text-[10px] text-muted-foreground">
              For day (optional)
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="tracking-luxe text-[10px] text-muted-foreground">From</label>
              <input
                type="time"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="tracking-luxe text-[10px] text-muted-foreground">To</label>
              <input
                type="time"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Leave date/time blank for a permanent join.
          </p>
        </div>
        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            className="tracking-luxe rounded-full border border-border px-4 py-2 text-[10px]"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm({ date, from, to })}
            className="tracking-luxe rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
          >
            Join & snap together
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
