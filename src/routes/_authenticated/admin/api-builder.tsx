import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/admin/admin-page";

export const Route = createFileRoute("/_authenticated/admin/api-builder")({
  component: () => (
    <ComingSoon
      eyebrow="Integration"
      title="API builder"
      description="Configure outbound API calls (PMS, POS, spa systems). Backed by api_configs + api_config_runs."
    />
  ),
  head: () => ({ meta: [{ title: "API builder — Admin" }] }),
});
