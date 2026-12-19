import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  GraduationCap,
  HeartPulse,
  Languages,
  MapPin,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/Auth";
import { useConfig } from "../lib/config";
import { Avatar, Button, ErrorNote, Notice, Spinner, inputCls } from "../components/ui";
import {
  addDays,
  clinicToday,
  longDate,
  parseDay,
  rupees,
  time12,
  DAYS,
} from "../lib/format";

const PERIODS = [
  ["Morning", 0, 12],
  ["Afternoon", 12, 17],
  ["Evening", 17, 24],
];

const PORTFOLIO_TABS = [
  { id: "overview", label: "Overview & Hours", icon: Stethoscope },
  { id: "credentials", label: "Education & Awards", icon: GraduationCap },
  { id: "reviews", label: "Patient Reviews", icon: Star },
];

export default function DoctorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const cfg = useConfig();
  const nav = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [tab, setTab] = useState("overview");
  const [calendar, setCalendar] = useState([]);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null);
  const [slot, setSlot] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Review form state
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revBusy, setRevBusy] = useState(false);
  const [revMsg, setRevMsg] = useState("");
  const [revErr, setRevErr] = useState("");

  const latest = useRef("");

  useEffect(() => {
    api(`/doctors/${id}`)
      .then(setDoctor)
      .catch((e) => setError(e.message));
    api(`/doctors/${id}/calendar`)
      .then((cal) => {
        setCalendar(cal);
        setDate((cal.find((d) => d.open > 0) || cal[0])?.date || "");
      })
      .catch(() => {
        const today = clinicToday();
        const cal = Array.from({ length: 31 }, (_, i) => ({
          date: addDays(today, i),
          open: null,
        }));
        setCalendar(cal);
        setDate(today);
      });
  }, [id]);

  const loadSlots = (d = date) => {
    latest.current = d;
    if (!d) {
      setSlots([]);
      return;
    }
    setSlots(null);
    api(`/doctors/${id}/slots?date=${d}`)
      .then((r) => {
        if (latest.current === d) setSlots(r.slots);
      })
      .catch((e) => {
        if (latest.current === d) {
          setError(e.message);
          setSlots([]);
        }
      });
  };

  useEffect(() => {
    setSlot(null);
    loadSlots();
  }, [id, date]); // eslint-disable-line react-hooks/exhaustive-deps

  const grouped = useMemo(
    () =>
      (slots || []).reduce((acc, s) => {
        const h = Number(s.startTime.slice(0, 2));
        const p = PERIODS.find(([, a, b]) => h >= a && h < b)[0];
        (acc[p] ||= []).push(s);
        return acc;
      }, {}),
    [slots],
  );

  const weeklyGrid = useMemo(() => {
    const map = new Map();
    for (const w of doctor?.availability || []) {
      if (!map.has(w.day)) map.set(w.day, []);
      map.get(w.day).push(`${time12(w.start)} – ${time12(w.end)}`);
    }
    return [1, 2, 3, 4, 5, 6, 0].map((d) => ({
      day: DAYS[d],
      windows: map.get(d) || [],
    }));
  }, [doctor]);

  async function book() {
    if (!user) {
      nav("/login", { state: { from: `/doctors/${id}` } });
      return;
    }
    setBusy(true);
    setError("");
    try {
      const a = await api("/appointments", {
        method: "POST",
        body: { doctorId: id, date, startTime: slot.startTime, reason },
      });
      nav(`/checkout/${a._id}`);
    } catch (e) {
      setError(e.message);
      if (e.status === 409) {
        setSlot(null);
        loadSlots();
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    setRevBusy(true);
    setRevErr("");
    setRevMsg("");
    try {
      const updated = await api(`/doctors/${id}/reviews`, {
        method: "POST",
        body: { rating: revRating, comment: revComment },
      });
      setDoctor(updated);
      setRevComment("");
      setRevMsg("Your review has been published to this doctor's portfolio.");
    } catch (err) {
      setRevErr(err.message);
    } finally {
      setRevBusy(false);
    }
  }

  if (error && !doctor)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorNote>{error}</ErrorNote>
        <Button className="mt-4" variant="ghost" to="/doctors">
          Back to doctors
        </Button>
      </div>
    );
  if (!doctor) return <Spinner />;

  const reviews = doctor.patientReviews || [];
  const ratingVal = Number(doctor.rating || 4.8).toFixed(1);
  const reviewCount = doctor.reviewsCount || reviews.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/doctors"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition hover:text-ink"
        >
          <ArrowLeft size={15} /> All doctors
        </Link>
        <a
          href="#book-panel"
          className="inline-flex items-center gap-1.5 rounded-xl bg-mint px-3.5 py-2 text-xs font-bold text-brand-deep lg:hidden"
        >
          <CalendarClock size={14} /> Jump to booking
        </a>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]">
        {/* ---------------- Doctor Portfolio ---------------- */}
        <section className="space-y-6">
          {/* Hero Portfolio Card */}
          <div className="relative overflow-hidden rounded-3xl border border-line bg-card p-6 shadow-xs sm:p-7">
            <div className="dot-pattern pointer-events-none absolute right-0 top-0 h-40 w-40 opacity-50" aria-hidden="true" />
            <div className="relative flex flex-col items-start gap-5 sm:flex-row">
              <div className="relative shrink-0">
                <Avatar doctor={doctor} size={104} rounded="rounded-3xl" />
                <span
                  title="Verified Medical Practitioner"
                  className="absolute -bottom-1.5 -right-1.5 flex items-center gap-1 rounded-full border-2 border-card bg-brand px-2 py-0.5 text-[10px] font-bold text-white shadow-sm"
                >
                  <ShieldCheck size={12} /> Verified
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand-deep">
                    {doctor.specialization}
                  </span>
                  {(doctor.consultationModes || ["In-Clinic"]).map((m) => (
                    <span
                      key={m}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink-soft"
                    >
                      {m === "Video" ? <Video size={12} className="text-brand" /> : <MapPin size={12} className="text-brand" />}
                      {m}
                    </span>
                  ))}
                </div>

                <h1 className="mt-2.5 break-words font-display text-2xl font-extrabold sm:text-4xl">
                  {doctor.name}
                </h1>
                {doctor.qualification && (
                  <p className="mt-1 text-sm font-semibold text-ink-soft">{doctor.qualification}</p>
                )}
                {doctor.tagline && (
                  <p className="mt-2 text-sm italic text-ink-mute">“{doctor.tagline}”</p>
                )}

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-ink-soft">
                  {(doctor.clinic || doctor.city) && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-brand" />
                      {[doctor.clinic, doctor.city].filter(Boolean).join(", ")}
                    </span>
                  )}
                  {doctor.languages?.length > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <Languages size={14} className="text-brand" />
                      {doctor.languages.join(", ")}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Portfolio Stats Strip */}
            <div className="relative mt-6 grid grid-cols-2 gap-3 border-t border-line pt-5 sm:grid-cols-4">
              <div className="rounded-2xl bg-paper p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-mute">
                  <Star size={13} className="fill-amber-400 text-amber-500" /> Rating
                </p>
                <p className="mt-1 font-display text-xl font-extrabold">
                  {ratingVal} <span className="text-xs font-normal text-ink-mute">({reviewCount})</span>
                </p>
              </div>
              <div className="rounded-2xl bg-paper p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-mute">
                  <Briefcase size={13} className="text-brand" /> Experience
                </p>
                <p className="mt-1 font-display text-xl font-extrabold">{doctor.experienceYears}+ yrs</p>
              </div>
              <div className="rounded-2xl bg-paper p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-mute">
                  <Users size={13} className="text-brand" /> Patients
                </p>
                <p className="mt-1 font-display text-xl font-extrabold">
                  {Number(doctor.patientsTreated || 1200).toLocaleString("en-IN")}+
                </p>
              </div>
              <div className="rounded-2xl bg-paper p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-mute">
                  <Clock size={13} className="text-brand" /> Visit length
                </p>
                <p className="mt-1 font-display text-xl font-extrabold">{doctor.slotMinutes} min</p>
              </div>
            </div>
          </div>

          {/* Portfolio Section Tabs */}
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-card p-1.5" role="tablist" aria-label="Doctor portfolio sections">
            {PORTFOLIO_TABS.map(({ id: tid, label, icon: Icon }) => {
              const active = tab === tid;
              return (
                <button
                  key={tid}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(tid)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                    active
                      ? "bg-night text-white shadow-sm"
                      : "text-ink-soft hover:bg-paper hover:text-ink"
                  }`}
                >
                  <Icon size={15} />
                  <span>{label}</span>
                  {tid === "reviews" && reviewCount > 0 && (
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-white/20 text-white" : "bg-mint text-brand-deep"}`}>
                      {reviewCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Overview & Hours */}
          {tab === "overview" && (
            <div className="modal-in space-y-6">
              {doctor.about && (
                <div className="rounded-3xl border border-line bg-card p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                    <HeartPulse size={19} className="text-brand" /> Clinical Philosophy & Bio
                  </h2>
                  <p className="mt-3 leading-relaxed text-ink-soft">{doctor.about}</p>
                </div>
              )}

              {doctor.specialtiesAndProcedures?.length > 0 && (
                <div className="rounded-3xl border border-line bg-card p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                    <Sparkles size={19} className="text-brand" /> Procedures & Focus Areas
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {doctor.specialtiesAndProcedures.map((proc) => (
                      <span
                        key={proc}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-brand/60 hover:bg-mint/40"
                      >
                        <CheckCircle2 size={13} className="text-brand" />
                        {proc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-3xl border border-line bg-card p-6">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                  <Clock size={19} className="text-brand" /> Weekly Consultation Schedule
                </h2>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {weeklyGrid.map(({ day, windows }) => (
                    <div
                      key={day}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-xs ${
                        windows.length > 0
                          ? "border-line bg-paper"
                          : "border-dashed border-line/70 bg-transparent opacity-60"
                      }`}
                    >
                      <span className="font-display text-sm font-bold">{day}</span>
                      <span className="text-right font-semibold text-ink-soft">
                        {windows.length > 0 ? windows.join(", ") : "Closed"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Education & Credentials */}
          {tab === "credentials" && (
            <div className="modal-in space-y-6">
              <div className="rounded-3xl border border-line bg-card p-6">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                  <GraduationCap size={20} className="text-brand" /> Education & Medical Training
                </h2>
                {doctor.education?.length > 0 ? (
                  <ol className="mt-5 space-y-4 border-l-2 border-brand/30 pl-5">
                    {doctor.education.map((edu, idx) => (
                      <li key={idx} className="relative">
                        <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-card bg-brand" />
                        <p className="font-display text-base font-bold">{edu.degree}</p>
                        <p className="text-sm text-ink-soft">{edu.institution}</p>
                        {edu.year && <p className="mt-0.5 text-xs font-semibold text-brand-deep">Class of {edu.year}</p>}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-3 text-sm text-ink-soft">{doctor.qualification || "Board-certified specialist."}</p>
                )}
              </div>

              {doctor.certifications?.length > 0 && (
                <div className="rounded-3xl border border-line bg-card p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                    <BadgeCheck size={20} className="text-brand" /> Fellowships & Certifications
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {doctor.certifications.map((c) => (
                      <li key={c} className="flex items-start gap-2.5 rounded-2xl bg-paper px-4 py-3 text-sm font-medium">
                        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {doctor.awards?.length > 0 && (
                <div className="rounded-3xl border border-line bg-card p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                    <Award size={20} className="text-brand" /> Honors & Recognition
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {doctor.awards.map((a, i) => (
                      <div key={i} className="rounded-2xl border border-line bg-paper p-4">
                        <span className="inline-block rounded-full bg-warn-bg px-2.5 py-0.5 text-[11px] font-bold text-warn-ink">
                          {a.year || "Honoree"}
                        </span>
                        <p className="mt-2 font-display text-sm font-bold">{a.title}</p>
                        {a.issuer && <p className="mt-0.5 text-xs text-ink-mute">{a.issuer}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {doctor.publications?.length > 0 && (
                <div className="rounded-3xl border border-line bg-card p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                    <BookOpen size={19} className="text-brand" /> Selected Publications
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {doctor.publications.map((p, i) => (
                      <li key={i} className="rounded-2xl border border-line bg-paper p-4 text-sm">
                        <p className="font-semibold">{p.title}</p>
                        <p className="mt-1 text-xs text-ink-mute">
                          {[p.journal, p.year].filter(Boolean).join(" · ")}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Patient Reviews */}
          {tab === "reviews" && (
            <div className="modal-in space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-card p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">Verified Patient Score</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-extrabold">{ratingVal}</span>
                    <span className="text-sm text-ink-mute">out of 5 ({reviewCount} reviews)</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={20} className={n <= Math.round(Number(ratingVal)) ? "fill-current" : "opacity-30"} />
                  ))}
                </div>
              </div>

              {reviews.length > 0 ? (
                <div className="space-y-3">
                  {reviews.map((r, i) => (
                    <article key={r._id || i} className="rounded-2xl border border-line bg-card p-5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-mint text-xs font-bold text-brand-deep">
                            {(r.patientName || "P")[0]}
                          </span>
                          <div>
                            <p className="text-sm font-bold">{r.patientName}</p>
                            {r.verified && (
                              <p className="flex items-center gap-1 text-[11px] font-semibold text-brand-deep">
                                <BadgeCheck size={12} /> Verified Patient
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star key={n} size={13} className={n <= r.rating ? "fill-current" : "opacity-25"} />
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-ink-soft">“{r.comment}”</p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-line bg-card p-8 text-center text-sm text-ink-mute">
                  No patient reviews yet. Be the first to share your experience!
                </div>
              )}

              {/* Submit Review */}
              <div className="rounded-3xl border border-line bg-card p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                  <MessageSquarePlus size={18} className="text-brand" /> Share your experience
                </h3>
                {user ? (
                  <form onSubmit={submitReview} className="mt-4 space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-ink-soft">Your rating</p>
                      <div className="mt-1.5 flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setRevRating(n)}
                            aria-label={`Rate ${n} stars`}
                            className={`rounded-xl border p-2 transition ${
                              n <= revRating
                                ? "border-amber-400 bg-warn-bg text-amber-500"
                                : "border-line bg-paper text-ink-mute"
                            }`}
                          >
                            <Star size={16} className={n <= revRating ? "fill-current" : ""} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      className={`${inputCls} resize-none`}
                      rows={3}
                      maxLength={600}
                      required
                      placeholder="How was your consultation with this doctor?"
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                    />
                    <ErrorNote>{revErr}</ErrorNote>
                    <Notice>{revMsg}</Notice>
                    <Button type="submit" size="sm" loading={revBusy}>
                      Publish review
                    </Button>
                  </form>
                ) : (
                  <p className="mt-2 text-sm text-ink-soft">
                    <Link to="/login" state={{ from: `/doctors/${id}` }} className="font-semibold text-brand-deep underline">
                      Sign in
                    </Link>{" "}
                    to publish a review after reviewing this doctor's portfolio.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* ---------------- Booking Sidebar ---------------- */}
        <aside id="book-panel" className="self-start overflow-hidden rounded-3xl border border-line bg-card shadow-lg shadow-brand/5 lg:sticky lg:top-24">
          <div className="bg-night px-6 py-5 text-white">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#4fd1c5]">
                  Live Slot Reservation
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold">
                  Book an appointment
                </h2>
              </div>
              <p className="text-right">
                <span className="font-display text-2xl font-extrabold text-[#4fd1c5]">
                  {rupees(doctor.fee)}
                </span>
                <span className="block text-[11px] text-white/65">per visit</span>
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-sm font-semibold">1. Choose a date</p>
            {calendar.length === 0 ? (
              <Spinner label="Loading dates" />
            ) : (
              <div
                className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-2"
                role="listbox"
                aria-label="Dates"
              >
                {calendar.map((c) => {
                  const d = parseDay(c.date);
                  const selected = c.date === date;
                  const off = c.open === 0;
                  const unknown = c.open === null;
                  return (
                    <button
                      key={c.date}
                      role="option"
                      aria-selected={selected}
                      disabled={off}
                      onClick={() => setDate(c.date)}
                      className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border px-2 py-2.5 text-center transition-all ${
                        selected
                          ? "border-brand bg-brand text-white shadow-md shadow-brand/25"
                          : off
                            ? "border-line bg-paper text-ink-mute/50"
                            : "border-line bg-card hover:border-brand"
                      }`}
                    >
                      <span className="text-xs font-semibold">{DAYS[d.getDay()]}</span>
                      <span className="font-display text-xl font-bold leading-tight">{d.getDate()}</span>
                      <span className="text-[10px] font-semibold">
                        {d.toLocaleDateString("en-IN", { month: "short" })}
                      </span>
                      <span className={`mt-1 text-[10px] ${selected ? "text-white/85" : off ? "" : "text-brand-deep"}`}>
                        {off ? "Full" : unknown ? "" : `${c.open} open`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {date && (
              <p className="mt-4 text-sm font-semibold">
                2. Choose a time{" "}
                <span className="font-normal text-ink-mute">on {longDate(date)}</span>
              </p>
            )}
            {!date && calendar.length > 0 ? (
              <p className="mt-3 rounded-xl bg-paper px-4 py-6 text-center text-sm text-ink-mute">
                Choose a date to see open times.
              </p>
            ) : slots === null ? (
              <Spinner label="Loading times" />
            ) : slots.length === 0 ? (
              <p className="mt-3 rounded-xl bg-paper px-4 py-6 text-center text-sm text-ink-mute">
                {doctor.availability?.length
                  ? "No open times on this day. Choose another date."
                  : "This doctor hasn't set working hours yet. Please check back soon."}
              </p>
            ) : (
              <div className="mt-2 space-y-4">
                {PERIODS.filter(([p]) => grouped[p]).map(([p]) => (
                  <div key={p}>
                    <p className="mb-1.5 text-xs font-semibold text-ink-mute">{p}</p>
                    <div className="grid grid-cols-3 gap-2">
                      {grouped[p].map((s) => {
                        const off = s.status !== "available";
                        const sel = slot?.startTime === s.startTime;
                        return (
                          <button
                            key={s.startTime}
                            disabled={off}
                            aria-pressed={sel}
                            onClick={() => setSlot(s)}
                            title={
                              s.status === "booked"
                                ? "Already booked"
                                : s.status === "past"
                                  ? "Time has passed"
                                  : ""
                            }
                            className={`rounded-xl border px-1 py-2 text-xs font-semibold transition-all sm:text-sm ${
                              sel
                                ? "border-brand bg-brand text-white shadow-sm"
                                : off
                                  ? "border-transparent bg-paper text-ink-mute/50 line-through"
                                  : "border-line bg-card hover:border-brand hover:bg-mint"
                            }`}
                          >
                            {time12(s.startTime)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {slot && (
              <div className="modal-in mt-5 space-y-3">
                <label className="block text-sm font-semibold">
                  3. What is the visit for?{" "}
                  <span className="font-normal text-ink-mute">(optional)</span>
                  <textarea
                    className={`${inputCls} mt-1.5 resize-none`}
                    rows={2}
                    maxLength={500}
                    placeholder="For example: recurring headache for two weeks"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </label>
                <div className="rounded-2xl bg-mint px-4 py-3 text-sm text-brand-deep">
                  <span className="font-semibold">{longDate(date)}</span> at{" "}
                  <span className="font-semibold">{time12(slot.startTime)}</span> with {doctor.name}
                </div>
              </div>
            )}
            <div className="mt-4">
              <ErrorNote>{error}</ErrorNote>
            </div>
            <Button
              size="lg"
              className="btn-shine mt-4 w-full"
              disabled={!slot}
              loading={busy}
              onClick={book}
            >
              {!slot
                ? "Select a time"
                : user
                  ? `Continue to pay ${rupees(doctor.fee)}`
                  : "Sign in to book"}
            </Button>
            <p className="mt-3 text-center text-xs text-ink-mute">
              Your slot is held for {cfg.holdMinutes} minutes while you pay.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
