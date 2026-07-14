import { createFileRoute, Link, Outlet, redirect, useRouter, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ThemeVars, useBrand } from "@/components/brand";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: ({ context }) => {
    if (!(context as any).roles?.includes("admin")) {
      throw redirect({ to: "/home" });
    }
  },
  component: AdminLayout,
});

const NAV: Array<{ to: string; label: string }> = [
  { to: "/admin/settings", label: "Company settings" },
  { to: "/admin", label: "Dashboard" },
  { to: "/admin/services", label: "All services" },
  { to: "/admin/providers", label: "Providers" },
  { to: "/admin/rooms", label: "Rooms" },
  { to: "/admin/shop", label: "Shop" },
  { to: "/admin/guest-checkout", label: "Guest checkout" },
  { to: "/admin/workflows", label: "Workflows" },
  { to: "/admin/api-builder", label: "API Builder" },
  { to: "/admin/field-mapping", label: "Field Mapping" },
  { to: "/admin/table-mapping", label: "Table Mapping" },
  { to: "/admin/strategy-builder", label: "Strategy Builder" },
  { to: "/admin/strategy-runs", label: "Strategy Runs" },
  { to: "/admin/reports", label: "Reports" },
  { to: "/admin/dining", label: "Dining" },
  { to: "/admin/email-sms", label: "Email / SMS" },
];

function AdminLayout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const brand = useBrand();
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-secondary/30">
      <ThemeVars />
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-border bg-background p-6 md:block">
          <Link to="/" className="font-display text-2xl text-foreground">
            {brand.brand_name}
          </Link>
          <p className="tracking-luxe mt-1 text-[10px] text-muted-foreground">Admin console</p>

          <nav className="mt-10 space-y-1 text-sm">
            {NAV.map((item) => {
              const isActive =
                item.to === "/admin"
                  ? currentPath === "/admin"
                  : currentPath.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={
                    "block rounded px-3 py-2 transition " +
                    (isActive
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground")
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 space-y-2">
            <Link
              to="/home"
              className="block w-full rounded border border-border px-3 py-2 text-left text-sm text-muted-foreground transition hover:bg-secondary/60 hover:text-foreground"
            >
              Guest view
            </Link>
            <button
              onClick={signOut}
              className="block w-full rounded border border-border px-3 py-2 text-left text-sm text-muted-foreground transition hover:bg-secondary/60 hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
