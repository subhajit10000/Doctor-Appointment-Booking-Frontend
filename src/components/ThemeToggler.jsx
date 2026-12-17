import { useEffect, useRef, useState } from "react";
import { Check, Laptop, Moon, Palette, Sun } from "lucide-react";
import { ACCENTS, useTheme } from "../lib/theme";

const MODES = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "Auto", icon: Laptop },
];

export default function ThemeToggler({ className = "" }) {
  const { mode, dark, accent, setMode, setAccent } = useTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const ActiveIcon = mode === "system" ? Laptop : dark ? Moon : Sun;
  const activeAccent = ACCENTS.find((a) => a.id === accent) || ACCENTS[0];

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Customize appearance and theme"
        title="Theme & accent studio"
        className="group flex items-center gap-2 rounded-xl border border-line bg-card px-2.5 py-2 text-xs font-semibold text-ink-soft shadow-xs transition-all duration-200 hover:border-brand hover:text-brand-deep active:scale-95"
      >
        <span className="relative grid h-5 w-5 place-items-center overflow-hidden rounded-lg bg-mint text-brand-deep transition-transform duration-300 group-hover:rotate-12">
          <ActiveIcon size={14} />
        </span>
        <span className="hidden sm:inline capitalize">{mode}</span>
        <span
          className="h-2.5 w-2.5 rounded-full ring-2 ring-card transition-transform duration-200 group-hover:scale-110"
          style={{ backgroundColor: activeAccent.swatch }}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Theme settings"
          className="modal-in glass-surface absolute right-0 top-full z-50 mt-2.5 w-64 rounded-2xl border border-line p-4 shadow-2xl shadow-black/15"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-mute">
              <Palette size={13} className="text-brand" /> Theme Studio
            </span>
            <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-brand-deep">
              {dark ? "Dark" : "Light"} active
            </span>
          </div>

          <p className="mt-3 text-xs font-semibold text-ink-soft">Mode</p>
          <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-line bg-paper p-1">
            {MODES.map(({ id, label, icon: Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={(e) => setMode(id, e)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? "bg-brand text-white shadow-sm"
                      : "text-ink-soft hover:bg-card hover:text-ink"
                  }`}
                >
                  <Icon size={13} />
                  {label}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-xs font-semibold text-ink-soft">Accent Palette</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ACCENTS.map((a) => {
              const selected = accent === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAccent(a.id)}
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition-all duration-200 ${
                    selected
                      ? "border-brand bg-mint/70 text-brand-deep"
                      : "border-line bg-card text-ink-soft hover:border-brand/50 hover:text-ink"
                  }`}
                >
                  <span
                    className="grid h-4 w-4 shrink-0 place-items-center rounded-full text-white shadow-xs"
                    style={{ backgroundColor: a.swatch }}
                  >
                    {selected && <Check size={10} strokeWidth={3} />}
                  </span>
                  <span className="truncate">{a.label.split(" ")[1] || a.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
