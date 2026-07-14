import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Run a read-only SELECT query against the database.
 * Security is enforced inside `public.execute_report_select` (admin role check).
 */
export const runReportQuery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ sql: z.string().min(6).max(8000) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await (context.supabase as any).rpc(
      "execute_report_select",
      { _sql: data.sql },
    );
    if (error) throw new Error(error.message);
    return { rows: (rows as any[]) ?? [] };
  });

/**
 * Ask Lovable AI Gateway to generate a SQL report from a natural-language question.
 */
export const generateReportFromQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ question: z.string().min(3).max(500) }).parse(input))
  .handler(async ({ data, context }) => {
    // admin gate
    const { data: isAdmin } = await (context.supabase as any).rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Only admins can generate reports");

    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("LOVABLE_API_KEY not configured");

    const system = `You write PostgreSQL SELECT queries for a hospitality/wellness resort admin console.
Return only ONE SELECT statement (no trailing semicolon, no comments).
Data is already tenant-scoped by RLS — do not add tenant filters.

Useful tables:
- profiles (id, email, full_name, booking_reference)
- pms_customer_info (reservation feed; response_reservations_reservationdata_arrivaldate / _departuredate / _totalrateamount / _roomtypecode / _emailaddress)
- itinerary_items (title, status, scheduled_date, scheduled_time, booking_reference, service_booking_id, staff_name)
- service_bookings (treatment_id, provider_id, scheduled_date, scheduled_time, status)
- treatments (id, name, price, special_price, is_special, category_id, active)
- service_categories (id, name)
- providers (id, full_name, team_id, active)
- teams (id, name)
- guest_checkouts (guest_id, total, subtotal_shop, status, paid_at)
- guest_cart_items (guest_id, product_id, quantity)
- shop_products (id, name, price, currency)
- dining_reservations, dining_tables, restaurants
- saved_reports, workflow_runs

Respond ONLY with valid JSON of the shape:
{ "reasoning": "step-by-step plan", "sql": "SELECT ...", "chart_type": "bar|line|pie|area|number", "title": "...", "description": "..." }
No prose, no markdown fences.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: data.question },
        ],
      }),
    });
    if (!res.ok) throw new Error(`AI gateway error ${res.status}: ${await res.text()}`);
    const json = await res.json();
    const raw: string = json.choices?.[0]?.message?.content?.trim() ?? "";
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
    try {
      return JSON.parse(cleaned) as {
        reasoning?: string;
        sql: string;
        chart_type: string;
        title: string;
        description: string;
      };
    } catch {
      throw new Error("AI did not return valid JSON: " + raw.slice(0, 200));
    }
  });
