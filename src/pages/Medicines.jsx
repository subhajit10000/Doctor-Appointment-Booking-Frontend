import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Pill, Search, ShieldCheck, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { api } from "../lib/api";
import { useCart } from "../context/Cart";
import MedicineCard from "../components/MedicineCard";
import { PharmacyBannerGraphic } from "../components/Graphics";
import { Button, Empty, ErrorNote, Spinner, inputCls } from "../components/ui";
import { rupees } from "../lib/format";

export default function Medicines() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const dosageForm = params.get("dosageForm") || "";
  const rx = params.get("rx") || "";
  const sort = params.get("sort") || "popular";

  const [text, setText] = useState(q);
  const [filters, setFilters] = useState({ categories: [], dosageForms: [] });
  const [medicines, setMedicines] = useState(null);
  const [error, setError] = useState("");
  const { totalItems, grandTotal, setDrawerOpen } = useCart();

  const setParam = (k, v) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    setParams(p, { replace: true });
  };

  useEffect(() => {
    api("/medicines/filters")
      .then(setFilters)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const qs = new URLSearchParams({
      ...(q && { q }),
      ...(category && { category }),
      ...(dosageForm && { dosageForm }),
      ...(rx && { rx }),
      sort,
    });
    let active = true;
    api(`/medicines?${qs}`)
      .then((d) => {
        if (!active) return;
        setError("");
        setMedicines(d);
      })
      .catch((e) => {
        if (!active) return;
        setError(e.message);
        setMedicines([]);
      });
    return () => {
      active = false;
    };
  }, [q, category, dosageForm, rx, sort]);

  return (
    <div>
      {/* Pharmacy Hero */}
      <section className="relative isolate overflow-hidden border-b border-line bg-night text-white">
        <div className="hero-grid absolute inset-0 -z-10" aria-hidden="true" />
        <div className="orb orb-a -left-24 -top-24 -z-10 h-80 w-80 bg-brand/45" aria-hidden="true" />
        <div className="orb orb-b -right-20 bottom-0 -z-10 h-80 w-80 bg-[#4fd1c5]/20" aria-hidden="true" />

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <p className="glass mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#8ff0e6]">
              <Pill size={13} /> MedPulse Online Pharmacy
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">
              Authentic medicines,{" "}
              <span className="text-shimmer">delivered to your door.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/75">
              Order doctor-recommended OTC essentials, chronic care refills, vitamins, and home health monitors with instant online payment.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setParam("q", text.trim());
              }}
              className="mt-7 flex max-w-xl flex-col gap-2 rounded-2xl bg-card p-2 shadow-2xl shadow-black/30 ring-4 ring-white/10 sm:flex-row"
            >
              <label className="flex flex-1 items-center gap-3 px-3">
                <Search size={18} className="text-ink-mute" />
                <span className="sr-only">Search medicines</span>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Search Dolo, Telma, Vitamin D3, Glucometer..."
                  className="w-full bg-transparent py-2.5 text-sm text-ink placeholder:text-ink-mute focus:outline-none"
                />
              </label>
              <Button type="submit" className="btn-shine">
                Search
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap gap-5 text-xs text-white/75">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#4fd1c5]" /> 100% genuine batch-verified
              </span>
              <span className="flex items-center gap-1.5">
                <Truck size={14} className="text-[#4fd1c5]" /> Free delivery above ₹499
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-[#4fd1c5]" /> Pay with Razorpay / UPI
              </span>
            </div>
          </div>

          <PharmacyBannerGraphic />
        </div>
      </section>

      {/* Catalog & Filters */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Category Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setParam("category", "")}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
              !category
                ? "border-brand bg-brand text-white shadow-xs"
                : "border-line bg-card text-ink-soft hover:border-brand/50"
            }`}
          >
            All Categories
          </button>
          {filters.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setParam("category", category === cat ? "" : cat)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                category === cat
                  ? "border-brand bg-brand text-white shadow-xs"
                  : "border-line bg-card text-ink-soft hover:border-brand/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Dosage form"
              className={`${inputCls} !w-auto !py-2`}
              value={dosageForm}
              onChange={(e) => setParam("dosageForm", e.target.value)}
            >
              <option value="">All forms</option>
              {filters.dosageForms.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>

            <select
              aria-label="Prescription type"
              className={`${inputCls} !w-auto !py-2`}
              value={rx}
              onChange={(e) => setParam("rx", e.target.value)}
            >
              <option value="">OTC & Rx</option>
              <option value="false">OTC (No prescription)</option>
              <option value="true">Prescription (Rx)</option>
            </select>

            <select
              aria-label="Sort medicines"
              className={`${inputCls} !w-auto !py-2`}
              value={sort}
              onChange={(e) => setParam("sort", e.target.value)}
            >
              <option value="popular">Most popular</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Top rated</option>
              <option value="name">Name (A–Z)</option>
            </select>

            {(q || category || dosageForm || rx) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setText("");
                  setParams({}, { replace: true });
                }}
              >
                Clear
              </Button>
            )}
          </div>

          {totalItems > 0 && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-mint px-4 py-2 text-xs font-bold text-brand-deep transition hover:bg-brand hover:text-white"
            >
              <ShoppingBag size={14} />
              View bag ({totalItems}) · {rupees(grandTotal)}
            </button>
          )}
        </div>

        {/* Grid */}
        <div className="mt-8">
          <ErrorNote>{error}</ErrorNote>
          {medicines === null ? (
            <Spinner label="Loading pharmacy catalog" />
          ) : medicines.length === 0 ? (
            <Empty
              title="No medicines match your filters"
              hint="Try clearing the search query or switching category."
              action={
                <Button
                  variant="ghost"
                  onClick={() => {
                    setText("");
                    setParams({}, { replace: true });
                  }}
                >
                  Show all medicines
                </Button>
              }
            />
          ) : (
            <>
              <p className="mb-4 text-sm text-ink-mute">
                Showing {medicines.length} {medicines.length === 1 ? "item" : "items"}
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {medicines.map((m) => (
                  <MedicineCard key={m._id} medicine={m} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
