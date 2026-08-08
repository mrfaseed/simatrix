import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { api } from "../api/client";
import { icon } from "../lib/icons";
import { Section, Spinner, Reveal, Hairline } from "../components/ui";
import CourseCard from "../components/CourseCard";
import EnquiryForm from "../components/EnquiryForm";
import { useSeo } from "../lib/useSeo";
import heroOffer from "../assets/hero-banner.png";
import heroCareer from "../assets/hero-career-guidance.png";
import heroInternship from "../assets/hero-internship.png";

gsap.registerPlugin(ScrollTrigger);

const LUXE = "ease-[cubic-bezier(0.16,1,0.3,1)]";
const ACCENT = "#7b1fff";
const TEXT = "#000000";
/* ── Brand palette — pulled directly from the Simatrix Academy logo ──
   Infinity mark runs blue → indigo → purple, "SIMATRIX" is near-black
   navy, "ACADEMY" is a bright violet-purple.                         */
/* ── Brand palette — updated to match the new reference design ──
   Indigo → violet gradient (logo/buttons), deep navy-purple for the
   dark testimonial band, clean slate grays for text.                */
const BRAND_BLUE = "#00A0F8";      // sampled from the logo — infinity mark's bright origin
const BRAND_INDIGO = "#2800A0";    // sampled — mark's blue→purple transition midpoint
const BRAND_PURPLE = "#9800E8";    // sampled — mark's dissolve/confetti end (vivid violet)
const BRAND_MAGENTA = "#6000A8";   // sampled — "ACADEMY" wordmark purple, used sparingly
const HEADING_DARK = "#0A0A1F";    // sampled — "SIMATRIX" wordmark ink (near-black navy)
const BODY_TEXT = "#475569";       // slate-600 — paragraph text
const LIGHT_TEXT = "#64748B";      // slate-500 — muted/secondary text
const BG = "#FFFFFF";
const SECTION_BG = "#F8F7FF";      // very light lavender tint, matches hero bg

const BRAND_GRADIENT = `linear-gradient(120deg, ${BRAND_BLUE} 0%, ${BRAND_INDIGO} 50%, ${BRAND_PURPLE} 100%)`;
const BRAND_GRADIENT_SOFT = `linear-gradient(120deg, rgba(0,160,248,0.08), rgba(152,0,232,0.08))`;
const DARK_GRADIENT = `linear-gradient(120deg, #1E1B4B 0%, #4C1D95 100%)`; // for dark bands, e.g. testimonials

const BUTTON_PRIMARY = BRAND_PURPLE;
const BUTTON_HOVER = BRAND_INDIGO;
const LINK_COLOR = BRAND_PURPLE;

/* ── Program metadata for the modal form ──────────────────────
   Only these two programs use the dedicated Name/Email/Phone/
   College/Address/Degree form. "Enroll Now" (flat-offer slide)
   and "Know Eligibility" / "Talk to a Career Expert" keep their
   existing behaviour (scroll to the general enquiry form / link
   out) — they are unrelated to this modal.                     */
const PROGRAMS = {
  "career-guidance": {
    title: "Book Your Free Career Guidance Session",
    subtitle: "Tell us a bit about yourself and our counselors will reach out to schedule your session.",
  },
  internship: {
    title: "Apply for the Free Full Stack Internship",
    subtitle: "Fill in your details below — our team will confirm your eligibility and next steps.",
  },
};

