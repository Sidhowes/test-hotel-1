import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/admin/admin-page";

export const Route = createFileRoute("/_authenticated/admin/workflows")({
  component: () => (
    <ComingSoon
      eyebrow="Automation"
      title="Workflows"
      description="Multi-step automations tied to guest and booking events. Backed by workflows + workflow_runs + workflow_steps."
    />
  ),
  head: () => ({ meta: [{ title: "Workflows — Admin" }] }),
});
