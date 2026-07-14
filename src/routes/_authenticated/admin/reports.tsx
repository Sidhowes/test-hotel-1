import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  generateReportFromQuestion,
  runReportQuery,
} from "@/lib/reports.functions";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  LineChart as RLine,
  Line,
  PieChart as RPie,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export const Route = createFileRoute("/_authenticated/admin/reports")({
  component: ReportsAdmin,
  head: () => ({ meta: [{ title: "Reports — Admin" }] }),
});

type ChartType = "bar" | "line" | "pie" | "area" | "number";

type SavedReport = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  query_text: string;
  chart_type: ChartType;
  is_stock: boolean | null;
  created_by: string | null;
  created_at: string;
};

type StockTemplate = {
  name: string;
  description: string;
  category: string;
  query_text: string;
  chart_type: ChartType;
};

const STOCK: StockTemplate[] = [
  {
    name: "Guests in-house today",
    description: "Active reservations spanning today",
    category: "Occupancy",
    chart_type: "number",
    query_text:
      "SELECT COUNT(*) AS guests_in_house FROM pms_customer_info WHERE response_reservations_reservationdata_arrivaldate::date <= CURRENT_DATE AND response_reservations_reservationdata_departuredate::date > CURRENT_DATE",
  },
  {
    name: "Arrivals next 7 days",
    description: "Daily count of arrivals for the next week",
    category: "Occupancy",
    chart_type: "bar",
    query_text:
      "SELECT response_reservations_reservationdata_arrivaldate::date AS arrival_date, COUNT(*) AS arrivals FROM pms_customer_info WHERE response_reservations_reservationdata_arrivaldate::date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days' GROUP BY arrival_date ORDER BY arrival_date",
  },
  {
    name: "Itinerary items by status",
    description: "Booked / pre-booked / cancelled across all itineraries",
    category: "Bookings",
    chart_type: "pie",
    query_text:
      "SELECT COALESCE(status, 'unknown') AS status, COUNT(*) AS items FROM itinerary_items GROUP BY status ORDER BY items DESC",
  },
  {
    name: "Top 10 booked treatments",
    description: "Most scheduled services across all guests",
    category: "Bookings",
    chart_type: "bar",
    query_text:
      "SELECT title, COUNT(*) AS bookings FROM itinerary_items WHERE status IN ('booked','prebooked') GROUP BY title ORDER BY bookings DESC LIMIT 10",
  },
  {
    name: "Provider workload (next 7 days)",
    description: "Scheduled bookings per provider for the coming week",
    category: "Providers",
    chart_type: "bar",
    query_text:
      "SELECT COALESCE(p.full_name, 'Unassigned') AS provider, COUNT(*) AS bookings FROM service_bookings sb LEFT JOIN providers p ON p.id = sb.provider_id WHERE sb.scheduled_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days' GROUP BY provider ORDER BY bookings DESC",
  },
  {
    name: "Active treatments catalogue",
    description: "Count of bookable treatments by category",
    category: "Catalogue",
    chart_type: "bar",
    query_text:
      "SELECT COALESCE(c.name, 'Uncategorised') AS category, COUNT(*) AS treatments FROM treatments t LEFT JOIN service_categories c ON c.id = t.category_id WHERE t.active = true GROUP BY c.name ORDER BY treatments DESC",
  },
  {
    name: "Workflow runs by status (30d)",
    description: "Automation health over the last 30 days",
    category: "Workflows",
    chart_type: "pie",
    query_text:
      "SELECT COALESCE(status, 'unknown') AS status, COUNT(*) AS runs FROM workflow_runs WHERE created_at >= CURRENT_DATE - INTERVAL '30 days' GROUP BY status ORDER BY runs DESC",
  },
];

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--secondary))",
  "#8B5CF6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#3B82F6",
];