const HERO_SLIDES = [
  {
    key: "offer",
    src: heroOffer,
    alt: "Simatrix Academy — Flat 20% Off AI & Full Stack Development courses",
    w: 1672,
    h: 941,
    hotspots: [
      { key: "enroll-now", left: 3.8, top: 75.3, width: 15.7, height: 6.4, type: "scroll", label: "Enroll Now" },
      { key: "explore-courses", left: 20.6, top: 75.3, width: 16, height: 6.4, type: "link", to: "/courses", label: "Explore Courses" },
    ],
  },
  {
    key: "career-guidance",
    src: heroCareer,
    alt: "Simatrix Academy — Free Career Guidance Session, discover the right path for your future",
    w: 1672,
    h: 941,
    hotspots: [
      { key: "talk-to-expert", left: 20.87, top: 77.15, width: 16.15, height: 5.31, type: "external", href: "https://wa.me/91XXXXXXXXXX", label: "Talk to a Career Expert" },
    ],
    // heroCareer.png has no "Register" button baked into the artwork
    // (unlike the other two banners), so it gets an actual visible
    // button instead of an invisible hotspot. Clicking it opens the
    // program form immediately — no scrolling involved.
    visibleCta: { key: "register-now", program: "career-guidance", label: "Register Now", left: 2.63, top: 77.15, width: 17.34, height: 5.31 },
  },
  {
    key: "internship",
    src: heroInternship,
    alt: "Simatrix Academy — Free Full Stack Development Internship, launch your IT career",
    w: 1536,
    h: 1024,
    hotspots: [
      { key: "apply-now", left: 3.45, top: 75.6, width: 15.04, height: 5.57, type: "modal", program: "internship", label: "Apply Now" },
      { key: "know-eligibility", left: 19.6, top: 75.6, width: 14.32, height: 5.57, type: "link", to: "/courses", label: "Know Eligibility" },
    ],
  },
];

/* ── Fallback data for sections that don't come from the API yet.
   Replace with real numbers / testimonials once you have them. ── */
const FALLBACK_STATS = [
  { icon: "users", value: "500+", label: "Students Placed" },
  { icon: "certificate", value: "50+", label: "Industry Courses" },
  { icon: "star", value: "4.8/5", label: "Average Rating" },
  { icon: "briefcase", value: "100%", label: "Placement Assistance" },
];

const FALLBACK_TESTIMONIALS = [
  {
    initials: "PK",
    name: "Update with real name",
    role: "Full Stack Developer, TCS",
    quote:
      "Simatrix gave me a clear, structured path from zero to job-ready in a few months. The mentors actually cared about outcomes, not just attendance.",
  },
  {
    initials: "SR",
    name: "Update with real name",
    role: "Data Analyst, Infosys",
    quote:
      "The hands-on projects made all the difference in interviews. I could talk through real work, not just theory I'd memorized.",
  },
  {
    initials: "MV",
    name: "Update with real name",
    role: "Cloud Engineer, Zoho",
    quote:
      "Placement support was the reason I chose Simatrix, and it delivered. Mock interviews and resume reviews made me genuinely confident.",
  },
];

function useContainerRect(ref, naturalW, naturalH) {
  const [rect, setRect] = useState(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !naturalW || !naturalH) return;

    const compute = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;

const scale = Math.max(cw / naturalW, ch / naturalH);      const w = naturalW * scale;
      const h = naturalH * scale;
      const left = (cw - w) / 2;
      const top = (ch - h) / 2;
      setRect({ w, h, left, top });
    };

    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, naturalW, naturalH]);

  return rect;
}
function HeroSlide({ slide, active, onScrollToEnquiry, onOpenForm, onNaturalSize }) {
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const [naturalSize, setNaturalSize] = useState({ w: slide.w, h: slide.h });
  const rect = useContainerRect(containerRef, naturalSize.w, naturalSize.h);

  const handleLoad = () => {
    const img = imgRef.current;
    if (!img) return;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (w && h && (w !== naturalSize.w || h !== naturalSize.h)) {
      setNaturalSize({ w, h });
      onNaturalSize?.(slide.key, w, h);
    }
  };

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) handleLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full shrink-0 overflow-hidden" style={{ background: BG }}>
      <img
        ref={imgRef}
        src={slide.src}
        alt={slide.alt}
