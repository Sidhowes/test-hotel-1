import { createFileRoute, Link } from "@tanstack/react-router";
import { PortalShell } from "@/components/portal-shell";
import { useBrand } from "@/components/brand";

export const Route = createFileRoute("/_authenticated/home")({
  component: GuestHome,
  head: () => ({ meta: [{ title: "My stay" }] }),
});

function GuestHome() {
  const ctx = Route.useRouteContext();
  const brand = useBrand();
  const isStaff = ctx.roles?.includes("staff") || ctx.roles?.includes("admin");
  const today = new Date();
  const todayLabel = today.toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
  });

  return (
    <PortalShell
      title="Guest portal"
      nav={[
        { to: "/home", label: "Overview" },
      ]}
    >
      <div className="p-6 lg:p-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="tracking-luxe text-[10px] text-muted-foreground">{todayLabel}</p>
            <h1 className="mt-2 font-display text-4xl">Welcome back.</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your stay at {brand.brand_name} · signed in as{" "}
              <span className="text-foreground">{ctx.user.email}</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button className="rounded-full border border-border bg-background px-5 py-2 text-[10px] tracking-luxe">
              Concierge
            </button>
            <button className="rounded-full bg-foreground px-5 py-2 text-[10px] tracking-luxe text-background">
              Book experience
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <PortalCard
            title="Itinerary"
            body="Your bookings, treatments, and dining reservations will appear here."
          />
          <PortalCard
            title="Concierge AI"
            body="Ask for recommendations tailored to your preferences."
          />
          <PortalCard
            title="Dining"
            body="Browse menus, reserve tables, order in-room."
          />
          <PortalCard
            title="Experiences"
            body="Spa, activities, and retreats curated by your team."
          />
        </div>

        {isStaff && (
          <div className="mt-12 rounded border border-border bg-background p-6">
            <p className="tracking-luxe text-[10px] text-accent">Staff & admin access</p>
            <p className="mt-2 text-sm text-muted-foreground">
              You have elevated permissions.{" "}
              {ctx.roles?.includes("admin") && (
                <Link
                  to="/admin"
                  className="text-foreground underline underline-offset-4"
                >
                  Open admin console →
                </Link>
              )}
            </p>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

function PortalCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded border border-border bg-background p-6">
      <p className="font-display text-xl">{title}</p>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      <p className="tracking-luxe mt-4 text-[10px] text-muted-foreground">
        Coming next
      </p>
    </div>
  );
}
