import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useBrand } from "@/components/brand";
import { supabase } from "@/integrations/supabase/client";
import type { ReactNode } from "react";
import { toast } from "sonner";

export function PortalShell({
  title,
  nav,
  children,
}: {
  title: string;
  nav?: Array<{ to: string; label: string }>;
  children: ReactNode;
}) {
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
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-border bg-background p-6 md:block">
          <Link to="/" className="font-display text-2xl text-foreground">
            {brand.brand_name}
          </Link>
          <p className="tracking-luxe mt-1 text-[10px] text-muted-foreground">{title}</p>

          <nav className="mt-10 space-y-1 text-sm">
            {(nav ?? []).map((n) => {
              const isActive = currentPath === n.to;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={
                    "block rounded px-3 py-2 transition " +
                    (isActive
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground")
                  }
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <button
            onClick={signOut}
            className="mt-10 block w-full rounded border border-border px-3 py-2 text-left text-sm text-muted-foreground transition hover:bg-secondary/60 hover:text-foreground"
          >
            Sign out
          </button>
        </aside>
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
