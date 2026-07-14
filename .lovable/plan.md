# Port Tobespoke admin surface

## Scope reality

Tobespoke has 18 admin routes plus supporting server functions and dialogs. Rough sizes:

- `admin.tsx` (dashboard) ~500 lines
- `admin_.services.tsx` ~1,125 lines
- `admin_.strategy-builder.tsx` + `_.$id.tsx` ~2,000 lines combined
- `admin_.workflows.tsx` + `_.$id.tsx`, providers, rooms, shop, dining, settings, reports, field-mapping, table-mapping, api-builder, strategy-runs, guest-checkout, email-sms — each 300–1,500 lines
- Multiple `.functions.ts` server modules (admin-reset-guest, api-builder, strategy, mappings, provider-credentials, ai)

Total: ~12–15k lines of code, plus tables/columns Tobespoke has that we don't (tenant scoping, posting_code, setup/cleanup minutes, provider credentials, strategy graph JSON, workflow definitions, etc.).

Two schema mismatches matter most:

1. Tobespoke is multi-tenant (`tenant_id` everywhere, `$slug` routes). We are single-tenant. Every ported query drops `tenant_id`.
2. Several tables have fewer/different columns here (e.g. `treatments` lacks `posting_code`, `setup_minutes`, `cleanup_minutes`, `min_notice_hrs`, `max_participants`, `is_special`, `special_price`, `group_bookable`). Ported forms will either add those columns via migrations or drop the fields.

Doing all 18 tabs "identical" in one shot is not realistic. Proposing a phased port instead.

## Phasing

Each phase ships a working admin surface. Ship in order — stop anywhere.

**Phase 1 — Shell + Dashboard (foundation)**
- Port `admin.tsx` dashboard exactly: metrics cards, today's schedule, AI suggestions, workflow status strip, quick actions.
- Replace current admin `route.tsx` sidebar styling with Tobespoke's exact sidebar (already close — align spacing, active state, sign-out placement).
- Keep the "Clear all data" button we just shipped.
- Migrations: add any missing columns on `dashboard_metrics`, `ai_suggestions`, `workflow_status` the Tobespoke queries expect.

**Phase 2 — Core content tabs (what the guest portal reads)**
Port these four with full form parity:
- Company settings (`admin_.settings.tsx`) — brand, hero, sections, gallery, contact.
- All services (`admin_.services.tsx`) — service+category editor, AI description, collapsible categories.
- Rooms (`admin_.rooms.tsx`) — categories + rooms tree, drag ordering.
- Shop (`admin_.shop.tsx`) — product editor with image, category, stock.
Migrations: add missing columns on `treatments`, `rooms`, `shop_products` so the ported forms bind cleanly.

**Phase 3 — Operations tabs**
- Providers (`admin_.providers.tsx`) — provider list, credentials, service assignment.
- Dining (`admin_.dining.tsx`) — floor plan with tables, menu manager dialog.
- Guest checkout (`admin_.guest-checkout.tsx`) — checkout viewer.
- Reports (`admin_.reports.tsx`) — recharts dashboards.

**Phase 4 — Integrations tabs**
- API Builder (`admin_.api-builder.tsx`)
- Field Mapping (`admin_.field-mapping.tsx`) + `TableRecommendationDialog`
- Table Mapping (`admin_.table-mapping.tsx`)
- Email / SMS (`admin_.email-sms.tsx`) with email templates

**Phase 5 — Automation tabs**
- Workflows (`admin_.workflows.tsx` + `_.$id.tsx`)
- Strategy Builder (`admin_.strategy-builder.tsx` + `_.$id.tsx`)
- Strategy Runs (`admin_.strategy-runs.tsx`)

## Technical notes

- Rewrite all `useAuth`/`useBrandRoot`/`$slug` calls to our single-tenant equivalents (`_authenticated` layout already gates auth; brand comes from `useBrand()`).
- Tobespoke server functions in `src/lib/*.functions.ts` come across as-is when they don't touch tenant scoping; strip `tenant_id` filters.
- Each phase ends with a database linter pass and manual smoke test of the ported tab.
- Design tokens (`bg-secondary/30`, `tracking-luxe`, `font-display`, `border-border`, `bg-foreground text-background` active) are already aligned from earlier work — no theme changes needed.

## What I need from you

Confirm the phase order, or reorder. If you want a specific tab out of order (e.g. "do Strategy Builder first"), say so.

I would default to starting with **Phase 1 (Shell + Dashboard)** in the next turn.
