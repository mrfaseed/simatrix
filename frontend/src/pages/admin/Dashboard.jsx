import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { Spinner } from "../../components/ui";

const pageTexture = { backgroundColor: "var(--color-bg-main)" };

function cardShadow() {
  return "shadow-xl shadow-black/25";
}
function cardShadowHover() {
  return "hover:shadow-2xl hover:shadow-brand-primary/5 hover:border-brand-primary/20";
}
function cardHoverLift() {
  return "transition-all duration-200 ease-out hover:-translate-y-0.5";
}

function GradientShell({ children, className = "", innerClassName = "", style }) {
  return (
    <div
      className={`rounded-[var(--radius-xl)] border border-border-default bg-bg-surface ${className}`}
      style={style}
    >
      <div className={`h-full w-full rounded-[var(--radius-xl)] ${innerClassName}`}>{children}</div>
    </div>
  );
}

function gradientText() {
  return "text-text-primary";
}

function Glow({ className }) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-3xl opacity-10 bg-brand-primary/10 ${className}`}
    />
  );
}

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function STATUS_META() {
  return {
    new: { color: "var(--color-brand-violet)", opacity: 1, label: "new" },
    contacted: { color: "var(--color-brand-primary)", opacity: 0.95, label: "contacted" },
    closed: { color: "var(--color-border-default)", opacity: 0.5, label: "closed" },
  };
}

function deriveTrend(byDay) {
  if (!byDay || byDay.length < 2) return { pct: 0, positive: true, series: [] };
  const half = Math.floor(byDay.length / 2);
  const prev = byDay.slice(0, half).reduce((s, d) => s + d.count, 0);
  const recent = byDay.slice(half).reduce((s, d) => s + d.count, 0);
  let pct;
  if (prev === 0) pct = recent === 0 ? 0 : 100;
  else pct = Math.round(((recent - prev) / prev) * 100);
  return { pct, positive: pct >= 0, series: byDay.map((d) => d.count) };
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [activeRange, setActiveRange] = useState("14D");
  const [hoveredStatus, setHoveredStatus] = useState(null);

  useEffect(() => {
    Promise.all([
      api.adminList("courses"),
      api.adminList("categories"),
      api.adminList("branches"),
      api.adminList("enquiries"),
    ])
      .then(([courses, categories, branches, enquiries]) =>
        setStats({
          courses: courses.data,
          categories: categories.data,
          branches: branches.data,
          enquiries: enquiries.data,
        })
      )
      .catch(() => setStats({ courses: [], categories: [], branches: [], enquiries: [] }));
  }, []);

  const analytics = useMemo(() => (stats ? computeAnalytics(stats.enquiries) : null), [stats]);
  const trend = useMemo(() => (analytics ? deriveTrend(analytics.byDay) : null), [analytics]);
  const weekTotal = useMemo(() => {
    if (!analytics) return 0;
    return analytics.byDay.slice(-7).reduce((s, d) => s + d.count, 0);
  }, [analytics]);

  useEffect(() => {
    if (!stats) return;
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, [stats]);

  if (!stats)
    return (
      <div className="relative min-h-screen overflow-hidden px-3 py-3 sm:px-4 lg:px-4 bg-bg-main">
        <ThemeStyles />
        <div className="relative mx-auto max-w-7xl">
          <div className="h-3 w-56 rounded-full bg-bg-surface-elevated animate-pulse" />
          <div className="mt-6 h-12 w-72 rounded-xl bg-bg-surface-elevated animate-pulse" />
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <div className="h-44 rounded-2xl border border-border-default bg-bg-surface-elevated animate-pulse lg:col-span-1" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-44 rounded-2xl border border-border-default bg-bg-surface-elevated animate-pulse" />
              ))}
            </div>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <div className="flex flex-col gap-4 lg:col-span-2">
              <div className="h-60 rounded-2xl border border-border-default bg-bg-surface-elevated animate-pulse" />
              <div className="h-72 rounded-2xl border border-border-default bg-bg-surface-elevated animate-pulse" />
            </div>
            <div className="flex flex-col gap-4">
              <div className="h-60 rounded-2xl border border-border-default bg-bg-surface-elevated animate-pulse" />
              <div className="h-60 rounded-2xl border border-border-default bg-bg-surface-elevated animate-pulse" />
            </div>
          </div>
          <div className="mt-10 flex items-center justify-center gap-2 text-text-muted">
            <Spinner className="text-sm" />
            <span className="text-[10px] uppercase tracking-[0.3em]">Loading dashboard</span>
          </div>
        </div>
      </div>
    );

  const newEnquiries = stats.enquiries.filter((e) => e.status === "new").length;
  const secondaryCards = [
    { label: "Courses", value: stats.courses.length, icon: "menu_book", to: "/admin/courses" },
    { label: "Categories", value: stats.categories.length, icon: "category", to: "/admin/categories" },
    { label: "Branches", value: stats.branches.length, icon: "apartment", to: "/admin/branches" },
  ];
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const statusMeta = STATUS_META();

  return (
    <div className="relative min-h-screen overflow-hidden px-3 py-3 sm:px-4 lg:px-4 bg-bg-main">
      <ThemeStyles />
      <Glow className="-right-32 -top-32 h-96 w-96" />
      <Glow className="-left-32 top-1/3 h-80 w-80" />

      <div className="relative mx-auto w-full max-w-7xl">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-text-muted">
          <span>Simatrix Academy · Administration</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="eh-pulse-dot absolute inline-flex h-full w-full rounded-full bg-brand-primary" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-primary" />
              </span>
              <span className="text-brand-primary">Live</span>
            </span>
            <span>{today}</span>
          </div>
        </div>

        <header className="mt-2 flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-end sm:justify-between border-border-default">
          <div>
            <div className="flex items-center gap-3 text-brand-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.4em]">Overview</span>
            </div>
            <h1 className="mt-3 text-5xl font-black tracking-tight text-text-primary">Dashboard</h1>
          </div>
          <p className="max-w-xs text-right text-xs leading-relaxed sm:text-sm text-text-muted">
            A quiet record of academy content and enquiry activity, updated in real time.
          </p>
        </header>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Link to="/admin/enquiries" className={`eh-rise block ${mounted ? "eh-in" : ""}`} style={{ transitionDelay: "0ms" }}>
            <GradientShell
              className={`relative h-full overflow-hidden ${cardHoverLift()} ${cardShadow()} ${cardShadowHover()}`}
              innerClassName="flex flex-col justify-between p-8"
            >
              <div className="relative flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-full text-lg bg-brand-primary/10 text-brand-primary">
                  <span className="material-symbols-rounded" aria-hidden="true">inbox</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-text-muted">Featured</span>
              </div>
              <div className="relative mt-8 flex items-end justify-between gap-4">
                <div>
                  <div className="text-6xl font-black text-text-primary">{newEnquiries}</div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-text-muted">New enquiries</span>
                    <TrendBadge pct={trend.pct} positive={trend.positive} />
                  </div>
                </div>
                <Sparkline data={trend.series} />
              </div>
            </GradientShell>
          </Link>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
            {secondaryCards.map((c, idx) => (
              <Link key={c.label} to={c.to} className={`eh-rise block ${mounted ? "eh-in" : ""}`} style={{ transitionDelay: `${(idx + 1) * 55}ms` }}>
                <GradientShell className={`h-full ${cardHoverLift()} ${cardShadow()} ${cardShadowHover()}`} innerClassName="flex flex-col justify-between px-6 py-7">
                  <div className="flex items-center justify-between text-brand-primary">
                    <span className="material-symbols-rounded text-lg" aria-hidden="true">{c.icon}</span>
                    <span className="text-xs font-bold text-text-primary">{String(idx + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="mt-6">
                    <div className="text-4xl font-black text-text-primary">{c.value}</div>
                    <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.25em] text-text-muted">{c.label}</div>
                  </div>
                </GradientShell>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 flex flex-col gap-4">
            <GradientShell innerClassName="p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <PanelHeading eyebrow="Trend" title="Enquiries, last 14 days" />
                <RangeToggle active={activeRange} onChange={setActiveRange} />
              </div>
              <AreaChart data={analytics.byDay} />
            </GradientShell>
            <GradientShell innerClassName="p-6 sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <PanelHeading eyebrow="Latest" title="Recent enquiries" />
                <div className="flex items-center gap-4">
                  <span className="text-right text-[10px] uppercase tracking-[0.2em] text-text-muted">
                    <span className="text-sm font-bold text-text-primary">{weekTotal}</span> this week
                  </span>
                  <Link to="/admin/enquiries" className="text-[10px] font-semibold uppercase tracking-[0.25em] text-brand-primary hover:text-text-primary transition-colors">
                    View all →
                  </Link>
                </div>
              </div>
              <ul className="mt-3 divide-y divide-border-default">
                {stats.enquiries.slice(0, 6).map((e) => {
                  const meta = statusMeta[e.status] || statusMeta.new;
                  return (
                    <li
                      key={e.id}
                      className="group/row -mx-3 flex items-center gap-4 rounded-xl border-l-2 border-transparent px-3 py-3 transition-colors duration-200 ease-out hover:border-brand-primary hover:bg-bg-surface-elevated"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold bg-brand-primary/10 text-brand-primary border border-brand-primary/20">
                        {initials(e.name) || "—"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-text-primary">{e.name}</div>
                        <div className="mt-0.5 truncate text-xs text-text-muted">
                          {e.phone}
                          {e.course_title ? ` · ${e.course_title}` : ""}
                        </div>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-border-default bg-bg-surface-elevated px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-text-primary">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color, opacity: meta.opacity }} />
                        {meta.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {stats.enquiries.length === 0 && <p className="py-10 text-center text-sm text-text-muted">No enquiries yet.</p>}
            </GradientShell>
          </div>

          <div className="flex flex-col gap-4">
            <GradientShell innerClassName="p-6 sm:p-7">
              <PanelHeading eyebrow="Breakdown" title="By status" />
              <Donut segments={analytics.byStatus} total={stats.enquiries.length} today={today} hovered={hoveredStatus} onHover={setHoveredStatus} />
            </GradientShell>
            <GradientShell innerClassName="p-6 sm:p-7">
              <PanelHeading eyebrow="Ranking" title="Top courses" />
              <TopBars items={analytics.topCourses} mounted={mounted} />
            </GradientShell>
          </div>
        </div>
      </div>

      <Link
        to="/admin/enquiries"
        className="fixed bottom-6 right-6 z-20 inline-flex items-center gap-2 rounded-2xl px-5 py-4 text-sm font-medium shadow-lg transition-shadow bg-brand-primary hover:brightness-110 text-text-primary"
      >
        <span className="material-symbols-rounded text-[20px]" aria-hidden="true">inbox</span>
        New enquiries
      </Link>
    </div>
  );
}

function PanelHeading({ eyebrow, title }) {
  return (
    <div>
      <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-brand-primary">{eyebrow}</span>
      <h2 className="mt-1 text-lg font-bold text-text-primary">{title}</h2>
    </div>
  );
}

function RangeToggle({ active, onChange }) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border p-0.5 border-border-default bg-bg-surface">
      {["14D", "30D", "90D"].map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => onChange(r)}
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors duration-150 ${
            active === r
              ? "bg-brand-primary text-text-primary shadow"
              : "text-text-muted hover:bg-bg-surface-elevated hover:text-text-primary"
          }`}
        >
          {r}
        </button>
      ))}
    </div>
  );
}

