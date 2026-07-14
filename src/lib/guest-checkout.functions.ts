import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type LineItem = {
  kind: "prebooked" | "booked" | "shop";
  label: string;
  quantity: number;
  unit_price: number;
  total: number;
};

async function buildSummaryForGuest(
  db: any,
  guestId: string,
  bookingReference: string | null,
) {
  const lines: LineItem[] = [];
  let prebooked = 0;
  let booked = 0;
  let shop = 0;
  let currency = "USD";

  if (bookingReference) {
    const { data: itinerary } = await db
      .from("itinerary_items")
      .select("title, status, staff_name, service_booking_id")
      .eq("booking_reference", bookingReference);
    const bookingIds = ((itinerary ?? []) as any[])
      .map((i) => i.service_booking_id)
      .filter(Boolean);
    let bookingsById = new Map<string, any>();
    let treatmentsById = new Map<string, any>();
    if (bookingIds.length) {
      const { data: sb } = await db
        .from("service_bookings")
        .select("id, treatment_id")
        .in("id", bookingIds);
      bookingsById = new Map((sb ?? []).map((b: any) => [b.id, b]));
      const tIds = Array.from(
        new Set((sb ?? []).map((b: any) => b.treatment_id).filter(Boolean)),
      );
      if (tIds.length) {
        const { data: tr } = await db
          .from("treatments")
          .select("id, name, price, special_price, is_special")
          .in("id", tIds);
        treatmentsById = new Map((tr ?? []).map((t: any) => [t.id, t]));
      }
    }
    for (const it of (itinerary ?? []) as any[]) {
      const sb = it.service_booking_id
        ? bookingsById.get(it.service_booking_id)
        : null;
      const tr = sb?.treatment_id ? treatmentsById.get(sb.treatment_id) : null;
      const price = Number(
        tr?.is_special && tr?.special_price != null
          ? tr.special_price
          : tr?.price ?? 0,
      );
      const isBooked =
        it.status === "booked" &&
        it.staff_name &&
        it.staff_name !== "Provider to be confirmed";
      const kind: LineItem["kind"] = isBooked ? "booked" : "prebooked";
      lines.push({
        kind,
        label: tr?.name ?? it.title ?? "Service",
        quantity: 1,
        unit_price: price,
        total: price,
      });
      if (kind === "booked") booked += price;
      else prebooked += price;
    }
  }

  const { data: cart } = await db
    .from("guest_cart_items")
    .select("quantity, shop_products:product_id (name, price, currency)")
    .eq("guest_id", guestId);
  for (const row of (cart ?? []) as any[]) {
    const p = Array.isArray(row.shop_products)
      ? row.shop_products[0]
      : row.shop_products;
    const qty = Number(row.quantity ?? 1);
    const price = Number(p?.price ?? 0);
    if (p?.currency) currency = p.currency;
    const total = price * qty;
    lines.push({
      kind: "shop",
      label: p?.name ?? "Product",
      quantity: qty,
      unit_price: price,
      total,
    });
    shop += total;
  }

  return {
    lines,
    subtotal_prebooked: Number(prebooked.toFixed(2)),
    subtotal_booked: Number(booked.toFixed(2)),
    subtotal_shop: Number(shop.toFixed(2)),
    total: Number((prebooked + booked + shop).toFixed(2)),
    currency,
  };
}

async function assertStaff(context: any) {
  const { data: roles } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId);
  const isStaff = (roles ?? []).some(
    (r: any) => r.role === "admin" || r.role === "staff",
  );
  if (!isStaff) throw new Error("Forbidden");
}

export const listGuestCheckouts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context);
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { data: guests } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, email, booking_reference");
    const enriched = await Promise.all(
      ((guests ?? []) as any[]).map(async (g) => {
        const summary = await buildSummaryForGuest(
          supabaseAdmin,
          g.id,
          g.booking_reference,
        );
        return { ...g, ...summary };
      }),
    );
    return { guests: enriched.filter((g) => g.total > 0) };
  });

export const createMockCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ guestId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { data: guestProfile } = await supabaseAdmin
      .from("profiles")
      .select("booking_reference")
      .eq("id", data.guestId)
      .maybeSingle();
    const summary = await buildSummaryForGuest(
      supabaseAdmin,
      data.guestId,
      (guestProfile as any)?.booking_reference ?? null,
    );
    const sessionId = "cs_test_" + Math.random().toString(36).slice(2, 12);
    const { data: row, error } = await supabaseAdmin
      .from("guest_checkouts")
      .insert({
        guest_id: data.guestId,
        booking_reference: (guestProfile as any)?.booking_reference ?? null,
        items_snapshot: summary.lines as any,
        subtotal_prebooked: summary.subtotal_prebooked,
        subtotal_booked: summary.subtotal_booked,
        subtotal_shop: summary.subtotal_shop,
        total: summary.total,
        currency: summary.currency,
        status: "pending",
        stripe_session_id: sessionId,
      })
      .select("id, total, currency, stripe_session_id")
      .single();
    if (error) throw error;
    return { checkout: row, summary };
  });

export const confirmMockCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ checkoutId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { data: co } = await supabaseAdmin
      .from("guest_checkouts")
      .select("id, guest_id")
      .eq("id", data.checkoutId)
      .maybeSingle();
    if (!co) throw new Error("Checkout not found");
    const { error } = await supabaseAdmin
      .from("guest_checkouts")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", data.checkoutId);
    if (error) throw error;
    await supabaseAdmin
      .from("guest_cart_items")
      .delete()
      .eq("guest_id", (co as any).guest_id);
    return { ok: true };
  });
