import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Minus, Plus, ShoppingBag, ShieldAlert, Trash2, Truck, X } from "lucide-react";
import { FREE_DELIVERY_THRESHOLD, useCart } from "../context/Cart";
import { Button } from "./ui";
import { MedicineIllustration } from "./Graphics";
import { rupees } from "../lib/format";

export default function CartDrawer() {
  const {
    items,
    totalItems,
    itemsTotal,
    deliveryFee,
    grandTotal,
    hasRxItems,
    drawerOpen,
    setDrawerOpen,
    updateQty,
    removeItem,
  } = useCart();
  const nav = useNavigate();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - itemsTotal);
  const progressPct = Math.min(100, Math.round((itemsTotal / FREE_DELIVERY_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Pharmacy shopping cart">
      <div className="flex-1" onClick={() => setDrawerOpen(false)} />
      <aside className="drawer-in flex h-full w-full max-w-md flex-col border-l border-line bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-line bg-card px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint text-brand-deep">
              <ShoppingBag size={18} />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">Your Medicine Bag</h2>
              <p className="text-xs text-ink-mute">{totalItems} {totalItems === 1 ? "item" : "items"}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart"
            className="rounded-xl p-2 text-ink-soft transition hover:bg-paper hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-line bg-card/70 px-5 py-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-brand-deep">
                <Truck size={14} />
                {remainingForFree === 0
                  ? "Unlocked FREE doorstep delivery!"
                  : `Add ${rupees(remainingForFree)} more for free delivery`}
              </span>
              <span className="text-ink-mute">{progressPct}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="grid h-20 w-20 place-items-center rounded-3xl bg-mint text-brand-deep">
                <ShoppingBag size={34} />
              </div>
              <p className="mt-5 font-display text-xl font-bold">Your pharmacy bag is empty</p>
              <p className="mt-1.5 max-w-xs text-sm text-ink-mute">
                Browse doctor-verified medicines, vitamins, and home care devices.
              </p>
              <Button
                className="mt-6"
                onClick={() => {
                  setDrawerOpen(false);
                  nav("/medicines");
                }}
              >
                Browse pharmacy <ArrowRight size={15} />
              </Button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item._id}
                  className="flex gap-3.5 rounded-2xl border border-line bg-card p-3.5 transition hover:border-brand/50"
                >
                  <MedicineIllustration form={item.dosageForm} className="h-20 w-20 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold">{item.name}</p>
                        <p className="truncate text-xs text-ink-mute">
                          {item.brand}{item.packSize ? ` · ${item.packSize}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item._id)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-lg p-1 text-ink-mute transition hover:bg-danger-bg hover:text-danger-ink"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {item.requiresPrescription && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-warn-bg px-2 py-0.5 text-[10px] font-bold text-warn-ink">
                        Rx Required
                      </span>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-xl border border-line bg-paper p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item._id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="grid h-7 w-7 place-items-center rounded-lg text-ink-soft transition hover:bg-card hover:text-ink"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item._id, item.quantity + 1)}
                          disabled={item.quantity >= (item.stock || 20)}
                          aria-label="Increase quantity"
                          className="grid h-7 w-7 place-items-center rounded-lg text-ink-soft transition hover:bg-card hover:text-ink disabled:opacity-40"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-sm font-bold">
                          {rupees(item.discountPrice * item.quantity)}
                        </p>
                        {item.price > item.discountPrice && (
                          <p className="text-[11px] text-ink-mute line-through">
                            {rupees(item.price * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line bg-card p-5">
            {hasRxItems && (
              <p className="mb-3 flex items-start gap-2 rounded-xl bg-warn-bg px-3 py-2 text-xs text-warn-ink">
                <ShieldAlert size={15} className="mt-0.5 shrink-0" />
                One or more items require a doctor reference at checkout.
              </p>
            )}
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-soft">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-ink">{rupees(itemsTotal)}</dd>
              </div>
              <div className="flex justify-between text-ink-soft">
                <dt>Delivery</dt>
                <dd className="font-semibold text-brand-deep">
                  {deliveryFee === 0 ? "FREE" : rupees(deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-display text-base font-extrabold">
                <dt>Total</dt>
                <dd>{rupees(grandTotal)}</dd>
              </div>
            </dl>
            <Button
              size="lg"
              className="btn-shine mt-4 w-full"
              onClick={() => {
                setDrawerOpen(false);
                nav("/pharmacy/checkout");
              }}
            >
              Proceed to checkout <ArrowRight size={16} />
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
