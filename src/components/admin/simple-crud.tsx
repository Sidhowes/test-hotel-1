import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminSection, EmptyState } from "./admin-page";
import { toast } from "sonner";

/**
 * Minimal CRUD grid for a Supabase table. Lists rows, lets you add one via
 * inline form, and delete. Good enough as a data-entry surface for every
 * admin section until custom UIs are built out.
 */
export function SimpleCrud<Row extends Record<string, unknown> & { id: string }>({
  table,
  columns,
  addFields,
  emptyTitle = "No rows yet",
  emptyBody = "Add your first record below.",
  defaults = {},
}: {
  table: string;
  columns: Array<{ key: keyof Row & string; label: string; render?: (v: any, row: Row) => React.ReactNode }>;
  addFields: Array<{ key: string; label: string; type?: "text" | "number"; required?: boolean; placeholder?: string }>;
  emptyTitle?: string;
  emptyBody?: string;
  defaults?: Record<string, unknown>;
}) {
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: [table, "list"],
    queryFn: async () => {
      const { data, error } = await supabase.from(table as any).select("*").limit(200);
      if (error) throw error;
      return ((data ?? []) as unknown) as Row[];
    },
  });

  const [form, setForm] = useState<Record<string, any>>({});

  const create = useMutation({
    mutationFn: async () => {
      const payload = { ...defaults, ...form };
      const { error } = await supabase.from(table as any).insert(payload as any);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Added");
      setForm({});
      qc.invalidateQueries({ queryKey: [table, "list"] });
      qc.invalidateQueries({ queryKey: ["admin-counts"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Failed to add"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(table as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: [table, "list"] });
      qc.invalidateQueries({ queryKey: ["admin-counts"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Failed to delete"),
  });

  const rows = list.data ?? [];

  return (
    <>
      <AdminSection
        title={`${rows.length} record${rows.length === 1 ? "" : "s"}`}
        description={list.isLoading ? "Loading…" : undefined}
      >
        {rows.length === 0 ? (
          <EmptyState title={emptyTitle} body={emptyBody} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  {columns.map((c) => (
                    <th key={c.key} className="py-2 pr-4 font-medium">{c.label}</th>
                  ))}
                  <th className="py-2 pr-4"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-border/60">
                    {columns.map((c) => (
                      <td key={c.key} className="py-3 pr-4 align-top">
                        {c.render ? c.render((r as any)[c.key], r) : String((r as any)[c.key] ?? "—")}
                      </td>
                    ))}
                    <td className="py-3 pr-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm("Delete this record?")) remove.mutate(r.id);
                        }}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminSection>

      <AdminSection title="Add new">
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          {addFields.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label>{f.label}</Label>
              <Input
                type={f.type ?? "text"}
                required={f.required}
                placeholder={f.placeholder}
                value={form[f.key] ?? ""}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    [f.key]: f.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value,
                  }))
                }
              />
            </div>
          ))}
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Saving…" : "Add"}
            </Button>
          </div>
        </form>
      </AdminSection>
    </>
  );
}
