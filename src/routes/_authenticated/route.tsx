import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    // Load roles for downstream gating
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id);
    return {
      user: data.user,
      roles: (roles ?? []).map((r) => r.role) as Array<"admin" | "staff" | "team_leader" | "provider" | "guest">,
    };
  },
  component: () => <Outlet />,
});
