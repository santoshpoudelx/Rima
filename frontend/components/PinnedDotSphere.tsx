"use client";

import { useEffect, useRef } from "react";

type Vec3 = [number, number, number];

interface RingParticle {
  u: number;
  r: number;
  y: number;
  shade: number;
  size: number;
  eat?: boolean;
  f?: number;
  q?: Vec3;
  trail?: Vec3[];
  fade?: number;
}

interface Rock extends RingParticle {
  eat: boolean;
  spin: number;
  shape: number[];
}

export interface PinnedDotSphereProps {
  /** Normalized scroll progress in [0, 1] driven by a parent sticky showcase. */
  scrollProgress?: number;
  /** Optional className for sizing/styling the container. */
  className?: string;
}

export default function PinnedDotSphere({
  scrollProgress,
  className = "",
}: PinnedDotSphereProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const externalProgressRef = useRef<number | undefined>(scrollProgress);

  useEffect(() => {
    externalProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const container = containerRef.current;
    const c = canvasRef.current;
    if (!container || !c) return;
    const x = c.getContext("2d");
    if (!x) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmallDevice = window.innerWidth < 640;

    const GOLD = "#ffc247";
    const ringCount = isSmallDevice ? 1800 : 3200;
    const globeCount = isSmallDevice ? 2800 : 4600;
    const rockCount = isSmallDevice ? 22 : 34;
    const dustCount = isSmallDevice ? 240 : 420;

    // Ring particles
    const ring: RingParticle[] = [];
    while (ring.length < ringCount) {
      const r = 1.32 + Math.random() * 0.66;
      if (r > 1.68 && r < 1.75) continue;
      ring.push({
        u: Math.random(),
        r,
        y: (Math.random() - 0.5) * 0.012,
        shade: 0.55 + 0.45 * Math.sin(r * 55) * Math.sin(r * 23),
        size: 0.7 + Math.random() * 1.3,
      });
    }

    // Planet land & beacons
    const isLand = ([a, b, cVal]: Vec3) =>
      Math.sin(3.1 * a + 1) +
        Math.sin(3.7 * b + 2) +
        Math.sin(2.9 * cVal) +
        0.6 * Math.sin(7 * a + 5 * cVal) +
        0.4 * Math.sin(9 * b - 6 * a) >
      0.5;

    const globe = Array.from({ length: globeCount }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / globeCount;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      const p: Vec3 = [Math.cos(a) * r, y, Math.sin(a) * r];
      return { p, land: isLand(p) };
    });

    const land = globe.filter((g) => g.land);
    const beacons = Array.from(
      { length: 12 },
      (_, i) => land[Math.floor(((i * 0.618) % 1) * land.length)].p,
    );
    const links = beacons.flatMap((a, i): [Vec3, Vec3][] => [
      [a, beacons[(i + 1) % 12]],
      [a, beacons[(i + 5) % 12]],
    ]);

    // Orbiting rocks & black hole accretion dust
    const rocks: Rock[] = Array.from({ length: rockCount }, (_, i) => {
      const r = 1.35 + Math.random() * 0.7;
      return {
        u: (i + Math.random() * 0.6) / rockCount,
        r,
        y: (Math.random() - 0.5) * 0.14,
        shade: 1,
        eat: i % 6 === 0,
        size: i % 6 === 0 ? 9 + Math.random() * 4 : 2.5 + Math.random() ** 3 * 4,
        spin: (Math.random() - 0.5) * 2,
        shape: Array.from({ length: 8 }, () => 0.65 + Math.random() * 0.55),
      };
    });

    const dust = Array.from({ length: dustCount }, () => ({
      r: 1.35 + Math.random() ** 2 * 2,
      a: Math.random() * 6.283,
    }));

    // Procedural rock textures
    const textures = Array.from({ length: 6 }, () => {
      const t = document.createElement("canvas");
      t.width = t.height = 96;
      const g = t.getContext("2d")!;
      const rnd = Math.random;
      const spot = (a: number, b: number, r: number, color: string) => {
        g.fillStyle = color;
        g.beginPath();
        g.arc(a, b, r, 0, 7);
        g.fill();
      };
      g.fillStyle = "#8a7b6c";
      g.fillRect(0, 0, 96, 96);
      for (let i = 0; i < 500; i++) {
        spot(
          rnd() * 96,
          rnd() * 96,
          0.5 + rnd() * 2.2,
          rnd() < 0.5 ? "rgba(40,30,22,.35)" : "rgba(215,200,180,.25)",
        );
      }
      for (let i = 0; i < 8; i++) {
        const a = 14 + rnd() * 68;
        const b = 14 + rnd() * 68;
        const r = 3 + rnd() ** 2 * 13;
        spot(a + 1.5, b + 1.5, r, "rgba(225,210,190,.55)");
        spot(a, b, r, "rgba(52,42,34,.8)");
      }
      return t;
    });

    const L: Vec3 = [-0.66, -0.45, 0.6];
    let R = 100;
    let current = externalProgressRef.current ?? 0;
    let target = current;
    let dragYaw = 0;
    let dragPitch = 0;
    let dragVelocityYaw = 0;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let last = performance.now();
    let lastScrollY = window.scrollY;
    let rafId = 0;
    let isVisible = true;

    function turn([px, py, pz]: Vec3, ay: number, ax: number): Vec3 {
      const X = px * Math.cos(ay) + pz * Math.sin(ay);
      const Z = -px * Math.sin(ay) + pz * Math.cos(ay);
      return [
        X,
        py * Math.cos(ax) - Z * Math.sin(ax),
        py * Math.sin(ax) + Z * Math.cos(ax),
      ];
    }

    const roll = ([a, b, z]: Vec3): Vec3 => [
      a * 0.97 + b * 0.24,
      b * 0.97 - a * 0.24,
      z,
    ];

    const HOLE = (tilt: number): Vec3 => roll(turn([2.55, 0, 0], 0, tilt));

    function screen(p: Vec3): [number, number, number] {
      const k = 3.5 / (3.5 - p[2]);
      const compact = c!.clientWidth < 520;
      const mobileOffset = compact ? c!.clientWidth * 0.06 : 0;
      return [
        c!.clientWidth / 2 - mobileOffset + p[0] * R * k,
        c!.clientHeight / 2 + p[1] * R * k,
        k,
      ];
    }

    function disc(px: number, py: number, r: number, color: string, alpha: number) {
      x!.globalAlpha = alpha;
      x!.fillStyle = color;
      x!.beginPath();
      x!.arc(px, py, r, 0, 7);
      x!.fill();
    }

    function flow(g: RingParticle, progress: number, h: Vec3, tilt: number) {
      const u = (((g.u + progress) % 1) + 1) % 1;
      const pull = (v: number) => (g.eat ? Math.max(0, (v - 0.74) / 0.26) : 0);
      const at = (v: number): Vec3 => {
        const a = Math.PI * (1.5 - v * (g.eat ? 1.5 : 2));
        const q = roll(turn([g.r * Math.cos(a), g.y, g.r * Math.sin(a)], 0, tilt));
        const f = pull(v);
        if (!f) return q;
        const keep = 1 - f ** 2.6;
        const t = f ** 3 * 5;
        const C = Math.cos(t);
        const S = Math.sin(t);
        const dx = q[0] - h[0];
        const dy = q[1] - h[1];
        return [
          h[0] + (dx * C - dy * S) * keep,
          h[1] + (dx * S + dy * C) * keep,
          h[2] + (q[2] - h[2]) * keep,
        ];
      };
      g.f = pull(u);
      g.q = at(u);
      g.trail =
        g.f > 0.3
          ? Array.from({ length: 14 }, (_, j) => at(u - (j + 1) * 0.005))
          : [];
      g.fade = g.eat ? Math.min(1, u * 25) * (1 - g.f ** 6) : 1;
    }

    function drawRock(g: Rock, time: number, holePos: Vec3) {
      const q = g.q!;
      const f = g.f ?? 0;
      const fade = g.fade ?? 1;
      const [sx, sy, k] = screen(q);
      const sizeScale = Math.max(0.56, R / 100);
      const s = g.size * k * sizeScale * 1.15 * fade;
      const turnBy = g.spin * (time / 900 + current * 14 + f ** 3 * 14);
      const tex = textures[Math.floor(g.shape[0] * 97) % 6];

      (g.trail ?? []).forEach((p, j) => {
        const [px, py] = screen(p);
        const spread = Math.sin(j * 7.3 + g.u * 40) * j * 0.35;
        disc(
          px + spread,
          py - spread * 0.6,
          Math.max(0.6, s * 0.22 * (1 - j / 15)),
          j < 5 ? "#ffd28a" : "#ff7a2a",
          f * (1 - j / 14),
        );
      });

      const [hx, hy] = screen(holePos);
      const toHole = Math.atan2(hy - sy, hx - sx);
      const stretch = 1 + 2.5 * f ** 3;

      x!.save();
      x!.translate(sx, sy);
      x!.rotate(toHole);
      x!.scale(stretch, 1 / Math.sqrt(stretch));
      x!.rotate(-toHole);
      x!.rotate(turnBy);
      x!.globalAlpha = 1;
      x!.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * 6.283;
        const m =
          g.shape[Math.floor(i / 3)] * (1 - (i % 3) / 3) +
          g.shape[(Math.floor(i / 3) + 1) % 8] * ((i % 3) / 3) +
          (i % 2) * 0.07;
        x!.lineTo(Math.cos(a) * s * m, Math.sin(a) * s * m);
      }
      x!.closePath();
      x!.clip();
      x!.drawImage(tex, -s * 1.3, -s * 1.3, s * 2.6, s * 2.6);
      x!.rotate(-turnBy);

      const lit = x!.createRadialGradient(
        -s * 0.6,
        -s * 0.5,
        0,
        -s * 0.2,
        -s * 0.2,
        s * 1.9,
      );
      lit.addColorStop(0, "rgba(255,235,200,.35)");
      lit.addColorStop(0.45, "rgba(0,0,0,.1)");
      lit.addColorStop(1, "rgba(0,0,0,.93)");
      x!.fillStyle = lit;
      x!.fillRect(-s * 1.5, -s * 1.5, s * 3, s * 3);

      if (f) {
        x!.fillStyle = `rgba(255,110,25,${f ** 2 * 0.8})`;
        x!.fillRect(-s * 1.5, -s * 1.5, s * 3, s * 3);
      }
      x!.restore();
    }

    function blackHole(time: number, h: Vec3) {
      const [hx, hy, k] = screen(h);
      const r = R * 0.15 * k;
      x!.save();
      x!.translate(hx, hy);
      x!.rotate(-0.22);

      const glow = x!.createRadialGradient(0, 0, r, 0, 0, r * 4);
      glow.addColorStop(0, "rgba(255,130,40,.32)");
      glow.addColorStop(1, "rgba(255,90,30,0)");
      x!.globalAlpha = 1;
      x!.fillStyle = glow;
      x!.beginPath();
      x!.arc(0, 0, r * 4, 0, 7);
      x!.fill();

      const heat = (t: number) =>
        `rgb(255,${Math.round(245 - t * 170)},${Math.round(220 - t * 200)})`;

      const disk = (front: boolean) => {
        x!.globalCompositeOperation = "lighter";
        for (const d of dust) {
          const t = (d.r - 1.35) / 2;
          const speed = 2.6 / d.r ** 1.5;
          const a = d.a + (time / 700 + current * 16) * speed;
          if ((Math.sin(a) > 0) !== front) continue;
          x!.strokeStyle = heat(t);
          x!.globalAlpha = (1 - t * 0.7) * (0.55 - 0.4 * Math.cos(a));
          x!.lineWidth = r * 0.07;
          x!.beginPath();
          x!.ellipse(0, 0, d.r * r, d.r * r * 0.17, 0, a - 0.45 * speed, a);
          x!.stroke();
        }
        x!.globalCompositeOperation = "source-over";
      };

      disk(false);
      x!.globalAlpha = 1;
      x!.fillStyle = "#000";
      x!.beginPath();
      x!.arc(0, 0, r, 0, 7);
      x!.fill();

      x!.globalCompositeOperation = "lighter";
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        x!.strokeStyle = heat(t);
        x!.lineWidth = r * 0.09;
        x!.globalAlpha = 0.5 * (1 - t * 0.85);
        x!.beginPath();
        x!.ellipse(
          0,
          0,
          r * (1.1 + t * 0.75),
          r * (1.08 + t * 0.6),
          0,
          Math.PI * 0.98,
          Math.PI * 2.02,
        );
        x!.stroke();

        x!.globalAlpha = 0.3 * (1 - t);
        x!.beginPath();
        x!.ellipse(
          0,
          0,
          r * (1.07 + t * 0.35),
          r * (1.05 + t * 0.3),
          0,
          0.05,
          Math.PI - 0.05,
        );
        x!.stroke();
      }
      x!.globalCompositeOperation = "source-over";
      x!.globalAlpha = 1;
      x!.strokeStyle = "#fff3d6";
      x!.lineWidth = 1.2;
      x!.shadowColor = "#ffc773";
      x!.shadowBlur = 10;
      x!.beginPath();
      x!.arc(0, 0, r * 1.03, 0, 7);
      x!.stroke();
      x!.shadowBlur = 0;
      disk(true);
      x!.restore();
    }

    function drawRing(list: RingParticle[], color: string) {
      x!.fillStyle = color;
      const sizeScale = Math.max(0.56, R / 100);
      for (const g of list) {
        const q = g.q!;
        const fade = g.fade ?? 1;
        const along = q[0] * L[0] + q[1] * L[1] + q[2] * L[2];
        const shadow =
          along < 0 &&
          q[0] * q[0] + q[1] * q[1] + q[2] * q[2] - along * along < 1;
        const [sx, sy, k] = screen(q);
        x!.globalAlpha = (0.25 + 0.7 * g.shade) * (shadow ? 0.18 : 1) * fade;
        const size = g.size * k * sizeScale * fade;
        x!.fillRect(sx, sy, size, size);
      }
    }

    // Fallback scroll listener when no parent scrollProgress prop is provided
    const onScroll = () => {
      if (externalProgressRef.current !== undefined) return;
      const delta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (delta !== 0) {
        target += Math.max(-80, Math.min(80, delta)) / 2400;
      }
    };

    // Pointer drag interaction (preserves vertical page scroll on touch via touch-action: pan-y)
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dragVelocityYaw = 0;
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dragYaw += dx * 0.008;
      dragVelocityYaw = dx * 0.004;
      dragPitch = Math.max(-0.35, Math.min(0.35, dragPitch + dy * 0.004));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    const syncCanvasSize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(c.clientWidth * d));
      const h = Math.max(1, Math.round(c.clientHeight * d));
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    };

    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(c);
    syncCanvasSize();

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId && !reducedMotion) {
          last = performance.now();
          rafId = requestAnimationFrame(frame);
        }
      },
      { rootMargin: "120px" },
    );
    visibilityObserver.observe(container);

    window.addEventListener("scroll", onScroll, { passive: true });
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);

    function frame(time: number) {
      if (!isVisible && !reducedMotion) {
        rafId = 0;
        return;
      }

      const d = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(c!.clientWidth * d));
      const h = Math.max(1, Math.round(c!.clientHeight * d));
      if (c!.width !== w || c!.height !== h) {
        c!.width = w;
        c!.height = h;
      }

      x!.setTransform(d, 0, 0, d, 0, 0);
      x!.clearRect(0, 0, c!.clientWidth, c!.clientHeight);

      const dt = Math.min(50, Math.max(0, time - last));
      last = time;

      if (externalProgressRef.current !== undefined) {
        target = externalProgressRef.current;
      }

      // Smooth spring damping toward scroll progress
      const smooth = 1 - Math.exp(-dt / 140);
      current += (target - current) * smooth;

      if (!isDragging) {
        dragYaw += dragVelocityYaw;
        dragVelocityYaw *= Math.pow(0.92, dt / 16);
        dragPitch *= Math.pow(0.96, dt / 16);
      }

      const compact = c!.clientWidth < 520;
      R = compact
        ? Math.min(c!.clientWidth * 0.21, c!.clientHeight * 0.23)
        : Math.min(c!.clientWidth * 0.17, c!.clientHeight * 0.22);

      // Combine gentle ambient drift + scroll-driven full orbit + pointer drag
      const ambient = reducedMotion ? 0 : time * 0.00014;
      const spin = current * Math.PI * 3.2 + ambient + dragYaw;
      const planetTilt = -0.35 + (current - 0.5) * 0.26 + dragPitch;
      const ringTilt = -0.42 + (current - 0.5) * 0.18 + dragPitch * 0.5;

      const cx = c!.clientWidth / 2 - (compact ? c!.clientWidth * 0.06 : 0);
      const cy = c!.clientHeight / 2;

      const back: RingParticle[] = [];
      const front: RingParticle[] = [];
      const hole = HOLE(ringTilt);
      const progress = (reducedMotion ? 0.2 : time / 18000) + current * 1.65;

      for (const g of ring) {
        flow(g, progress, hole, ringTilt);
        (g.q![2] < 0 ? back : front).push(g);
      }
      for (const g of rocks) flow(g, progress, hole, ringTilt);

      drawRing(back, GOLD);
      rocks.filter((g) => g.q![2] < 0).forEach((g) => drawRock(g, time, hole));

      const body = x!.createRadialGradient(
        cx - R * 0.45,
        cy - R * 0.4,
        R * 0.05,
        cx,
        cy,
        R * 1.05,
      );
      body.addColorStop(0, "#2b78c4");
      body.addColorStop(0.55, "#0d3466");
      body.addColorStop(1, "#030814");
      x!.globalAlpha = 1;
      x!.fillStyle = body;
      x!.beginPath();
      x!.arc(cx, cy, R * 1.04, 0, 7);
      x!.fill();

      const air = x!.createRadialGradient(cx, cy, R, cx, cy, R * 1.22);
      air.addColorStop(0, "rgba(90,180,255,.55)");
      air.addColorStop(1, "rgba(90,180,255,0)");
      x!.fillStyle = air;
      x!.beginPath();
      x!.arc(cx, cy, R * 1.22, 0, 7);
      x!.arc(cx, cy, R * 1.035, Math.PI * 2, 0, true);
      x!.fill();

      globe.forEach((g, i) => {
        const q = turn(g.p, spin, planetTilt);
        if (q[2] < 0) return;
        const [sx, sy, k] = screen(q);
        const sun = q[0] * L[0] + q[1] * L[1] + q[2] * L[2];
        const edge = 0.3 + 0.7 * q[2];
        if (g.land) {
          if (sun > 0) {
            disc(
              sx,
              sy,
              1.7 * k,
              i % 5 ? "#5fa866" : "#c2aa72",
              edge * (0.3 + 0.7 * sun),
            );
          } else if (i % 3 === 0) {
            disc(sx, sy, 2.8 * k, "#ffb347", 0.18 * edge);
            disc(sx, sy, 0.9 * k, "#ffe2a0", edge);
          } else {
            disc(sx, sy, 1.4 * k, "#1d3550", edge);
          }
        } else if (sun > 0 && i % 3 === 0) {
          disc(sx, sy, 0.8 * k, "#8fd0ff", 0.45 * sun * edge);
        }
      });

      const colors = ["#6ff3ff", "#7dff9b", "#ff7ad9"];
      links.forEach(([from, to], i) => {
        const at = (t: number) => {
          const v = from.map((n, j) => n * (1 - t) + to[j] * t) as Vec3;
          const len = Math.hypot(...v) || 1;
          const lift = 1 + 0.26 * Math.sin(Math.PI * t);
          return turn(
            v.map((n) => (n / len) * lift) as Vec3,
            spin,
            planetTilt,
          );
        };
        const color = colors[i % 3];
        const line = (t1: number, t2: number, alpha: number, width: number) => {
          const m = at(t1);
          const n = at(t2);
          if (m[2] < 0 || n[2] < 0) return;
          const A = screen(m);
          const B = screen(n);
          x!.strokeStyle = color;
          x!.globalAlpha = alpha * n[2];
          x!.lineWidth = width;
          x!.beginPath();
          x!.moveTo(A[0], A[1]);
          x!.lineTo(B[0], B[1]);
          x!.stroke();
        };

        for (let n = 0; n < 24; n++) line(n / 24, (n + 1) / 24, 0.22, 1);
        if (!reducedMotion) {
          for (let n = 0; n < 2; n++) {
            const head =
              (time / (1800 + (i % 5) * 350) + i * 0.37 + n * 0.5) % 1;
            for (let j = 0; j < 10; j++) {
              line(
                Math.max(0, head - 0.16 + j * 0.016),
                Math.max(0, head - 0.16 + (j + 1) * 0.016),
                j / 9,
                1 + j * 0.22,
              );
            }
            const m = at(head);
            if (m[2] > 0) {
              const S = screen(m);
              x!.fillStyle = "#fff";
              x!.globalAlpha = 1;
              x!.fillRect(S[0] - 2.5, S[1] - 2.5, 5, 5);
            }
            const end = at(1);
            if (head < 0.2 && end[2] > 0) {
              const E = screen(end);
              x!.globalAlpha = (1 - head * 5) * end[2];
              x!.strokeStyle = color;
              x!.lineWidth = 2;
              x!.beginPath();
              x!.arc(E[0], E[1], 3 + head * 70, 0, 7);
              x!.stroke();
            }
          }
        }
      });

      for (const p of beacons) {
        const q = turn(p, spin, planetTilt);
        if (q[2] < 0) continue;
        const S = screen(q);
        x!.shadowColor = "#6ff3ff";
        x!.shadowBlur = 12;
        disc(S[0], S[1], 3.5 * S[2], "#fff", 0.4 + 0.6 * q[2]);
        x!.shadowBlur = 0;
      }

      drawRing(front, GOLD);
      rocks.filter((g) => g.q![2] >= 0).forEach((g) => drawRock(g, time, hole));
      blackHole(time, hole);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(frame);
      }
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Interactive scroll-driven 3D globe with golden orbital ring and black hole"
      className={`relative w-full select-none cursor-grab active:cursor-grabbing ${className}`}
      style={{
        touchAction: "pan-y",
        minHeight: "320px",
        height: "clamp(320px, 44vw, 500px)",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full pointer-events-none"
      />
    </div>
  );
}
