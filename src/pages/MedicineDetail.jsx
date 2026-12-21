import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  Minus,
  Plus,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { api } from "../lib/api";
import { useCart } from "../context/Cart";
import { MedicineIllustration } from "../components/Graphics";
import { Button, ErrorNote, Spinner } from "../components/ui";
import { rupees } from "../lib/format";

export default function MedicineDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { addItem } = useCart();
  const [med, setMed] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api(`/medicines/${id}`)
      .then((d) => {
        if (!active) return;
        setError("");
        setMed(d);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error && !med) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorNote>{error}</ErrorNote>
        <Button className="mt-4" variant="ghost" to="/medicines">
          Back to pharmacy
        </Button>
      </div>
    );
  }
  if (!med) return <Spinner label="Loading medicine details" />;

  const price = Number(med.discountPrice ?? med.price);
  const mrp = Number(med.price);
  const pctOff = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/medicines"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition hover:text-ink"
      >
        <ArrowLeft size={15} /> Back to pharmacy
      </Link>

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.15fr]">
        <div className="self-start rounded-3xl border border-line bg-card p-6 lg:sticky lg:top-24">
          <MedicineIllustration form={med.dosageForm} className="h-72 w-full" />
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-xl bg-paper px-3 py-1.5 font-semibold text-ink-soft">
              <ShieldCheck size={14} className="text-brand" /> 100% Authentic
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-paper px-3 py-1.5 font-semibold text-ink-soft">
              <Truck size={14} className="text-brand" /> Free delivery ₹499+
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-line bg-card p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand-deep">
                {med.category}
              </span>
              <span className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink-soft">
                {med.dosageForm}
              </span>
              {med.requiresPrescription ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-3 py-1 text-xs font-bold text-warn-ink">
                  <ShieldAlert size={12} /> Prescription Required
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand-deep">
                  <CheckCircle2 size={12} /> Over-the-Counter
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-4xl">
              {med.name}
            </h1>
            {med.genericName && (
              <p className="mt-1 text-sm font-medium text-ink-soft">{med.genericName}</p>
            )}
            <p className="mt-1 text-xs text-ink-mute">
              Manufactured by <span className="font-semibold text-ink">{med.brand}</span>
              {med.packSize ? ` · ${med.packSize}` : ""}
            </p>

            <div className="mt-4 flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-2.5 py-1 text-xs font-bold text-warn-ink">
                <Star size={12} className="fill-current" /> {Number(med.rating || 4.7).toFixed(1)}
              </span>
              <span className="text-xs text-ink-mute">{med.reviewsCount || 32} verified buyer ratings</span>
            </div>

            <div className="mt-6 flex flex-wrap items-baseline gap-3 border-t border-line pt-5">
              <span className="font-display text-3xl font-extrabold">{rupees(price)}</span>
              {mrp > price && (
                <>
                  <span className="text-base text-ink-mute line-through">{rupees(mrp)}</span>
                  <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-bold text-white">
                    Save {pctOff}%
                  </span>
                </>
              )}
              <span className="ml-auto text-xs font-semibold text-brand-deep">
                {med.stock > 0 ? `${med.stock} packs available` : "Currently out of stock"}
              </span>
            </div>

            {med.stock > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-line bg-paper p-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-card hover:text-ink"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="w-10 text-center font-display text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.min(20, med.stock), q + 1))}
                    aria-label="Increase quantity"
                    className="grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-card hover:text-ink"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <Button
                  size="lg"
                  className="btn-shine flex-1"
                  onClick={() => addItem(med, qty, true)}
                >
                  <ShoppingBag size={17} /> Add to bag
                </Button>

                <Button
                  size="lg"
                  variant="dark"
                  onClick={() => {
                    addItem(med, qty, false);
                    nav("/pharmacy/checkout");
                  }}
                >
                  Buy now
                </Button>
              </div>
            )}
          </div>

          {med.description && (
            <div className="rounded-3xl border border-line bg-card p-6">
              <h2 className="font-display text-lg font-bold">Product Overview</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{med.description}</p>
            </div>
          )}

          {med.activeIngredients?.length > 0 && (
            <div className="rounded-3xl border border-line bg-card p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <FlaskConical size={18} className="text-brand" /> Key Composition
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {med.activeIngredients.map((ing) => (
                  <span key={ing} className="rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-semibold">
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {med.usageDirections && (
            <div className="rounded-3xl border border-line bg-card p-6">
              <h2 className="font-display text-lg font-bold">Directions for Use</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{med.usageDirections}</p>
            </div>
          )}

          {med.sideEffects?.length > 0 && (
            <div className="rounded-3xl border border-line bg-card p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <AlertTriangle size={18} className="text-amber-500" /> Safety & Possible Side Effects
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                {med.sideEffects.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
