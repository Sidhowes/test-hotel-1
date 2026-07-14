import type { ReactNode } from "react";

/**
 * Editorial admin page header + content wrapper.
 * Matches the flat "Tobespoke" reference: hairline borders, warm neutrals,
 * `tracking-luxe` eyebrows, Cormorant display titles, no shadows.
 */
export function AdminPage({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="p-6 lg:p-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {eyebrow && (
            <p className="tracking-luxe text-[10px] text-muted-foreground">{eyebrow}</p>
          )}
          <h1 className="mt-2 font-display text-4xl text-foreground">{title}</h1>
          {description && (
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </header>
      <div className="mt-10 space-y-6">{children}</div>
    </div>
  );
}

export function AdminSection({
  title,
  description,
  actions,
  children,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded border border-border bg-background p-6">
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div>
            {title && <p className="font-display text-xl">{title}</p>}
            {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      )}
      <div>{children}</div>
    </section>
  );
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="rounded border border-dashed border-border bg-background px-6 py-10 text-center">
      <p className="font-display text-lg">{title}</p>
      {body && <p className="mt-1 text-sm text-muted-foreground">{body}</p>}
    </div>
  );
}

export function ComingSoon({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <AdminPage eyebrow={eyebrow} title={title} description={description}>
      <div className="rounded border border-border bg-background p-10 text-center">
        <p className="tracking-luxe text-[10px] text-accent">Coming soon</p>
        <p className="mt-3 font-display text-2xl">This surface is scaffolded and ready</p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
          The underlying tables exist in your database. The full editor UI for this section will be
          built out next. Ask when you're ready.
        </p>
      </div>
    </AdminPage>
  );
}
