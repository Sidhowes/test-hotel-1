import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/admin/admin-page";

export const Route = createFileRoute("/_authenticated/admin/strategy-builder")({
  component: () => (
    <ComingSoon
      eyebrow="Automation"
      title="Strategy builder"
      description="Visual graph editor for AI-driven strategies. Backed by strategies + strategy_versions + strategy_runs."
    />
  ),
  head: () => ({ meta: [{ title: "Strategy builder — Admin" }] }),
});
