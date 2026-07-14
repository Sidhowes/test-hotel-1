import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
  head: () => ({ meta: [{ title: "Operator Console — Admin" }] }),
});

type Metric = { id: string; label: string; value: string; subtitle: string | null; sort_order: number };
type ScheduleRow = { id: string; scheduled_for: string; title: string; description: string | null; status: string | null };
type Suggestion = { id: string; target_label: string | null; title: string };
type Workflow = { id: string; name: string; active: boolean };

function AdminDashboard() {
  const qc = useQueryClient();
  const today = new Date();
  const todayLabel = today.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" });
  const dayStart = new Date(today); dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(today); dayEnd.setHours(23, 59, 59, 999);

  const metrics = useQuery<Metric[]>({
    queryKey: ["dashboard_metrics"],
    queryFn: async () => {
      const { data } = await supabase.from("dashboard_metrics").select("*").order("sort_order");
      return (data ?? []) as Metric[];
    },
  });

  const schedule = useQuery<ScheduleRow[]>({
    queryKey: ["dashboard_schedule", dayStart.toISOString()],
    queryFn: async () => {
      const { data } = await supabase
        .from("itinerary_items")
        .select("id, scheduled_for, title, description, status")
        .gte("scheduled_for", dayStart.toISOString())
        .lte("scheduled_for", dayEnd.toISOString())
        .order("scheduled_for");
      return (data ?? []) as ScheduleRow[];
    },
  });

  const suggestions = useQuery<Suggestion[]>({
    queryKey: ["ai_suggestions_admin"],
    queryFn: async () => {
      const { data } = await supabase
        .from("ai_suggestions")
        .select("id, target_label, title")
        .eq("audience", "admin")
        .order("sort_order");
      return (data ?? []) as Suggestion[];
    },
  });

  const workflows = useQuery<Workflow[]>({
    queryKey: ["workflows_dashboard"],
    queryFn: async () => {
      const { data } = await supabase.from("workflows").select("id, name, active").order("name");
      return (data ?? []) as Workflow[];
    },
  });

  const clearAll = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("clear_all_demo_data" as any);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("All demo data cleared");
      qc.invalidateQueries();
    },
    onError: (e: any) => toast.error(e.message ?? "Failed to clear data"),
  });

  return (
    <div className="p-6 lg:p-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="tracking-luxe text-[10px] text-muted-foreground">{todayLabel}</p>
          <h1 className="mt-2 font-display text-4xl">Good morning.</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              if (confirm("Clear ALL demo data across every table? This cannot be undone.")) {
                clearAll.mutate();
              }
            }}
            disabled={clearAll.isPending}
            className="tracking-luxe rounded-full border border-destructive px-4 py-2 text-[10px] text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
          >
            {clearAll.isPending ? "Clearing…" : "Clear all data"}
          </button>
          <button className="tracking-luxe rounded-full border border-border bg-background px-5 py-2 text-[10px]">Export</button>
          <button className="tracking-luxe rounded-full bg-foreground px-5 py-2 text-[10px] text-background">New Booking</button>
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(metrics.data ?? []).map((m) => (
          <div key={m.id} className="rounded border border-border bg-background p-5">
            <p className="tracking-luxe text-[10px] text-muted-foreground">{m.label}</p>
            <p className="mt-2 font-display text-3xl">{m.value}</p>
            {m.subtitle && <p className="mt-1 text-xs text-muted-foreground">{m.subtitle}</p>}
          </div>
        ))}
        {metrics.data && metrics.data.length === 0 && (
          <p className="col-span-full text-xs text-muted-foreground">No metrics yet.</p>
        )}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <section className="rounded border border-border bg-background p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-display text-xl">Today's Schedule</p>
            <button className="tracking-luxe text-[10px] text-accent">View calendar</button>
          </div>
          <div className="mt-6 space-y-2">
            {(schedule.data ?? []).length === 0 && (
              <p className="text-xs text-muted-foreground">No entries scheduled for today.</p>
            )}
            {(schedule.data ?? []).map((row) => {
              const t = new Date(row.scheduled_for);
              const time = t.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
              return (
                <div key={row.id} className="grid grid-cols-[60px_1fr_1fr_90px] items-center gap-3 rounded border border-border px-4 py-3 text-sm">
                  <span className="font-mono text-xs text-muted-foreground">{time}</span>
                  <span>{row.title}</span>
                  <span className="text-muted-foreground">{row.description}</span>
                  <span className="text-right text-xs text-accent">{row.status}</span>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded border border-border bg-background p-6">
            <p className="font-display text-xl">AI Concierge</p>
            <p className="mt-2 text-xs text-muted-foreground">Live recommendations across guests in-house.</p>
            <ul className="mt-4 space-y-3 text-sm">
              {(suggestions.data ?? []).map((s) => (
                <li key={s.id} className="border-t border-border pt-3 first:border-0 first:pt-0">
                  <p className="tracking-luxe text-[10px] text-accent">{s.target_label}</p>
                  <p className="mt-1">{s.title}</p>
                </li>
              ))}
              {(suggestions.data ?? []).length === 0 && (
                <li className="text-xs text-muted-foreground">No suggestions right now.</li>
              )}
            </ul>
          </div>

          <div className="rounded border border-border bg-background p-6">
            <p className="font-display text-xl">Workflows</p>
            <p className="mt-2 text-xs text-muted-foreground">Automations running now</p>
            <ul className="mt-4 space-y-2 text-sm">
              {(workflows.data ?? []).map((w) => (
                <li key={w.id} className="flex items-center justify-between">
                  <span>{w.name}</span>
                  <span className="tracking-luxe flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span className={"h-1.5 w-1.5 rounded-full " + (w.active ? "bg-accent" : "bg-muted-foreground/40")} />
                    {w.active ? "active" : "paused"}
                  </span>
                </li>
              ))}
              {(workflows.data ?? []).length === 0 && (
                <li className="text-xs text-muted-foreground">No workflows configured.</li>
              )}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