function TrendBadge({ pct, positive }) {
  if (!pct) return null;
  const cls = positive ? "text-emerald-500" : "text-rose-500";
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] ${cls}`}>
      <span aria-hidden="true">{positive ? "▲" : "▼"}</span>
      {Math.abs(pct)}%
    </span>
  );
}

function Sparkline({ data, width = 96, height = 34 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(1, ...data);
  const min = Math.min(...data);
  const range = Math.max(1, max - min);
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="shrink-0">
      <defs>
        <linearGradient id="eh-spark-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--color-brand-primary)" />
          <stop offset="100%" stopColor="var(--color-brand-violet)" />
        </linearGradient>
      </defs>
      <polyline points={pts} fill="none" stroke="url(#eh-spark-grad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function computeAnalytics(enquiries) {
  const days = [];
  const map = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    map[key] = 0;
    days.push({ key, label: `${d.getDate()}/${d.getMonth() + 1}` });
  }
  enquiries.forEach((e) => {
    if (!e.created_at) return;
    const key = new Date(e.created_at).toISOString().slice(0, 10);
    if (key in map) map[key] += 1;
  });
  const byDay = days.map((d) => ({ ...d, count: map[d.key] }));

  const byStatus = ["new", "contacted", "closed"].map((s) => ({
    label: s,
    count: enquiries.filter((e) => (e.status || "new") === s).length,
  }));

  const courseCounts = {};
  enquiries.forEach((e) => {
    if (e.course_title) courseCounts[e.course_title] = (courseCounts[e.course_title] || 0) + 1;
  });
  const topCourses = Object.entries(courseCounts)
    .map(([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return { byDay, byStatus, topCourses };
}

function AreaChart({ data }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 700;
  const height = 160;
  const padX = 6;
  const padY = 10;
  const max = Math.max(1, ...data.map((d) => d.count));
  const stepX = data.length > 1 ? (width - padX * 2) / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: padX + i * stepX,
    y: padY + (height - padY * 2) * (1 - d.count / max),
    ...d,
  }));

  const linePath = smoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L${points[points.length - 1].x},${height - padY} L${points[0].x},${height - padY} Z`
      : "";

  function handleMove(e) {
    if (points.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    let idx = stepX > 0 ? Math.round((relX - padX) / stepX) : 0;
    idx = Math.max(0, Math.min(points.length - 1, idx));
    setHoverIdx(idx);
  }

  const active = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="relative mt-6">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-40 w-full cursor-crosshair"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="eh-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand-primary)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--color-brand-primary)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="eh-line-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-brand-primary)" />
            <stop offset="100%" stopColor="var(--color-brand-violet)" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#eh-area-grad)" />
        <path d={linePath} fill="none" stroke="url(#eh-line-grad)" strokeWidth="2" strokeOpacity="0.95" />
        {active && (
          <>
            <line x1={active.x} x2={active.x} y1={padY} y2={height - padY} stroke="var(--color-border-default)" strokeWidth="1" />
            <circle cx={active.x} cy={active.y} r="3.5" fill="var(--color-bg-surface)" stroke="var(--color-brand-primary)" strokeWidth="2" />
          </>
        )}
      </svg>
      {active && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[10px] shadow-xl border-border-default bg-bg-surface-elevated text-text-primary"
          style={{ left: `${(active.x / width) * 100}%`, top: `${(active.y / height) * 100}%` }}
        >
          <div className="font-bold">{active.count} enquiries</div>
          <div className="text-text-muted">{active.label}</div>
        </div>
      )}
      <div className="mt-3 flex justify-between border-t pt-2 text-[10px] uppercase tracking-[0.1em] border-border-default text-text-muted">
        <span>{data[0]?.label}</span>
        <span>{data[Math.floor(data.length / 2)]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

function smoothPath(points) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    const midY = (p0.y + p1.y) / 2;
    d += ` Q${p0.x},${p0.y} ${midX},${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L${last.x},${last.y}`;
  return d;
}

