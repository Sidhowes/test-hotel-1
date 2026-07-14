import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/admin/admin-page";

export const Route = createFileRoute("/_authenticated/admin/table-mapping")({
  component: () => (
    <ComingSoon
      eyebrow="Integration"
      title="Table mapping"
      description="Map ingested source tables into internal target tables. Backed by table_mappings."
    />
  ),
  head: () => ({ meta: [{ title: "Table mapping — Admin" }] }),
});
