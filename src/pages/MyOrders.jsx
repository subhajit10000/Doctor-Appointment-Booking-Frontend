import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, CreditCard, MapPin, Package, Pill, Truck, XCircle } from "lucide-react";
import { api } from "../lib/api";
import { Button, Empty, ErrorNote, Notice, Spinner } from "../components/ui";
import { rupees } from "../lib/format";

const STEPS = [
  { key: "confirmed", label: "Confirmed" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const STATUS_META = {
  pending_payment: { label: "Awaiting Payment", cls: "bg-warn-bg text-warn-ink" },
  confirmed: { label: "Confirmed", cls: "bg-mint text-brand-deep" },
  packed: { label: "Packed", cls: "bg-mint text-brand-deep" },
  shipped: { label: "In Transit", cls: "bg-mint text-brand-deep" },
  delivered: { label: "Delivered", cls: "bg-line text-ink-soft" },
  cancelled: { label: "Cancelled", cls: "bg-danger-bg text-danger-ink" },
};

export default function MyOrders() {
  const [params] = useSearchParams();
  const placed = params.get("placed");
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(() => {
    api("/medicine-orders/mine")
      .then(setOrders)
      .catch((e) => {
        setError(e.message);
        setOrders([]);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function cancelOrder(id) {
    if (!window.confirm("Cancel this medicine order? If paid, you'll receive a full refund.")) return;
    setError("");
    setNotice("");
    try {
      const updated = await api(`/medicine-orders/${id}/cancel`, { method: "POST" });
      setOrders((prev) => prev.map((o) => (o._id === id ? updated : o)));
      setNotice("Order cancelled and stock restored.");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">My Medicine Orders</h1>
          <p className="mt-1 text-sm text-ink-soft">Track pharmacy deliveries and manage active orders.</p>
        </div>
        <Button size="sm" to="/medicines">
          <Pill size={15} /> Order medicines
        </Button>
      </div>

      {placed && (
        <div className="pop mt-6 flex items-start gap-3 rounded-2xl bg-night p-5 text-white">
          <CheckCircle2 className="mt-0.5 shrink-0 text-[#4fd1c5]" />
          <div>
            <p className="font-display text-lg font-bold">Order {placed} confirmed!</p>
            <p className="mt-0.5 text-sm text-white/75">
              Payment received. Our pharmacy team is preparing your items for dispatch.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-4">
        <ErrorNote>{error}</ErrorNote>
        <Notice>{notice}</Notice>

        {orders === null ? (
          <Spinner label="Loading your orders" />
        ) : orders.length === 0 ? (
          <Empty
            title="No medicine orders yet"
            hint="Browse our online pharmacy for genuine medicines, vitamins, and health devices."
            action={<Button to="/medicines">Explore pharmacy</Button>}
          />
        ) : (
          orders.map((o) => {
            const meta = STATUS_META[o.status] || STATUS_META.confirmed;
            const stepIdx = STEPS.findIndex((s) => s.key === o.status);
            const canCancel = ["pending_payment", "confirmed", "packed"].includes(o.status);
            return (
              <article key={o._id} className="rounded-3xl border border-line bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <Package size={17} className="text-brand" />
                      <span className="font-mono text-sm font-extrabold">{o.orderNumber}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.cls}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-mute">
                      Placed on {new Date(o.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                      {o.paymentStatus === "refunded" && " · Refunded"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-xl font-extrabold">{rupees(o.totalAmount)}</p>
                    <p className="text-xs capitalize text-ink-mute">{o.paymentStatus}</p>
                  </div>
                </div>

                {/* Progress Stepper for active paid orders */}
                {o.status !== "cancelled" && o.status !== "pending_payment" && (
                  <div className="my-5 grid grid-cols-4 gap-2">
                    {STEPS.map((s, i) => {
                      const done = i <= stepIdx;
                      return (
                        <div key={s.key} className="text-center">
                          <div className={`h-1.5 rounded-full transition-colors ${done ? "bg-brand" : "bg-line"}`} />
                          <p className={`mt-1.5 text-[11px] font-bold ${done ? "text-brand-deep" : "text-ink-mute"}`}>
                            {s.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <ul className="mt-3 space-y-2 text-sm">
                  {o.items.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-2 rounded-xl bg-paper px-3.5 py-2.5">
                      <span className="font-medium">
                        {item.name} <span className="text-xs text-ink-mute">× {item.quantity}</span>
                      </span>
                      <span className="font-semibold">{rupees(item.subtotal)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-ink-soft">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={13} className="text-brand" />
                    {o.shippingAddress.line1}, {o.shippingAddress.city} - {o.shippingAddress.pincode}
                  </span>
                  {o.status !== "cancelled" && o.status !== "delivered" && (
                    <span className="flex items-center gap-1.5 font-semibold text-brand-deep">
                      <Truck size={13} /> Est. delivery{" "}
                      {new Date(o.estimatedDelivery).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {o.status === "pending_payment" && (
                    <Button size="sm" to={`/medicine-orders/${o._id}/pay`}>
                      <CreditCard size={14} /> Complete payment
                    </Button>
                  )}
                  {canCancel && (
                    <Button size="sm" variant="danger" onClick={() => cancelOrder(o._id)}>
                      <XCircle size={14} /> Cancel order
                    </Button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