function Donut({ segments, total, today, hovered, onHover }) {
  const meta = STATUS_META();
  const colors = { new: meta.new.color, contacted: meta.contacted.color, closed: meta.closed.color };
  const opacities = { new: meta.new.opacity, contacted: meta.contacted.opacity, closed: meta.closed.opacity };
  const sum = segments.reduce((s, x) => s + x.count, 0) || 1;
  const R = 50,
    C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="mt-5 flex flex-col items-center gap-4">
      <div className="relative">
        <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
          <circle cx="70" cy="70" r={R} fill="none" stroke="var(--color-border-default)" strokeWidth="10" />
          {segments.map((s) => {
            const len = (s.count / sum) * C;
            const isHovered = hovered === s.label;
            const el = (
              <circle
                key={s.label}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={colors[s.label]}
                strokeOpacity={opacities[s.label]}
                strokeWidth={isHovered ? "13" : "10"}
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-offset}
                onMouseEnter={() => onHover(s.label)}
                onMouseLeave={() => onHover(null)}
                className="cursor-pointer transition-[stroke-width] duration-200 ease-out motion-reduce:transition-none"
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-text-primary">{total}</span>
          <span className="text-[9px] uppercase tracking-[0.2em] text-text-muted">Total</span>
        </div>
      </div>
      <ul className="flex w-full flex-wrap justify-center gap-2">
        {segments.map((s) => (
          <li
            key={s.label}
            onMouseEnter={() => onHover(s.label)}
            onMouseLeave={() => onHover(null)}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] transition-colors duration-150 ${
              hovered === s.label
                ? "border-brand-primary/60 bg-bg-surface-elevated text-text-primary"
                : "border-border-default text-text-muted"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: colors[s.label], opacity: opacities[s.label] }} />
            <span className="uppercase tracking-[0.1em]">{s.label}</span>
            <span className="font-bold text-text-primary">{s.count}</span>
          </li>
        ))}
      </ul>
      <span className="text-[9px] uppercase tracking-[0.2em] text-text-muted">As of {today}</span>
    </div>
  );
}

