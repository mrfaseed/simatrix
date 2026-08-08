import { useRef, useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import { mediaUrl } from "../api/client";
import { courseLogo, courseIcon } from "../lib/courseLogo";

/* ── Palette sampled directly from Simatrix_logo.jpeg (pixel-picked,
   not approximated) ────────────────────────────────────────────────
   BLUE    #00A0F8  — infinity mark's bright origin (left loop)
   BLUE_MD #0068E0  — mid-transition blue
   INDIGO  #0018A0  — infinity mark's core/deep indigo
   PURPLE  #9800E8  — infinity mark's dissolve/confetti end (vivid violet)
   PURPLE_TXT #6000A8 — "ACADEMY" wordmark purple (slightly deeper, for
                         readable text/labels rather than the raw accent)
   INK     #0A0A1F  — "SIMATRIX" wordmark + tagline (near-black navy)   */
const SX_BLUE = "#00A0F8";
const SX_INDIGO = "#0018A0";
const SX_PURPLE = "#9800E8";
const SX_INK = "#0A0A1F";

const TIER_STYLES = {
  premium: "bg-[#9800E8]/10 text-[#6000A8] ring-[#9800E8]/40",
  budget: "bg-[#00A0F8]/10 text-[#0068E0] ring-[#00A0F8]/40",
  classic: "bg-[#0068E0]/5 text-[#0018A0] ring-[#9800E8]/30",
};

const NAVY = 0x0018a0;   // wireframe / edge lines on the fallback gem — matches the mark's core indigo
const BRASS = 0x9800e8;  // medallion material + rim light — matches the mark's dissolve purple

/**
 * Rasterizes an <img> (used for logos, including SVGs) onto a fixed-size
 * canvas. WebGL's texSubImage2D can choke on SVGs loaded directly via
 * THREE.TextureLoader when they lack explicit width/height — drawing them
 * ourselves onto a canvas of known pixel size sidesteps that entirely.
 */
function imageToCanvas(src, { size = 256, padding = 0.15 } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, size, size);

      const maxDim = size * (1 - padding * 2);
      const iw = img.naturalWidth || img.width || maxDim;
      const ih = img.naturalHeight || img.height || maxDim;
      const scale = Math.min(maxDim / iw, maxDim / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

      resolve(canvas);
    };
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Renders a webfont icon (e.g. a Tabler `ti ti-*` class) onto an offscreen
 * canvas via an inline SVG + <foreignObject>, so it can be used as a THREE
 * texture. Waits for fonts to be ready so the glyph isn't blank/tofu.
 */
async function iconToCanvas(iconClass, { size = 256, color = SX_INK } = {}) {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore — proceed and draw whatever is available
    }
  }

  const markup = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
          <i class="${iconClass}" style="font-size:${Math.round(size * 0.55)}px;line-height:1;color:${color};"></i>
        </div>
      </foreignObject>
    </svg>`;
  const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = svgUrl;
  });
}

/**
 * Lightweight decorative 3D piece for the media panel.
 * - If a logo is available, renders it as a spinning "medallion": a thin
 *   box with the logo texture on the front/back faces and a violet
 *   metallic edge on the sides. Rotation is a bounded tilt/swing (not a
 *   full 360 spin), so the flat face stays mostly toward the camera.
 * - If no logo but an icon class is given, the icon glyph is rasterized
 *   to a canvas texture and mapped onto the same medallion.
 * - If neither is available (or the texture fails), falls back to the
 *   original faceted gem with indigo wireframe overlay, which spins
 *   freely since a solid shape reads fine from any angle.
 * Only mounts when the card scrolls into view, and fully tears itself down
 * on unmount, so a grid of 30+ cards doesn't spin up 30+ WebGL contexts.
 */
function CardShape3D({ hovered, logoSrc, iconClass, iconColor = SX_INK, onLogoError }) {
  const mountRef = useRef(null);
  const hoveredRef = useRef(hovered);
  const [inView, setInView] = useState(false);
  const [iconTextureReady, setIconTextureReady] = useState(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "100px", threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !inView) return;

    let width = container.clientWidth || 1;
    let height = container.clientHeight || 1;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(3, 4, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(BRASS, 0.5);
    rim.position.set(-4, -2, 2);
    scene.add(rim);

    let mesh, geometry, wireGeometry, wireMaterial, material, texture;
    let cancelled = false;
    let isMedallion = false;
    const phaseOffset = Math.random() * Math.PI * 2;

    // Fallback: original faceted gem.
    const buildGem = () => {
      geometry = new THREE.IcosahedronGeometry(1.3, 0);
      material = new THREE.MeshStandardMaterial({
        color: BRASS,
        metalness: 0.6,
        roughness: 0.25,
        transparent: true,
        opacity: 0.85,
        flatShading: true,
      });
      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      wireGeometry = new THREE.EdgesGeometry(geometry);
      wireMaterial = new THREE.LineBasicMaterial({
        color: NAVY,
        transparent: true,
        opacity: 0.35,
      });
      const wireframe = new THREE.LineSegments(wireGeometry, wireMaterial);
      mesh.add(wireframe);
    };

// Shared "medallion" builder: a flat double-sided plane with the
    // texture on it. No edge geometry, so there's nothing to show as a
    // stray line at the far end of the tilt swing.
    const buildMedallion = (tex) => {
      texture = tex;
      texture.colorSpace = THREE.SRGBColorSpace;

      geometry = new THREE.PlaneGeometry(1.9, 1.9);

      material = new THREE.MeshStandardMaterial({
        map: texture,
        side: THREE.DoubleSide,
        metalness: 0.1,
        roughness: 0.5,
        transparent: true,
      });

      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
    };

    if (logoSrc) {
      imageToCanvas(logoSrc)
        .then((canvas) => {
          if (cancelled) return;
          const canvasTexture = new THREE.CanvasTexture(canvas);
          buildMedallion(canvasTexture);
          isMedallion = true;
        })
        .catch((err) => {
          console.error("Logo texture failed to load:", logoSrc, err);
          if (!cancelled) {
            buildGem();
            onLogoError?.();
          }
        });
    } else if (iconClass) {
      iconToCanvas(iconClass, { color: iconColor })
        .then((canvas) => {
          if (cancelled) return;
          const canvasTexture = new THREE.CanvasTexture(canvas);
          buildMedallion(canvasTexture);
          isMedallion = true;
          setIconTextureReady(true);
        })
        .catch(() => {
          if (!cancelled) buildGem();
        });
    } else {
      buildGem();
    }

    let frameId;
    const clock = new THREE.Clock();
    let currentScale = 1;
    let lastTime = 0;

    const animate = () => {
      const now = clock.getElapsedTime();
      const dt = now - lastTime;
      lastTime = now;

      if (mesh) {
        if (isMedallion) {
          // Bounded "coin tilt" so the flat face stays mostly toward the
          // camera — a full spin would show only the thin edge most of
          // the time on a flat medallion.
          const speed = hoveredRef.current ? 1.4 : 0.55;
          const swingY = hoveredRef.current ? 0.95 : 0.55;
          const swingX = 0.22;
          mesh.rotation.y = Math.sin(now * speed + phaseOffset) * swingY;
          mesh.rotation.x = Math.sin(now * speed * 0.6 + phaseOffset * 1.3) * swingX;
        } else {
          // Gem: a solid shape reads fine from any angle, so let it spin freely.
          const speed = hoveredRef.current ? 0.6 : 0.18;
          mesh.rotation.y += dt * speed;
          mesh.rotation.x += dt * speed * 0.4;
        }

        const targetScale = hoveredRef.current ? 1.06 : 1;
        currentScale += (targetScale - currentScale) * Math.min(1, dt * 6);
        mesh.scale.setScalar(currentScale);
      }
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 1;
      height = container.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      geometry?.dispose();
      wireGeometry?.dispose();
      texture?.dispose();
      if (Array.isArray(material)) {
        material.forEach((m) => m.dispose());
      } else {
        material?.dispose();
      }
      wireMaterial?.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [inView, logoSrc, iconClass, iconColor]);

  // Reset the "ready" flag whenever the target swaps, so the flat
  // placeholder glyph reappears briefly while the new texture builds.
  useEffect(() => {
    setIconTextureReady(false);
  }, [iconClass, logoSrc]);

  const showPlaceholderIcon = !logoSrc && iconClass && !iconTextureReady;

  return (
    <div ref={mountRef} className="pointer-events-none absolute inset-0" aria-hidden="true">
      {showPlaceholderIcon && (
        <div className="absolute inset-0 grid place-items-center">
          <i className={`${iconClass} text-5xl`} style={{ color: iconColor }} />
        </div>
      )}
    </div>
  );
}

export default function CourseCard({ course }) {
  const [imgError, setImgError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const ref = useRef(null);

  const logo = courseLogo(course);
  const showUploaded = course.image && !imgError;
  const showLogo = !showUploaded && logo && !logoError;
  const iconClass = !showUploaded && !showLogo ? courseIcon(course) : null;

  // Pointer-driven 3D tilt + cursor spotlight (disabled for reduced-motion).
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const onMove = useCallback(
    (e) => {
      const el = ref.current;
      if (!el || reduce) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      el.style.setProperty(
        "--tilt",
        `perspective(1000px) rotateY(${(px - 0.5) * 7}deg) rotateX(${(0.5 - py) * 7}deg) translateY(-6px)`
      );
    },
    [reduce]
  );

  const reset = useCallback(() => {
    if (ref.current) ref.current.style.removeProperty("--tilt");
    setHovered(false);
  }, []);

  return (
<Link
      ref={ref}
      to={`/courses/${course.slug}`}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={reset}
      data-cursor="hover"
      style={{ transform: "var(--tilt)" }}
      className="tilt spotlight group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-slate-300 hover:shadow-xl hover:shadow-slate-300/40"
    >
      {/* top hairline, draws in on hover — the logo's own blue→purple
          dissolve gradient, sampled from the mark itself */}
<div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
        style={{ background: `linear-gradient(90deg, transparent, ${SX_BLUE}, ${SX_PURPLE}, transparent)` }}
      />      {showUploaded ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
          <img
            src={mediaUrl(course.image)}
            alt={course.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />
          <div
            className="absolute inset-0 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: `linear-gradient(to top, ${SX_INDIGO}73, ${SX_INDIGO}0D, transparent)` }}
          />
        </div>
      ) : (
        // Unified media panel — every course (logo or icon) shares the same
        // clean white/classic background, now with a spinning 3D medallion.
        <div className="relative grid aspect-[16/9] place-items-center overflow-hidden border-b border-slate-100 bg-gradient-to-br from-slate-50 via-white to-slate-50">
          <div className="bg-dotgrid absolute inset-0 opacity-[0.05]" />
          <CardShape3D
            hovered={hovered}
            logoSrc={showLogo ? logo.src : null}
            iconClass={iconClass}
            iconColor={SX_INK}
            onLogoError={() => setLogoError(true)}
          />
          {showLogo && <span className="sr-only">{logo.label}</span>}
        </div>
      )}

      <div className="relative flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between">
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ${
              TIER_STYLES[course.tier] || TIER_STYLES.classic
            }`}
          >
            {course.tier}
          </span>
          {course.duration && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <i className="ti ti-clock" /> {course.duration}
            </span>
          )}
        </div>

        <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-[#6000A8]">
          {course.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 line-clamp-3">
          {course.summary}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <span className="text-xs font-medium tracking-wide text-slate-500">{course.level}</span>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-[#0A0A1F]">
            Details
            <i className="ti ti-arrow-right text-[#9800E8] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}