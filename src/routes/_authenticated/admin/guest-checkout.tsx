import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import {
  listGuestCheckouts,
  createMockCheckout,
  confirmMockCheckout,
} from "@/lib/guest-checkout.functions";
import { X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/guest-checkout")({
  component: GuestCheckoutAdmin,
  head: () => ({ meta: [{ title: "Guest checkout — Admin" }] }),
});

type Guest = {
  id: string;
  full_name: string | null;
  email: string | null;
  booking_reference: string | null;
  lines: Array<{
    kind: "prebooked" | "booked" | "shop";
    label: string;
    quantity: number;
    unit_price: number;
    total: number;
  }>;
  subtotal_prebooked: number;
  subtotal_booked: number;
  subtotal_shop: number;
  total: number;
  currency: string;
};

function GuestCheckoutAdmin() {
  const list = useServerFn(listGuestCheckouts);
  const createCheckout = useServerFn(createMockCheckout);
  const confirmCheckout = useServerFn(confirmMockCheckout);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [busy, setBusy] = useState(true);
  const [paying, setPaying] = useState<{ guest: Guest; checkoutId: string } | null>(null);
  const [paidFlash, setPaidFlash] = useState<string | null>(null);

  const refresh = async () => {
    setBusy(true);
    try {
      const res = await list();
      setGuests((res as any).guests as Guest[]);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCharge = async (g: Guest) => {
    const res = await createCheckout({ data: { guestId: g.id } });
    setPaying({ guest: g, checkoutId: (res as any).checkout?.id });
  };

  const onConfirm = async () => {
    if (!paying) return;
    await confirmCheckout({ data: { checkoutId: paying.checkoutId } });
    setPaidFlash(paying.guest.id);
    setPaying(null);
    await refresh();
    setTimeout(() => setPaidFlash(null), 3000);
  };

  return (
    <div className="p-6 lg:p-12">
      <header className="flex items-end justify-between gap-4">
        <div>
          <p className="tracking-luxe text-[10px] text-muted-foreground">Mock Stripe</p>
          <h1 className="mt-2 font-display text-4xl">Guest checkout</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Charge guests for booked services, pre-booked estimates, and shop items via a mock
            Stripe flow.
          </p>
        </div>
        <button
          onClick={refresh}
          className="tracking-luxe rounded-full border border-border bg-background px-5 py-2 text-[10px]"
        >
          Refresh
        </button>
      </header>

      <div className="mt-10 space-y-4">
        {busy && <p className="text-sm text-muted-foreground">Loading…</p>}
        {!busy && !guests.length && (
          <p className="text-sm text-muted-foreground">No guests with open balances.</p>
        )}
        {guests.map((g) => (
          <div
            key={g.id}
            className={`rounded border bg-background p-6 transition ${
              paidFlash === g.id ? "border-accent" : "border-border"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-display text-xl">{g.full_name || g.email}</p>
                <p className="text-xs text-muted-foreground">
                  {g.email}
                  {g.booking_reference ? ` · ${g.booking_reference}` : ""}
                </p>
              </div>
              <div className="text-right">
                <p className="tracking-luxe text-[10px] text-muted-foreground">
                  Estimated total
                </p>
                <p className="font-display text-2xl">
                  {g.currency} {g.total.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
              <Bucket label="Booked" currency={g.currency} amount={g.subtotal_booked} />
              <Bucket label="Pre-booked (est.)" currency={g.currency} amount={g.subtotal_prebooked} />
              <Bucket label="Shop" currency={g.currency} amount={g.subtotal_shop} />
            </div>

            <details className="mt-4">
              <summary className="tracking-luxe cursor-pointer text-[10px] text-accent">
                View {g.lines.length} line items
              </summary>
              <div className="mt-2 divide-y divide-border rounded border border-border text-xs">
                {g.lines.map((l, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2">
                    <span className="tracking-luxe w-20 text-[10px] text-muted-foreground">
                      {l.kind}
                    </span>
                    <span className="flex-1">{l.label}</span>
                    <span className="text-muted-foreground">× {l.quantity}</span>
                    <span className="w-20 text-right font-mono">
                      {g.currency} {l.total.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </details>

            <div className="mt-4 flex justify-end gap-2">
              {paidFlash === g.id && (
                <span className="tracking-luxe self-center text-[10px] text-accent">
                  Paid ✓
                </span>
              )}
              <button
                onClick={() => onCharge(g)}
                className="tracking-luxe rounded-full bg-foreground px-5 py-2 text-[10px] text-background"
              >
                Charge with mock Stripe
              </button>
            </div>
          </div>
        ))}
      </div>

      {paying && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPaying(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-background p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="tracking-luxe text-[10px] text-muted-foreground">
                  Mock Stripe checkout
                </p>
                <h3 className="mt-1 font-display text-xl">
                  Charge {paying.guest.full_name || paying.guest.email}
                </h3>
              </div>
              <button
                onClick={() => setPaying(null)}
                className="rounded-full p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 rounded border border-border p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-display text-xl">
                  {paying.guest.currency} {paying.guest.total.toFixed(2)}
                </span>
              </div>
              <p className="tracking-luxe mt-2 text-[10px] text-muted-foreground">
                Card ending 4242 · test mode
              </p>
            </div>
            <button
              onClick={onConfirm}
              className="tracking-luxe mt-4 w-full rounded-full bg-foreground py-3 text-[11px] text-background"
            >
              Confirm payment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Bucket({
  label,
  currency,
  amount,
}: {
  label: string;
  currency: string;
  amount: number;
}) {
  return (
    <div className="rounded border border-border p-3">
      <p className="tracking-luxe text-[10px] text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono">
        {currency} {amount.toFixed(2)}
      </p>
    </div>
  );
}
