import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldAlert,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/Auth";
import { useCart } from "../context/Cart";
import { useConfig } from "../lib/config";
import { Button, ErrorNote, Field, Spinner, inputCls } from "../components/ui";
import { MedicineIllustration } from "../components/Graphics";
import { rupees } from "../lib/format";

const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = resolve;
    s.onerror = () =>
      reject(new Error("Couldn't load the payment window. Check your connection and try again."));
    document.body.appendChild(s);
  });

export default function MedicineCheckout() {
  const { id: existingOrderId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const cfg = useConfig();
  const mode = cfg.paymentMode;
  const {
    items,
    itemsTotal,
    deliveryFee,
    grandTotal,
    hasRxItems,
    clearCart,
  } = useCart();

  const [order, setOrder] = useState(null);
  const [loadingOrder, setLoadingOrder] = useState(Boolean(existingOrderId));
  const [addr, setAddr] = useState({
    fullName: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
    phone: user?.phone || "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [prescriptionNote, setPrescriptionNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!existingOrderId) return;
    api(`/medicine-orders/${existingOrderId}`)
      .then((o) => {
        if (o.paymentStatus === "paid") return nav("/orders", { replace: true });
        setOrder(o);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingOrder(false));
  }, [existingOrderId, nav]);

  const setField = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });

  async function placeOrder(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await api("/medicine-orders", {
        method: "POST",
        body: {
          items: items.map((i) => ({ medicineId: i._id, quantity: i.quantity })),
          shippingAddress: addr,
          prescriptionNote,
        },
      });
      setOrder(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function pay(outcome = "success") {
    if (!order) return;
    setBusy(true);
    setError("");
    try {
      const payOrder = await api(`/medicine-orders/${order._id}/pay/order`, {
        method: "POST",
      });
      if (payOrder.mode === "demo") {
        const settled = await api(`/medicine-orders/${order._id}/pay/verify`, {
          method: "POST",
          body: { outcome },
        });
        if (!existingOrderId) clearCart();
        nav(`/orders?placed=${encodeURIComponent(settled.orderNumber)}`, { replace: true });
        return;
      }

      await loadRazorpay();
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: payOrder.keyId,
          amount: payOrder.amount,
          currency: payOrder.currency,
          order_id: payOrder.orderId,
          name: "MedPulse Pharmacy",
          description: `Order ${order.orderNumber}`,
          prefill: {
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
            email: user.email,
            contact: addr.phone || user.phone || "",
          },
          theme: { color: "#0f8b8d" },
          modal: {
            ondismiss: () =>
              reject(new Error("Payment window closed. Your order is saved—you can retry payment below.")),
          },
          handler: async (resp) => {
            try {
              const settled = await api(`/medicine-orders/${order._id}/pay/verify`, {
                method: "POST",
                body: resp,
              });
              if (!existingOrderId) clearCart();
              nav(`/orders?placed=${encodeURIComponent(settled.orderNumber)}`, { replace: true });
              resolve();
            } catch (err) {
              reject(err);
            }
          },
        });
        rzp.on("payment.failed", (r) =>
          reject(new Error(r.error?.description || "Payment failed. Try again.")),
        );
        rzp.open();
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loadingOrder) return <Spinner label="Loading order" />;

  if (!order && items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-mint text-brand-deep">
          <ShoppingBag size={28} />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold">Your pharmacy bag is empty</h1>
        <p className="mt-2 text-sm text-ink-soft">Add medicines or health devices before checking out.</p>
        <Button className="mt-6" to="/medicines">
          Browse pharmacy
        </Button>
      </div>
    );
  }

  const displayItems = order ? order.items : items;
  const displaySubtotal = order ? order.itemsTotal : itemsTotal;
  const displayDelivery = order ? order.deliveryFee : deliveryFee;
  const displayTotal = order ? order.totalAmount : grandTotal;
  const needsRx = order ? order.items.some((i) => i.requiresPrescription) : hasRxItems;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        to="/medicines"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft size={15} /> Continue shopping
      </Link>

      <h1 className="font-display text-3xl font-extrabold">
        {order ? `Pay for Order ${order.orderNumber}` : "Pharmacy Checkout"}
      </h1>
      <p className="mt-1 text-sm text-ink-soft">
        {order
          ? "Step 2 of 2: Complete your secure payment to dispatch your medicines."
          : "Step 1 of 2: Enter delivery details and verify prescription info if required."}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.9fr]">
        {/* Left: Address Form OR Payment Box */}
        <div>
          {!order ? (
            <form onSubmit={placeOrder} className="space-y-5 rounded-3xl border border-line bg-card p-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <MapPin size={19} className="text-brand" /> Delivery Address
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Recipient full name">
                  <input className={inputCls} required value={addr.fullName} onChange={setField("fullName")} />
                </Field>
                <Field label="Mobile number">
                  <input className={inputCls} required type="tel" value={addr.phone} onChange={setField("phone")} placeholder="+91 98765 43210" />
                </Field>
              </div>

              <Field label="Address line 1">
                <input className={inputCls} required value={addr.line1} onChange={setField("line1")} placeholder="House / Flat no., Building, Street" />
              </Field>
              <Field label="Landmark / Area (optional)">
                <input className={inputCls} value={addr.line2} onChange={setField("line2")} placeholder="Near Apollo Pharmacy, Sector 4" />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="City">
                  <input className={inputCls} required value={addr.city} onChange={setField("city")} />
                </Field>
                <Field label="State">
                  <input className={inputCls} required value={addr.state} onChange={setField("state")} />
                </Field>
                <Field label="PIN Code">
                  <input className={inputCls} required pattern="\d{5,6}" maxLength={6} value={addr.pincode} onChange={setField("pincode")} placeholder="560001" />
                </Field>
              </div>

              {needsRx && (
                <div className="rounded-2xl border border-warn-ink/25 bg-warn-bg p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-warn-ink">
                    <ShieldAlert size={16} /> Prescription Verification Required
                  </p>
                  <p className="mt-1 text-xs text-warn-ink/90">
                    Your bag includes Rx medication. Enter your prescribing doctor's name or MedPulse appointment reference.
                  </p>
                  <input
                    className={`${inputCls} mt-3`}
                    required
                    value={prescriptionNote}
                    onChange={(e) => setPrescriptionNote(e.target.value)}
                    placeholder="e.g. Prescribed by Dr. Ananya Rao (Visit #A12B)"
                  />
                </div>
              )}

              <ErrorNote>{error}</ErrorNote>
              <Button size="lg" type="submit" loading={busy} className="btn-shine w-full">
                Continue to payment · {rupees(displayTotal)}
              </Button>
            </form>
          ) : (
            <div className="modal-in space-y-5 rounded-3xl border border-line bg-card p-6">
              <div className="flex items-start justify-between gap-3 rounded-2xl bg-paper p-4 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">Delivering to</p>
                  <p className="mt-1 font-bold">{order.shippingAddress.fullName}</p>
                  <p className="text-ink-soft">
                    {order.shippingAddress.line1}
                    {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}
                  </p>
                  <p className="text-ink-soft">
                    {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                  </p>
                  <p className="mt-1 text-xs text-ink-mute">Phone: {order.shippingAddress.phone}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-xs font-bold text-brand-deep">
                  <CheckCircle2 size={13} /> Saved
                </span>
              </div>

              {mode === "demo" ? (
                <div className="rounded-2xl border border-dashed border-brand/40 bg-mint px-4 py-3 text-sm text-brand-deep">
                  <b>Demo payment mode.</b> Click Pay below to simulate an instant successful pharmacy payment.
                </div>
              ) : mode === "unavailable" ? (
                <ErrorNote>Online payments aren't configured on the server yet.</ErrorNote>
              ) : (
                <p className="flex items-start gap-2 text-sm text-ink-soft">
                  <CreditCard size={18} className="mt-0.5 shrink-0 text-brand" />
                  Pay securely via Razorpay using UPI, Credit/Debit Card, or Net Banking.
                </p>
              )}

              <ErrorNote>{error}</ErrorNote>

              <Button
                size="lg"
                className="btn-shine w-full"
                loading={busy}
                disabled={mode === "unavailable"}
                onClick={() => pay("success")}
              >
                <Lock size={16} /> Pay {rupees(displayTotal)}
              </Button>

              {mode === "demo" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => pay("fail")}
                  className="w-full text-center text-xs font-semibold text-ink-mute hover:text-ink"
                >
                  Simulate declined payment
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <aside className="self-start rounded-3xl border border-line bg-card p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-bold">Order Summary</h2>
          <ul className="mt-4 divide-y divide-line">
            {displayItems.map((item, idx) => {
              const unit = order ? item.unitPrice : item.discountPrice;
              const sub = order ? item.subtotal : unit * item.quantity;
              return (
                <li key={item.medicine || item._id || idx} className="flex items-center gap-3 py-3">
                  <MedicineIllustration form={item.dosageForm} className="h-14 w-14 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.name}</p>
                    <p className="text-xs text-ink-mute">
                      Qty {item.quantity} × {rupees(unit)}
                    </p>
                  </div>
                  <p className="font-display text-sm font-bold">{rupees(sub)}</p>
                </li>
              );
            })}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-ink-soft">
              <dt>Items total</dt>
              <dd className="font-semibold text-ink">{rupees(displaySubtotal)}</dd>
            </div>
            <div className="flex justify-between text-ink-soft">
              <dt className="flex items-center gap-1.5">
                <Truck size={14} className="text-brand" /> Delivery fee
              </dt>
              <dd className="font-semibold text-brand-deep">
                {displayDelivery === 0 ? "FREE" : rupees(displayDelivery)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 font-display text-xl font-extrabold">
              <dt>Total payable</dt>
              <dd>{rupees(displayTotal)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