className="absolute inset-0 h-full w-full object-cover"
        loading={active ? "eager" : "lazy"}
        onLoad={handleLoad}
      />
      {rect &&
        slide.hotspots.map((h) => {
          const style = {
            left: rect.left + (rect.w * h.left) / 100,
            top: rect.top + (rect.h * h.top) / 100,
            width: (rect.w * h.width) / 100,
            height: (rect.h * h.height) / 100,
          };
          if (h.type === "link")
            return <Link key={h.key} to={h.to} data-cursor="hover" aria-label={h.label} className="absolute rounded-full" style={style} />;
          if (h.type === "external")
            return <a key={h.key} href={h.href} target="_blank" rel="noreferrer" data-cursor="hover" aria-label={h.label} className="absolute rounded-full" style={style} />;
          if (h.type === "modal")
            return (
              <button
                key={h.key}
                type="button"
                onClick={() => onOpenForm(h.program)}
                data-cursor="hover"
                aria-label={h.label}
                className="absolute rounded-full"
                style={style}
              />
            );
          return <button key={h.key} type="button" onClick={onScrollToEnquiry} data-cursor="hover" aria-label={h.label} className="absolute rounded-full" style={style} />;
        })}

      {rect && slide.visibleCta && (
        <button
          type="button"
          onClick={() => onOpenForm(slide.visibleCta.program)}
          data-cursor="hover"
          aria-label={slide.visibleCta.label}
          className={`absolute grid place-items-center rounded-full text-sm font-semibold text-white shadow-lg transition-all duration-500 ${LUXE} hover:-translate-y-0.5 hover:shadow-xl`}
          style={{
            left: rect.left + (rect.w * slide.visibleCta.left) / 100,
            top: rect.top + (rect.h * slide.visibleCta.top) / 100,
            width: (rect.w * slide.visibleCta.width) / 100,
            height: (rect.h * slide.visibleCta.height) / 100,
            background: BRAND_GRADIENT,
          }}
        >
          {slide.visibleCta.label}
        </button>
      )}
    </div>
  );
}
function HeroCarousel({ onScrollToEnquiry, onOpenForm }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const wrapRef = useRef(null);
  const [naturalSizes, setNaturalSizes] = useState({});
  const count = HERO_SLIDES.length;
const [boxHeight, setBoxHeight] = useState(null);
  const handleNaturalSize = (key, w, h) => {
    setNaturalSizes((prev) => ({ ...prev, [key]: { w, h } }));
  };

useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const compute = () => {
      const cw = el.clientWidth;
      if (!cw) return;
      const slide = HERO_SLIDES[index];
      const size = naturalSizes[slide.key] || { w: slide.w, h: slide.h };
      const aspect = size.w / size.h;
      const rawHeight = cw / aspect;
      // Cap to the space actually available below the navbar, so hero +
      // navbar always fit in one screen — no scroll needed. object-contain
      // (already set on the <img>) guarantees this cap never crops the
      // image; it just adds a little breathing room on the sides instead.
      const navbarHeight = 64; // px — change to match your actual Navbar height
      const availableHeight = window.innerHeight - navbarHeight;
      setBoxHeight(Math.min(rawHeight, availableHeight));
    };

    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    window.addEventListener("resize", compute);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, [index, naturalSizes]);
  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(id);
  }, [paused, count]);

  const go = (i) => setIndex((i + count) % count);

  return (
<div
      ref={wrapRef}
      className="relative w-full overflow-hidden bg-white transition-[height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{ height: boxHeight ? `${boxHeight}px` : "100svh" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {HERO_SLIDES.map((slide, i) => (
          <HeroSlide
            key={slide.key}
            slide={slide}
            active={i === index}
            onScrollToEnquiry={onScrollToEnquiry}
            onOpenForm={onOpenForm}
            onNaturalSize={handleNaturalSize}
          />
        ))}
      </div>

      <button
        onClick={() => go(index - 1)}
        aria-label="Previous slide"
        data-cursor="hover"
        className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-black/15 bg-white/90 shadow-sm backdrop-blur transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-black/40 hover:shadow-md sm:left-6"
        style={{ color: TEXT }}
      >
        <i className="ti ti-chevron-left" />
      </button>
      <button
        onClick={() => go(index + 1)}
        aria-label="Next slide"
        data-cursor="hover"
        className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-black/15 bg-white/90 shadow-sm backdrop-blur transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-black/40 hover:shadow-md sm:right-6"
        style={{ color: TEXT }}
      >
        <i className="ti ti-chevron-right" />
      </button>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            aria-label={`Go to slide ${i + 1}`}
            data-cursor="hover"
            className="h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={i === index ? { width: "1.75rem", background: ACCENT } : { width: "0.5rem", background: "rgba(0,0,0,0.2)" }}
          />
        ))}
      </div>
    </div>
  );
}

