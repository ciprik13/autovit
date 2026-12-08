"use client";

import { useEffect, useRef } from "react";
import { arc, project, swingLongitude, type View } from "@/lib/globe";
import { tokens } from "@/lib/tokens";

export type GlobeLabels = { usa: string; europe: string; korea: string; china: string; home: string };

const HOME: [number, number] = [47.0, 28.86];
const TILT = 38;
const STATIC_LON = 55; // reduced motion: Europe, China and Korea in view

function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

/**
 * The four markets on a slowly swinging dotted globe, each route arcing into Chișinău, the one lit point;
 * a light runs along each route towards home. Decorative (the country list says it in words), so the
 * canvas is hidden from screen readers. Static frame under reduced motion; paused when off screen.
 */
export function Globe({ labels }: { labels: GlobeLabels }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const box = wrap.current;
    const ctx = el?.getContext("2d");
    if (!el || !box || !ctx) return;

    const origins = [
      // label placement: dx, dy from the dot, and text alignment, so neighbours never collide
      { at: [39, -98] as [number, number], label: labels.usa, dx: 0, dy: -10, align: "center" as const },
      { at: [50, 8] as [number, number], label: labels.europe, dx: -9, dy: 4, align: "right" as const },
      { at: [34, 108] as [number, number], label: labels.china, dx: 0, dy: 18, align: "center" as const },
      { at: [37.5, 127.5] as [number, number], label: labels.korea, dx: 8, dy: -8, align: "left" as const },
    ].map((o, i) => ({ ...o, path: arc(o.at, HOME, 64, 0.1 + 0.03 * (i % 2)), phase: i * 0.27 }));

    let dots: number[] = [];
    let size = 0;
    let dpr = 1;
    let frame = 0;
    let running = false;
    let visible = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = box!.clientWidth;
      el!.width = Math.round(size * dpr);
      el!.height = Math.round(size * dpr);
      draw(still.matches ? 0 : (performance.now() - start) / 1000);
    }

    function draw(seconds: number) {
      const view: View = { lon: still.matches ? STATIC_LON : swingLongitude(seconds), lat: TILT };
      const R = size * 0.43;
      const cx = size / 2;
      const cy = size * 0.5;
      const c = ctx!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, size, size);

      // sphere: a faint lit edge, no fill colour of its own
      const sphere = c.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.1, cx, cy, R);
      sphere.addColorStop(0, rgba(tokens.headlight, 0.07));
      sphere.addColorStop(1, rgba(tokens.headlight, 0.01));
      c.fillStyle = sphere;
      c.beginPath();
      c.arc(cx, cy, R, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = rgba(tokens.steel, 0.7);
      c.lineWidth = 1;
      c.stroke();

      // land
      c.fillStyle = tokens["field-line"];
      for (let i = 0; i < dots.length; i += 2) {
        const p = project(dots[i] / 10, dots[i + 1] / 10, view);
        if (p.z <= 0) continue;
        c.globalAlpha = 0.15 + 0.65 * p.z;
        c.fillRect(cx + p.x * R - 0.8, cy - p.y * R - 0.8, 1.6, 1.6);
      }
      c.globalAlpha = 1;

      // routes show on the near side only: a market behind the globe has its route rise over the horizon
      const seen = (p: { z: number }) => p.z > 0;

      // routes, getting lighter towards home, and a light running home along each
      for (const o of origins) {
        const pts = o.path.map((q) => project(q.lat, q.lon, view, q.h));
        c.lineWidth = 1.2;
        for (let i = 1; i < pts.length; i++) {
          if (!seen(pts[i - 1]) || !seen(pts[i])) continue;
          c.strokeStyle = rgba(tokens.headlight, 0.2 + 0.6 * (i / pts.length));
          c.beginPath();
          c.moveTo(cx + pts[i - 1].x * R, cy - pts[i - 1].y * R);
          c.lineTo(cx + pts[i].x * R, cy - pts[i].y * R);
          c.stroke();
        }
        if (!still.matches) {
          const t = (seconds * 0.22 + o.phase) % 1;
          const q = pts[Math.round(t * (pts.length - 1))];
          if (seen(q)) {
            const x = cx + q.x * R;
            const y = cy - q.y * R;
            const g = c.createRadialGradient(x, y, 0, x, y, 7);
            g.addColorStop(0, rgba(tokens.headlight, 0.9));
            g.addColorStop(1, rgba(tokens.headlight, 0));
            c.fillStyle = g;
            c.beginPath();
            c.arc(x, y, 7, 0, Math.PI * 2);
            c.fill();
          }
        }
        const s = pts[0];
        if (s.z > 0) {
          const x = cx + s.x * R;
          const y = cy - s.y * R;
          c.globalAlpha = 0.4 + 0.6 * s.z;
          c.fillStyle = tokens.silver;
          c.beginPath();
          c.arc(x, y, 3, 0, Math.PI * 2);
          c.fill();
          c.font = `500 12px "Inter Variable", "Inter Fallback", sans-serif`;
          c.textAlign = o.align;
          c.fillText(o.label, x + o.dx, y + o.dy);
          c.globalAlpha = 1;
        }
      }

      // home: the one lit point
      const h = project(HOME[0], HOME[1], view);
      const hx = cx + h.x * R;
      const hy = cy - h.y * R;
      const glow = c.createRadialGradient(hx, hy, 0, hx, hy, 30);
      glow.addColorStop(0, rgba(tokens.headlight, 0.5));
      glow.addColorStop(1, rgba(tokens.headlight, 0));
      c.fillStyle = glow;
      c.beginPath();
      c.arc(hx, hy, 30, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = rgba(tokens.headlight, 0.55);
      c.beginPath();
      c.arc(hx, hy, 8, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = tokens.headlight;
      c.beginPath();
      c.arc(hx, hy, 4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = tokens.white;
      c.font = `600 14px "Montserrat Variable", "Montserrat Fallback", sans-serif`;
      c.textAlign = "center";
      c.fillText(labels.home, hx, hy + 26);
    }

    function loop() {
      draw((performance.now() - start) / 1000);
      frame = requestAnimationFrame(loop);
    }
    function update() {
      const should = visible && !still.matches && !document.hidden && dots.length > 0;
      if (should && !running) {
        running = true;
        frame = requestAnimationFrame(loop);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(frame);
      }
      if (!running) draw(still.matches ? 0 : (performance.now() - start) / 1000);
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      update();
    });
    const ro = new ResizeObserver(resize);
    let cancelled = false;
    import("@/content/globe-dots.json").then((m) => {
      if (cancelled) return;
      dots = m.default as number[];
      resize();
      update();
    });
    io.observe(box);
    ro.observe(box);
    document.addEventListener("visibilitychange", update);
    still.addEventListener("change", update);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", update);
      still.removeEventListener("change", update);
    };
  }, [labels]);

  return (
    <div ref={wrap} className="aspect-square w-full max-w-[420px]" data-testid="globe">
      <canvas ref={canvas} aria-hidden="true" className="h-full w-full" />
    </div>
  );
}