function TopBars({ items, mounted }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const max = Math.max(1, ...items.map((i) => i.count));
  if (items.length === 0)
    return <p className="mt-8 text-center text-sm text-text-muted">No course enquiries yet.</p>;
  return (
    <div className="mt-5 space-y-3.5">
      {items.map((i, idx) => (
        <div
          key={i.title}
          className="flex items-start gap-3"
          onMouseEnter={() => setHoverIdx(idx)}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <span className="mt-0.5 text-xs font-bold text-brand-primary">{String(idx + 1).padStart(2, "0")}</span>
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs">
              <span className="truncate pr-2 text-text-muted">{i.title}</span>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold tabular-nums transition-colors duration-150 ${
                  hoverIdx === idx
                    ? "border-brand-primary/50 text-text-primary"
                    : "border-transparent text-text-primary"
                }`}
              >
                {i.count}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-border-default">
              <div
                className="eh-bar-grow h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none bg-gradient-to-r from-brand-primary to-brand-violet"
                style={{ width: mounted ? `${(i.count / max) * 100}%` : "0%" }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ThemeStyles() {
  return (
    <style>{`
      .material-symbols-rounded {
        font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        vertical-align: middle;
        line-height: 1;
      }

      .eh-rise { opacity: 0; transform: translateY(10px); transition: opacity 500ms ease-out, transform 500ms ease-out; }
      .eh-rise.eh-in { opacity: 1; transform: translateY(0); }

      .eh-pulse-dot { animation: eh-pulse 2s ease-in-out infinite; }
      @keyframes eh-pulse {
        0%, 100% { opacity: 0.9; transform: scale(1.6); }
        50% { opacity: 0; transform: scale(2.4); }
      }

      @media (prefers-reduced-motion: reduce) {
        .eh-rise { transition: none !important; opacity: 1 !important; transform: none !important; }
        .eh-pulse-dot { animation: none !important; }
        .eh-bar-grow { transition: none !important; }
      }
    `}</style>
  );
}