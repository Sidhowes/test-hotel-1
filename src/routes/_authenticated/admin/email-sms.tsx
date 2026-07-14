import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/admin/admin-page";

export const Route = createFileRoute("/_authenticated/admin/email-sms")({
  component: () => (
    <ComingSoon
      eyebrow="Integration"
      title="Email & SMS templates"
      description="Compose and preview transactional and marketing templates. Backed by comm_templates."
    />
  ),
  head: () => ({ meta: [{ title: "Email & SMS — Admin" }] }),
});
