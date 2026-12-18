import { Link } from "react-router-dom";
import { Minus, Plus, ShieldCheck, ShoppingBag, Star } from "lucide-react";
import { useCart } from "../context/Cart";
import { MedicineIllustration } from "./Graphics";
import { rupees } from "../lib/format";

export default function MedicineCard({ medicine: m }) {
  const { items, addItem, updateQty } = useCart();
  const inCart = items.find((i) => i._id === m._id);
  const price = Number(m.discountPrice ?? m.price);
  const mrp = Number(m.price);
  const pctOff = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const outOfStock = m.stock <= 0;

  return (
    <article className="lift group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card p-4 transition-all hover:border-brand/60">
      <Link to={`/medicines/${m._id}`} className="relative block">
        <MedicineIllustration form={m.dosageForm} className="h-40 w-full" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {m.badge && (
            <span className="rounded-full bg-night px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
              {m.badge}
            </span>
          )}
          {pctOff > 0 && (
            <span className="rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
              {pctOff}% OFF
            </span>
          )}
        </div>
        <span
          className={`absolute bottom-2.5 right-2.5 rounded-lg px-2 py-0.5 text-[10px] font-bold ${
            m.requiresPrescription
              ? "bg-warn-bg text-warn-ink"
              : "bg-mint text-brand-deep"
          }`}
        >
          {m.requiresPrescription ? "Rx" : "OTC"}
        </span>
      </Link>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-mute">
          <span className="truncate font-semibold text-brand-deep">{m.category}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-ink-soft">
            <Star size={11} className="fill-amber-400 text-amber-500" />
            {Number(m.rating || 4.7).toFixed(1)}
          </span>
        </div>

        <Link to={`/medicines/${m._id}`} className="mt-1.5 block">
          <h3 className="line-clamp-1 font-display text-base font-bold group-hover:text-brand-deep">
            {m.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-ink-mute">
            {m.brand} · {m.packSize || m.dosageForm}
          </p>
        </Link>

        {m.genericName && (
          <p className="mt-2 line-clamp-1 text-xs text-ink-soft">{m.genericName}</p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-line pt-3.5">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-xl font-extrabold">{rupees(price)}</span>
                {mrp > price && (
                  <span className="text-xs text-ink-mute line-through">{rupees(mrp)}</span>
                )}
              </div>
              <p className="flex items-center gap-1 text-[10px] text-ink-mute">
                <ShieldCheck size={11} className="text-brand" />
                {outOfStock ? "Out of stock" : `${m.stock} in stock`}
              </p>
            </div>

            {outOfStock ? (
              <span className="rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink-mute">
                Sold out
              </span>
            ) : inCart ? (
              <div className="inline-flex items-center rounded-xl border border-brand bg-mint/60 p-0.5">
                <button
                  type="button"
                  onClick={() => updateQty(m._id, inCart.quantity - 1)}
                  aria-label={`Decrease ${m.name} quantity`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-brand-deep transition hover:bg-card"
                >
                  <Minus size={14} />
                </button>
                <span className="w-7 text-center text-xs font-extrabold text-brand-deep">
                  {inCart.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQty(m._id, inCart.quantity + 1)}
                  disabled={inCart.quantity >= m.stock}
                  aria-label={`Increase ${m.name} quantity`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-brand-deep transition hover:bg-card disabled:opacity-40"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addItem(m, 1, false)}
                className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-night px-3.5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand active:scale-95"
              >
                <ShoppingBag size={14} /> Add
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
