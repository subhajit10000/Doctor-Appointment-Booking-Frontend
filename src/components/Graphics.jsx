import { ShieldCheck, Sparkles, Truck } from "lucide-react";

const FORM_THEMES = {
  Tablet: { bg: "from-teal-500/15 via-cyan-500/10 to-emerald-500/15", stroke: "#0f8b8d", accent: "#4fd1c5" },
  Capsule: { bg: "from-indigo-500/15 via-violet-500/10 to-sky-500/15", stroke: "#6366f1", accent: "#a5b4fc" },
  Syrup: { bg: "from-amber-500/15 via-orange-500/10 to-rose-500/15", stroke: "#d97706", accent: "#fcd34d" },
  Cream: { bg: "from-pink-500/15 via-rose-500/10 to-fuchsia-500/15", stroke: "#db2777", accent: "#f9a8d4" },
  Drops: { bg: "from-sky-500/15 via-blue-500/10 to-cyan-500/15", stroke: "#0284c7", accent: "#7dd3fc" },
  Inhaler: { bg: "from-emerald-500/15 via-teal-500/10 to-sky-500/15", stroke: "#059669", accent: "#6ee7b7" },
  Powder: { bg: "from-lime-500/15 via-emerald-500/10 to-teal-500/15", stroke: "#16a34a", accent: "#86efac" },
  Device: { bg: "from-slate-500/15 via-cyan-500/10 to-indigo-500/15", stroke: "#0f8b8d", accent: "#38bdf8" },
};

export function MedicineIllustration({ form = "Tablet", className = "" }) {
  const t = FORM_THEMES[form] || FORM_THEMES.Tablet;
  return (
    <div
      className={`relative grid place-items-center overflow-hidden rounded-2xl bg-gradient-to-br ${t.bg} border border-line/60 ${className}`}
      aria-hidden="true"
    >
      <div className="dot-pattern absolute inset-0 opacity-50" />
      <svg viewBox="0 0 120 96" className="relative h-20 w-24 drop-shadow-sm transition-transform duration-300 group-hover:scale-105">
        {form === "Tablet" && (
          <g>
            <rect x="22" y="14" width="76" height="68" rx="12" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2.5" />
            <rect x="30" y="22" width="60" height="52" rx="8" fill={t.accent} fillOpacity="0.16" />
            {[38, 60, 82].map((cx) =>
              [34, 58].map((cy) => (
                <g key={`${cx}-${cy}`}>
                  <circle cx={cx} cy={cy} r="7.5" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2" />
                  <line x1={cx - 4} y1={cy} x2={cx + 4} y2={cy} stroke={t.stroke} strokeWidth="1.5" strokeLinecap="round" />
                </g>
              )),
            )}
          </g>
        )}
        {form === "Capsule" && (
          <g transform="rotate(-18 60 48)">
            <rect x="24" y="34" width="72" height="28" rx="14" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2.5" />
            <path d="M60 34H82C89.732 34 96 40.268 96 48C96 55.732 89.732 62 82 62H60V34Z" fill={t.stroke} />
            <line x1="34" y1="42" x2="50" y2="42" stroke={t.accent} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {form === "Syrup" && (
          <g>
            <rect x="47" y="10" width="26" height="10" rx="3" fill={t.stroke} />
            <path d="M44 20H76L82 34V78C82 82 79 86 74 86H46C41 86 38 82 38 78V34L44 20Z" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2.5" />
            <rect x="43" y="42" width="34" height="26" rx="4" fill={t.accent} fillOpacity="0.35" stroke={t.stroke} strokeWidth="1.5" />
            <path d="M60 49V61M54 55H66" stroke={t.stroke} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {form === "Cream" && (
          <g>
            <path d="M32 22L86 14L90 54L36 62Z" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="20" y="34" width="14" height="18" rx="3" fill={t.stroke} transform="rotate(-8 27 43)" />
            <path d="M48 30L74 26M50 40L72 37" stroke={t.accent} strokeWidth="3" strokeLinecap="round" />
            <path d="M30 74C45 68 70 82 90 72" fill="none" stroke={t.stroke} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
        {form === "Drops" && (
          <g>
            <path d="M55 12H65L68 24H52L55 12Z" fill={t.stroke} />
            <rect x="43" y="24" width="34" height="58" rx="10" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2.5" />
            <path d="M60 40C60 40 70 53 70 60C70 65.5 65.5 70 60 70C54.5 70 50 65.5 50 60C50 53 60 40 60 40Z" fill={t.accent} stroke={t.stroke} strokeWidth="2" />
          </g>
        )}
        {form === "Inhaler" && (
          <g>
            <path d="M44 16H68V56L84 62V78H44V16Z" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="49" y="10" width="14" height="12" rx="3" fill={t.stroke} />
            <circle cx="56" cy="40" r="7" fill={t.accent} fillOpacity="0.5" stroke={t.stroke} strokeWidth="2" />
          </g>
        )}
        {form === "Powder" && (
          <g>
            <rect x="28" y="14" width="64" height="68" rx="8" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2.5" />
            <line x1="28" y1="26" x2="92" y2="26" stroke={t.stroke} strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="60" cy="52" r="14" fill={t.accent} fillOpacity="0.35" stroke={t.stroke} strokeWidth="2" />
            <path d="M54 52L58 56L67 47" fill="none" stroke={t.stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {form === "Device" && (
          <g>
            <rect x="26" y="16" width="68" height="64" rx="12" fill="var(--color-card)" stroke={t.stroke} strokeWidth="2.5" />
            <rect x="35" y="25" width="50" height="28" rx="6" fill={t.accent} fillOpacity="0.28" stroke={t.stroke} strokeWidth="1.5" />
            <path d="M40 41H48L53 31L59 47L64 38H79" fill="none" stroke={t.stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="60" cy="66" r="5" fill={t.stroke} />
          </g>
        )}
      </svg>
    </div>
  );
}

export function PharmacyBannerGraphic() {
  return (
    <div className="relative mx-auto hidden w-full max-w-sm lg:block" aria-hidden="true">
      <div className="float-slow glass rounded-3xl p-6 shadow-2xl shadow-black/25">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#8ff0e6]">
            <Sparkles size={13} /> 100% Authentic Pharmacy
          </span>
          <span className="text-xs font-semibold text-white/60">24h Dispatch</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            ["Free Delivery", "Orders ₹499+"],
            ["Doctor Verified", "Licensed Labs"],
            ["Rx Support", "Prescription Safe"],
            ["Instant Pay", "UPI · Cards"],
          ].map(([t, s]) => (
            <div key={t} className="rounded-2xl bg-white/10 p-3.5">
              <p className="font-display text-sm font-bold text-white">{t}</p>
              <p className="mt-0.5 text-xs text-white/65">{s}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#4fd1c5]/15 px-4 py-3 text-xs text-[#b8fff6]">
          <span className="flex items-center gap-2 font-semibold">
            <Truck size={15} /> Doorstep delivery in 1–2 days
          </span>
          <ShieldCheck size={16} />
        </div>
      </div>
    </div>
  );
}
