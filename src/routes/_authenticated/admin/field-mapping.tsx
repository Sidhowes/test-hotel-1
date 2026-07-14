import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/admin/admin-page";

export const Route = createFileRoute("/_authenticated/admin/field-mapping")({
  component: () => (
    <ComingSoon
      eyebrow="Integration"
      title="Field mapping"
      description="Map JSON paths from API responses into database columns. Backed by field_mappings."
    />
  ),
  head: () => ({ meta: [{ title: "Field mapping — Admin" }] }),
});