function Chart({ type, rows }: { type: ChartType; rows: any[] }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No data
      </div>
    );
  }
  const keys = Object.keys(rows[0]);
  const isNumeric = (v: any) => {
    if (typeof v === "number") return Number.isFinite(v);
    if (typeof v !== "string" || v.trim() === "") return false;
    return Number.isFinite(Number(v));
  };
  const numericKey = keys.find((k) => isNumeric(rows[0][k])) ?? keys[1] ?? keys[0];
  const dimKey = keys.find((k) => k !== numericKey) ?? keys[0];
  const data = rows.map((r) => {
    const v = r[numericKey];
    const num = typeof v === "number" ? v : Number(v);
    return { ...r, [numericKey]: Number.isFinite(num) ? num : 0 };
  });

  if (type === "number") {
    const v = data[0]?.[numericKey] ?? data[0]?.[dimKey];
    return (
      <div className="flex h-64 flex-col items-center justify-center">
        <p className="font-display text-6xl">
          {typeof v === "number" ? v.toLocaleString() : String(v)}
        </p>
      </div>
    );
  }
  if (type === "pie") {
    return (
      <ResponsiveContainer width="100%" height={320}>
        <RPie>
          <Pie
            data={data}
            dataKey={numericKey}
            nameKey={dimKey}
            cx="50%"
            cy="50%"
            outerRadius={110}
            label
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </RPie>
      </ResponsiveContainer>
    );
  }
  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <RLine data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={dimKey} className="text-xs" />
          <YAxis className="text-xs" />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey={numericKey} stroke="hsl(var(--primary))" strokeWidth={2} />
        </RLine>
      </ResponsiveContainer>
    );
  }
  if (type === "area") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={dimKey} className="text-xs" />
          <YAxis className="text-xs" />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey={numericKey}
            stroke="hsl(var(--primary))"
            fill="hsl(var(--primary) / 0.3)"
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={dimKey} className="text-xs" />
        <YAxis className="text-xs" />
        <Tooltip />
        <Legend />
        <Bar dataKey={numericKey} fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

type RunResult = {
  rows: any[];
  sql: string;
  chartType: ChartType;
  title: string;
  description: string;
};