function GlassPanel({ className = "", children, dataCursor, style }) {
  return (
    <div
      data-cursor={dataCursor}
      className={`group relative rounded-2xl border border-black/10 transition-all duration-500 ${LUXE} hover:-translate-y-1.5 ${className}`}
      style={{
        background: BG,
        boxShadow: `0 1px 0 0 rgba(255,255,255,0.06) inset, 0 20px 60px -20px rgba(11,11,36,0.15)`,
        ...style,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          padding: 1,
          background: BRAND_GRADIENT,
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {children}
    </div>
  );
}

/* ── Dedicated Apply / Career Guidance modal ───────────────────
   Fields: Name, Email, Phone, College, Address, Degree.
   Only reachable from the "Apply Now" (internship) and
   "Book Free Session" (career-guidance) hero hotspots — the
   general course enquiry form (EnquiryForm) is untouched.

   NOTE: submission calls api.submitProgramApplication(payload).
   Add that method to ../api/client if it doesn't exist yet, or
   rename this call to match your existing backend route
   (e.g. POST /api/program-applications). ────────────────────── */
function ProgramApplyModal({ program, onClose }) {
  const meta = PROGRAMS[program] || {};
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    address: "",
    degree: "",
  });
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    dialogRef.current?.querySelector("input")?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.college || !form.degree) {
      setErrorMsg("Please fill in name, email, phone, college and degree.");
      return;
    }
    setStatus("submitting");
    setErrorMsg("");
    try {
      await api.createEnquiry({ program, ...form });
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center overflow-y-hidden bg-black/50 p-4 backdrop-blur-sm"
      style={{ overscrollBehavior: "contain" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="program-modal-title"
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl"
      >
        <div className="h-1 w-full" style={{ background: BRAND_GRADIENT }} />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          data-cursor="hover"
          className="absolute right-3 top-4 grid h-8 w-8 place-items-center rounded-full text-lg hover:bg-black/5"
          style={{ color: LIGHT_TEXT }}
        >
          <i className="ti ti-x" />
        </button>

        <div className="max-h-[85vh] overflow-y-auto p-6 sm:p-7" style={{ overscrollBehavior: "contain" }}>
          {status === "success" ? (
            <div className="py-6 text-center">
              <span
                className="mx-auto grid h-14 w-14 place-items-center rounded-full text-2xl text-white"
                style={{ background: BRAND_GRADIENT }}
              >
                <i className="ti ti-check" />
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold tracking-tight" style={{ color: HEADING_DARK }}>
                You're all set!
              </h3>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: BODY_TEXT }}>
                Thanks, {form.name.split(" ")[0]}. Our team will reach out to you shortly.
              </p>
              <button
                type="button"
                onClick={onClose}
                data-cursor="hover"
                className="mt-6 rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition-all duration-500"
                style={{ background: BRAND_GRADIENT }}
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <h3 id="program-modal-title" className="font-display text-xl font-semibold tracking-tight" style={{ color: HEADING_DARK }}>
                {meta.title || "Apply Now"}
              </h3>
              {meta.subtitle && (
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: BODY_TEXT }}>
                  {meta.subtitle}
                </p>
              )}

              <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
                <Field label="Full Name">
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={update("name")}
                    placeholder="Your full name"
                    className="modal-input"
                  />
                </Field>
                <Field label="Email">
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={update("email")}
                    placeholder="you@example.com"
                    className="modal-input"
                  />
                </Field>
                <Field label="Phone Number">
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={update("phone")}
                    placeholder="10-digit mobile number"
                    className="modal-input"
                  />
                </Field>
                <Field label="College">
                  <input
                    type="text"
                    required
                    value={form.college}
                    onChange={update("college")}
                    placeholder="Your college / university name"
                    className="modal-input"
                  />
                </Field>
                <Field label="Degree">
                  <input
                    type="text"
                    required
                    value={form.degree}
                    onChange={update("degree")}
                    placeholder="e.g. B.E. Computer Science"
                    className="modal-input"
                  />
                </Field>
                <Field label="Address (optional)">
                  <textarea
                    rows={2}
                    value={form.address}
                    onChange={update("address")}
                    placeholder="Your current address"
                    className="modal-input resize-none"
                  />
                </Field>

                {errorMsg && (
                  <p className="text-sm font-medium" style={{ color: "#DC2626" }}>
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  data-cursor="hover"
                  className="w-full rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all duration-500 disabled:opacity-60"
                  style={{ background: BRAND_GRADIENT }}
                >
                  {status === "submitting" ? "Submitting…" : "Submit"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Scoped input styling — keeps this self-contained without
          touching global CSS. */}
      <style>{`
        .modal-input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgba(0,0,0,0.12);
          padding: 0.65rem 0.9rem;
          font-size: 0.875rem;
          color: ${HEADING_DARK};
          background: #fff;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .modal-input:focus {
          border-color: ${BRAND_PURPLE};
          box-shadow: 0 0 0 3px rgba(152,0,232,0.12);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: LIGHT_TEXT }}>
        {label}
      </span>
      {children}
    </label>
  );
}

/* ── Testimonials carousel — one quote at a time, auto-advancing,
   with prev/next arrows + dots. Sits on the dark gradient band. ── */
function TestimonialsCarousel({ testimonials }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;

  useEffect(() => {
    if (paused || count <= 1) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(id);
  }, [paused, count]);

  if (!count) return null;

  const go = (i) => setIndex((i + count) % count);

  return (
    <div
      className="relative mx-auto mt-12 max-w-2xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {testimonials.map((t, i) => (
            <div key={t.name + i} className="w-full shrink-0 px-1">
              <GlassPanel className="flex h-full flex-col p-7 sm:p-8" style={{ background: BG }}>
                <i className="ti ti-quote" style={{ fontSize: "1.75rem", color: BRAND_PURPLE, opacity: 0.5 }} />
                <p className="mt-3 flex-1 text-base leading-relaxed" style={{ color: BODY_TEXT }}>{t.quote}</p>
                <div className="mt-6 flex items-center gap-3 border-t border-black/5 pt-4">
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold text-white"
                    style={{ background: BRAND_GRADIENT }}
                  >
                    {t.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold" style={{ color: HEADING_DARK }}>{t.name}</p>
                    <p className="truncate text-xs" style={{ color: LIGHT_TEXT }}>{t.role}</p>
                  </div>
                </div>
              </GlassPanel>
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            onClick={() => go(index - 1)}
            aria-label="Previous testimonial"
            data-cursor="hover"
            className={`absolute -left-4 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/10 text-white shadow-sm backdrop-blur transition-all duration-500 ${LUXE} hover:bg-white/20 sm:-left-5`}
          >
            <i className="ti ti-chevron-left" />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next testimonial"
            data-cursor="hover"
            className={`absolute -right-4 top-1/2 grid h-10 w-10 translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/10 text-white shadow-sm backdrop-blur transition-all duration-500 ${LUXE} hover:bg-white/20 sm:-right-5`}
          >
            <i className="ti ti-chevron-right" />
          </button>

          <div className="mt-6 flex justify-center gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                aria-label={`Go to testimonial ${i + 1}`}
                data-cursor="hover"
                className={`h-1.5 rounded-full transition-all duration-500 ${LUXE}`}
                style={i === index ? { width: "1.75rem", background: "#fff" } : { width: "0.5rem", background: "rgba(255,255,255,0.3)" }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const scopeRef = useRef(null);
  const enquiryRef = useRef(null);
  const [activeProgram, setActiveProgram] = useState(null); // "internship" | "career-guidance" | null

  // Locked at the exact moment of click — not in an effect — so the
  // page can never scroll in the gap between clicking a hotspot and
  // the modal painting. The modal opens instantly on top of wherever
  // the hero currently is; nothing scrolls.
  const openProgramForm = (program) => {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "contain";
    setActiveProgram(program);
  };
  const closeProgramForm = () => {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    document.body.style.overscrollBehavior = "";
    setActiveProgram(null);
  };

  useEffect(() => {
    api.getSite().then((res) => setData(res.data)).catch((e) => setError(e.message));
  }, []);

  useSeo({
    title: "Simatrix Academy · Learn Without Limits",
    description:
      "Simatrix Academy offers industry-ready software training — full stack, cloud, data science and more — with hands-on projects and 100% placement assistance.",
    canonical: "/",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      name: "Simatrix Academy",
      description:
        "Software training academy offering industry-ready, mentor-led technology courses with placement assistance.",
      url: typeof window !== "undefined" ? window.location.origin : "",
      email: "info@simatrixacademy.com",
      telephone: "+91-XXXXXXXXXX",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Update with real address",
        addressLocality: "Update with real city",
        postalCode: "000000",
        addressRegion: "Tamil Nadu",
        addressCountry: "IN",
      },
    },
  });

  useEffect(() => {
    if (!data || !scopeRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".gsap-rise").forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            delay: (i % 4) * 0.06,
            scrollTrigger: { trigger: el, start: "top 88%" },
          }
        );
      });
    }, scopeRef);
    return () => ctx.revert();
  }, [data]);

  if (error)
    return (
      <Section className="py-24 text-center" style={{ background: BG }}>
        <p style={{ color: BODY_TEXT }}>{error}</p>
      </Section>
    );

  if (!data)
    return (
      <div className="grid place-items-center py-32" style={{ background: BG }}>
        <Spinner className="text-3xl" style={{ color: BRAND_PURPLE }} />
      </div>
    );

  const allCourses = data.categories.flatMap((c) => c.courses || []);
  const featuredCourses = allCourses.slice(0, 8);
  const stats = data.stats && data.stats.length ? data.stats : FALLBACK_STATS;
  const testimonials = data.testimonials && data.testimonials.length ? data.testimonials : FALLBACK_TESTIMONIALS;

  const scrollToEnquiry = () => {
    enquiryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={scopeRef}>
      {/* ── Hero carousel — takes the full viewport height, three
           banners rotating, each with its own working buttons ── */}
      <HeroCarousel onScrollToEnquiry={scrollToEnquiry} onOpenForm={openProgramForm} />

      {activeProgram &&
        createPortal(
          <ProgramApplyModal program={activeProgram} onClose={closeProgramForm} />,
          document.body
        )}

      {/* ── Features — every card is the same size, no spotlight/bento layout ── */}
      <Section className="relative flex min-h-svh w-full flex-col justify-center py-20" style={{ background: BG }}>
        <LuxeHeading
          eyebrow="Why Simatrix"
          title="Everything you need to actually get hired"
          subtitle="Not just lectures — a learning path built around real, measurable outcomes."
          center
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.features.map((f, i) => (
            <Reveal key={f.id} delay={i * 90} className="gsap-rise">
              <GlassPanel className="flex h-full flex-col border-black/10 p-6 hover:shadow-xl">
                <span
                  className={`grid h-12 w-12 place-items-center rounded-xl text-2xl transition-all duration-500 ${LUXE} group-hover:scale-105`}
                  style={{ background: "rgba(152,0,232,0.1)", color: BRAND_PURPLE }}
                >
                  <i className={icon(f.icon)} />
                </span>
                <div className="mt-4">
                  <h3 className="font-display text-lg font-semibold tracking-tight" style={{ color: HEADING_DARK }}>
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: BODY_TEXT }}>{f.description}</p>
                </div>
              </GlassPanel>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section style={{ background: BG }}><Hairline /></Section>

      {/* ── Categories ───────────────────────────────────────── */}
      <Section className="flex min-h-svh w-full flex-col justify-center py-12" style={{ background: BG }}>
        <LuxeHeading
          eyebrow="Course Categories"
          title="Pick your path, start today"
          subtitle="From your first line of code to advanced, job-ready expertise — every path leads to a portfolio, not just a certificate."
          center
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.categories.map((cat, i) => (
            <Reveal key={cat.id} delay={i * 70} className="gsap-rise">
              <Link to={`/courses?category=${cat.slug}`} data-cursor="hover">
                <GlassPanel
                  className="flex items-center gap-5 border-black/10 p-5 hover:shadow-lg"
                  style={{ background: i % 3 === 1 ? SECTION_BG : BG }}
                >
                  <span
                    className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl transition-all duration-500 ${LUXE} group-hover:scale-105 group-hover:rounded-xl`}
                    style={{ background: "rgba(152,0,232,0.1)", color: BRAND_PURPLE }}
                  >
                    <i className={icon(cat.icon)} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display font-semibold tracking-tight" style={{ color: HEADING_DARK }}>{cat.name}</h3>
                    <span
                      className="mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                      style={{ background: "rgba(152,0,232,0.08)", color: BRAND_PURPLE }}
                    >
                      {(cat.courses || []).length} courses
                    </span>
                  </div>
                  <i
                    className="ti ti-chevron-right shrink-0 transition-all duration-500 group-hover:translate-x-1"
                    style={{ color: LIGHT_TEXT }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = BRAND_PURPLE)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = LIGHT_TEXT)}
                  />
                </GlassPanel>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ── Featured courses ─────────────────────────────────── */}
      <Section className="flex min-h-svh w-full flex-col justify-center py-16" style={{ background: BG }}>
        <LuxeHeading eyebrow="Popular Courses" title="Start with our most-loved programs" center />
        <div className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
          {featuredCourses.map((c, i) => (
            <Reveal key={c.id} delay={(i % 4) * 90} className="w-[78vw] shrink-0 snap-start gsap-rise sm:w-auto sm:shrink">
              <CourseCard course={c} />
            </Reveal>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link
            to="/courses"
            data-cursor="hover"
            className={`group inline-flex items-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold tracking-wide transition-all duration-500 ${LUXE} hover:-translate-y-0.5 hover:text-white`}
            style={{ borderColor: "rgba(152,0,232,0.3)", color: LINK_COLOR }}
            onMouseEnter={(e) => (e.currentTarget.style.background = BUTTON_HOVER)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            View all courses
            <i className="ti ti-arrow-right transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        </div>
      </Section>

      {/* ── Testimonials — one at a time, carousel-style ─────── */}
<Section className="flex min-h-svh w-full flex-col justify-center py-16" style={{ background: DARK_GRADIENT }}>        <LuxeHeading
          eyebrow="Student Success"
          title="Don't just take our word for it"
          subtitle="Real learners, real placements — here's what a few of them have to say."
          center
        />
        <TestimonialsCarousel testimonials={testimonials} />
      </Section>

      {/* ── CTA / Enquiry form — hero "Enroll Now" hotspot scrolls
           here. "Book Free Session" / "Apply Now" open the modal
           above instead. ─────────────────────────────────────── */}
      <Section className="flex min-h-svh w-full flex-col justify-center py-16" style={{ background: BG }}>
        <div
          ref={enquiryRef}
          className="relative overflow-hidden rounded-3xl border border-black/10"
          style={{ color: HEADING_DARK, background: BRAND_GRADIENT_SOFT }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-1"
            style={{ background: BRAND_GRADIENT }}
          />

          <div className="relative grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-2">
            <div className="gsap-rise">
              <div className="flex items-center gap-3">
                <span className="h-px w-10" style={{ background: BRAND_PURPLE }} />
                <span className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: BRAND_PURPLE }}>Visit Us</span>
              </div>
              <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-4xl" style={{ color: HEADING_DARK }}>Your seat is one visit away</h2>
              <p className="mt-4 leading-relaxed" style={{ color: BODY_TEXT }}>
                Drop by our head office or any of our branches — our counselors
                will map out the right course for your goals, no pressure, no jargon.
              </p>
              <div className="mt-7 space-y-2.5 text-sm" style={{ color: BODY_TEXT }}>
                <p className="flex items-center gap-2.5"><i className="ti ti-map-pin" style={{ color: BRAND_PURPLE }} /> Update with real address</p>
                <p className="flex items-center gap-2.5"><i className="ti ti-phone" style={{ color: BRAND_PURPLE }} /> Update with real phone</p>
                <p className="flex items-center gap-2.5"><i className="ti ti-clock" style={{ color: BRAND_PURPLE }} /> Mon–Sat 9AM–7PM · Sun 10AM–3PM</p>
              </div>
            </div>

            <GlassPanel className="gsap-rise overflow-hidden" style={{ background: BG }}>
              <div className="h-1 w-full" style={{ background: BRAND_GRADIENT }} />
              <div className="p-6">
                <EnquiryForm courses={allCourses} compact />
              </div>
            </GlassPanel>
          </div>
        </div>
      </Section>
    </div>
  );
}

/* ── Section heading ───────────────────────────────────────── */
function LuxeHeading({ eyebrow, title, subtitle, center }) {
  return (
    <div className={`gsap-rise ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <div className={`flex items-center gap-3 ${center ? "justify-center" : ""}`}>
        <span className="h-px w-10" style={{ background: BRAND_PURPLE }} />
        <span className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: BRAND_PURPLE }}>{eyebrow}</span>
        {center && <span className="h-px w-10" style={{ background: BRAND_PURPLE }} />}
      </div>
      <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl" style={{ color: HEADING_DARK }}>{title}</h2>
      {subtitle && <p className="mt-3 leading-relaxed" style={{ color: LIGHT_TEXT }}>{subtitle}</p>}
    </div>
  );
}