function ReportsAdmin() {
  const askAI = useServerFn(generateReportFromQuestion);
  const runQuery = useServerFn(runReportQuery);

  const [tab, setTab] = useState<"browse" | "create">("browse");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [saved, setSaved] = useState<SavedReport[]>([]);
  const [busy, setBusy] = useState(false);
  const [question, setQuestion] = useState("");
  const [sqlInput, setSqlInput] = useState("");
  const [chartChoice, setChartChoice] = useState<ChartType>("bar");
  const [result, setResult] = useState<RunResult | null>(null);
  const [showSql, setShowSql] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saveCategory, setSaveCategory] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const loadSaved = async () => {
    const { data } = await supabase
      .from("saved_reports")
      .select("*")
      .order("created_at", { ascending: false });
    setSaved(((data ?? []) as any[]) as SavedReport[]);
  };
  useEffect(() => {
    void loadSaved();
  }, []);

  useEffect(() => {
    if (result && tab === "create") {
      requestAnimationFrame(() => {
        document
          .getElementById("report-result")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [result, tab]);

  const categories = useMemo(() => {
    const s = new Set<string>(STOCK.map((r) => r.category));
    saved.forEach((r) => r.category && s.add(r.category));
    return Array.from(s).sort();
  }, [saved]);

  const filteredStock = useMemo(
    () => (activeCategory === "All" ? STOCK : STOCK.filter((r) => r.category === activeCategory)),
    [activeCategory],
  );
  const filteredSaved = useMemo(
    () => (activeCategory === "All" ? saved : saved.filter((r) => r.category === activeCategory)),
    [activeCategory, saved],
  );

  async function run(report: {
    name: string;
    description?: string | null;
    query_text: string;
    chart_type: ChartType;
  }) {
    setBusy(true);
    setResult(null);
    try {
      const { rows } = await runQuery({ data: { sql: report.query_text } });
      setResult({
        rows,
        sql: report.query_text,
        chartType: report.chart_type,
        title: report.name,
        description: report.description ?? "",
      });
      setTab("create");
    } catch (e: any) {
      toast.error(e?.message ?? "Query failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleAsk() {
    if (!question.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      const ai = await askAI({ data: { question } });
      const { rows } = await runQuery({ data: { sql: ai.sql } });
      setResult({
        rows,
        sql: ai.sql,
        chartType: (ai.chart_type as ChartType) ?? "bar",
        title: ai.title || question,
        description: ai.description || "",
      });
    } catch (e: any) {
      toast.error(e?.message ?? "AI report failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleRunSql() {
    if (!sqlInput.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      const { rows } = await runQuery({ data: { sql: sqlInput } });
      setResult({
        rows,
        sql: sqlInput,
        chartType: chartChoice,
        title: "Custom SQL report",
        description: "",
      });
    } catch (e: any) {
      toast.error(e?.message ?? "Query failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    if (!result || !saveName.trim()) return;
    const finalCategory = (creatingCategory ? newCategory : saveCategory).trim();
    if (!finalCategory) {
      toast.error("Please select or create a category");
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    const { error } = await supabase.from("saved_reports").insert({
      name: saveName,
      description: result.description || null,
      category: finalCategory,
      query_text: result.sql,
      chart_type: result.chartType,
      is_stock: false,
      created_by: authData.user?.id ?? null,
    } as any);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Report saved");
    setSaveName("");
    setSaveCategory(finalCategory);
    setNewCategory("");
    setCreatingCategory(false);
    void loadSaved();
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("saved_reports").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    void loadSaved();
  }

  return (
    <div className="p-6 lg:p-12">
      <header>
        <p className="tracking-luxe text-[10px] text-muted-foreground">Insights</p>
        <h1 className="mt-2 font-display text-4xl">Reports</h1>
      </header>

      <div className="mt-8 flex gap-2 border-b border-border">
        {(["browse", "create"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm transition ${
              tab === t
                ? "border-b-2 border-foreground text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "browse" ? "Browse Reports" : "Create / View"}
          </button>
        ))}
      </div>

      {tab === "browse" && (
        <div className="mt-8 space-y-8">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory("All")}
              className={`tracking-luxe rounded-full border px-4 py-1.5 text-xs transition ${
                activeCategory === "All"
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`tracking-luxe rounded-full border px-4 py-1.5 text-xs transition ${
                  activeCategory === cat
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredStock.length > 0 && (
            <section>
              <p className="tracking-luxe text-[10px] text-muted-foreground">Stock reports</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {filteredStock.map((r) => (
                  <button
                    key={r.name}
                    onClick={() => run(r)}
                    disabled={busy}
                    className="rounded border border-border bg-background p-4 text-left transition hover:border-foreground/40 disabled:opacity-50"
                  >
                    <p className="font-display text-lg">{r.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{r.description}</p>
                    <div className="tracking-luxe mt-3 flex gap-2 text-[10px]">
                      <span className="text-accent">{r.chart_type}</span>
                      <span className="text-muted-foreground">· {r.category}</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {filteredSaved.length > 0 && (
            <section>
              <p className="tracking-luxe text-[10px] text-muted-foreground">Saved reports</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {filteredSaved.map((r) => (
                  <div key={r.id} className="rounded border border-border bg-background p-4">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        disabled={busy}
                        className="flex-1 text-left disabled:opacity-50"
                        onClick={() =>
                          run({
                            name: r.name,
                            description: r.description,
                            query_text: r.query_text,
                            chart_type: r.chart_type,
                          })
                        }
                      >
                        <p className="font-display text-lg">{r.name}</p>
                        {r.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {r.description}
                          </p>
                        )}
                        <div className="tracking-luxe mt-3 flex gap-2 text-[10px]">
                          <span className="text-accent">{r.chart_type}</span>
                          {r.category && (
                            <span className="text-muted-foreground">· {r.category}</span>
                          )}
                        </div>
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="text-xs text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {filteredStock.length === 0 && filteredSaved.length === 0 && (
            <p className="text-sm text-muted-foreground">No reports in this category yet.</p>
          )}
        </div>
      )}

      {tab === "create" && (
        <div className="mt-8 space-y-8">
          {result && (
            <section
              id="report-result"
              className="rounded border border-border bg-background p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-xl">{result.title}</p>
                  {result.description && (
                    <p className="mt-1 text-xs text-muted-foreground">{result.description}</p>
                  )}
                  <p className="tracking-luxe mt-1 text-[10px] text-muted-foreground">
                    {result.rows.length} row{result.rows.length === 1 ? "" : "s"}
                  </p>
                </div>
                <button
                  onClick={() => setShowSql((v) => !v)}
                  className="tracking-luxe rounded border border-border px-3 py-1 text-[10px]"
                >
                  {showSql ? "Hide SQL" : "View SQL"}
                </button>
              </div>

              <div className="mt-6">
                <Chart type={result.chartType} rows={result.rows} />
              </div>

              {showSql && (
                <pre className="mt-4 overflow-auto rounded bg-secondary/50 p-4 font-mono text-xs">
                  {result.sql}
                </pre>
              )}

              <div className="mt-6 grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
                <div>
                  <label className="tracking-luxe text-[10px] text-muted-foreground">
                    Save as
                  </label>
                  <input
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="Report name"
                    className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="tracking-luxe text-[10px] text-muted-foreground">
                    Category (required)
                  </label>
                  {creatingCategory ? (
                    <div className="mt-1 flex gap-1">
                      <input
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="New category name"
                        autoFocus
                        className="flex-1 rounded border border-border bg-background px-3 py-2 text-sm"
                      />
                      <button
                        onClick={() => {
                          setCreatingCategory(false);
                          setNewCategory("");
                        }}
                        className="rounded border border-border px-2 text-xs text-muted-foreground"
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <select
                      value={saveCategory}
                      onChange={(e) => {
                        if (e.target.value === "__new__") {
                          setCreatingCategory(true);
                          setSaveCategory("");
                        } else setSaveCategory(e.target.value);
                      }}
                      className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Select category…</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="__new__">+ Create new category</option>
                    </select>
                  )}
                </div>
                <button
                  onClick={handleSave}
                  disabled={
                    !saveName.trim() ||
                    !(creatingCategory ? newCategory.trim() : saveCategory)
                  }
                  className="tracking-luxe rounded bg-foreground px-5 py-2 text-[10px] text-background disabled:opacity-50"
                >
                  Save report
                </button>
              </div>

              {result.rows.length > 0 && (
                <div className="mt-6 overflow-auto rounded border border-border">
                  <table className="w-full text-xs">
                    <thead className="bg-secondary/50">
                      <tr>
                        {Object.keys(result.rows[0]).map((k) => (
                          <th key={k} className="px-3 py-2 text-left font-medium">
                            {k}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.slice(0, 50).map((r, i) => (
                        <tr key={i} className="border-t border-border">
                          {Object.keys(result.rows[0]).map((k) => (
                            <td key={k} className="px-3 py-2 font-mono">
                              {String(r[k] ?? "")}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {result.rows.length > 50 && (
                    <p className="border-t border-border bg-secondary/30 px-3 py-2 text-[10px] text-muted-foreground">
                      Showing 50 of {result.rows.length} rows
                    </p>
                  )}
                </div>
              )}
            </section>
          )}

          <section className="rounded border border-border bg-background p-6">
            <p className="font-display text-xl">Ask the AI</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Describe the report in plain English. Lovable AI will write SQL against your data
              and show the chart.
            </p>
            <div className="mt-4 flex gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !busy && handleAsk()}
                placeholder="e.g. Top 5 treatments booked this week"
                className="flex-1 rounded border border-border bg-background px-3 py-2 text-sm"
              />
              <button
                onClick={handleAsk}
                disabled={busy || !question.trim()}
                className="tracking-luxe rounded bg-foreground px-5 py-2 text-[10px] text-background disabled:opacity-50"
              >
                {busy ? "Working…" : "Generate"}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {[
                "Guests arriving tomorrow",
                "Top 10 booked treatments this month",
                "Providers with the most bookings next week",
                "Itinerary status breakdown",
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => setQuestion(q)}
                  className="rounded border border-border px-3 py-1 text-muted-foreground hover:text-foreground"
                >
                  {q}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded border border-border bg-background p-6">
            <p className="font-display text-xl">Custom SQL</p>
            <p className="mt-1 text-xs text-muted-foreground">
              SELECT-only. Results capped at 1000 rows.
            </p>
            <textarea
              value={sqlInput}
              onChange={(e) => setSqlInput(e.target.value)}
              rows={5}
              className="mt-3 w-full rounded border border-border bg-background p-3 font-mono text-xs"
              placeholder="SELECT status, COUNT(*) AS items FROM itinerary_items GROUP BY status"
            />
            <div className="mt-3 flex items-center gap-3">
              <select
                value={chartChoice}
                onChange={(e) => setChartChoice(e.target.value as ChartType)}
                className="rounded border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="bar">Bar</option>
                <option value="line">Line</option>
                <option value="area">Area</option>
                <option value="pie">Pie</option>
                <option value="number">Single number</option>
              </select>
              <button
                onClick={handleRunSql}
                disabled={busy || !sqlInput.trim()}
                className="tracking-luxe rounded border border-border px-5 py-2 text-[10px] disabled:opacity-50"
              >
                Run
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
