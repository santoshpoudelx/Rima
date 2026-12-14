"use client";

import { useEffect, useRef } from "react";

const LINES = [0, 1, 2, 3, 4];

/** Flowing lines that ripple where the visitor moves or taps. */
export default function River() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const paths = Array.from(svg.current!.querySelectorAll("path"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let px = 600;
    let push = 0;
    let raf = 0;

    const touch = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth) * 1200;
      push = 1;
    };

    const flow = (now: number) => {
      const t = now / 1000;
      push *= 0.97;
      paths.forEach((path, n) => {
        let d = "";
        for (let x = 0; x <= 1200; x += 20) {
          const near = Math.exp(-(((x - px) / 110) ** 2));
          const y =
            40 + n * 20 +
            Math.sin(x / 140 + t * 1.1 + n * 0.7) * 11 +
            Math.sin(x / 61 - t * 0.8 + n) * 4 +
            near * push * 22 * Math.sin(t * 7 - n);
          d += `${x ? " L" : "M"}${x} ${y.toFixed(1)}`;
        }
        path.setAttribute("d", d);
      });
      if (!still) raf = requestAnimationFrame(flow);
    };

    window.addEventListener("pointermove", touch, { passive: true });
    window.addEventListener("pointerdown", touch, { passive: true });
    raf = requestAnimationFrame(flow);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", touch);
      window.removeEventListener("pointerdown", touch);
    };
  }, []);

  return (
    <svg ref={svg} id="river" viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true">
      {LINES.map((n) => (
        <path
          key={n}
          fill="none"
          stroke={n === 2 ? "#B4502C" : "#000"}
          strokeWidth={n === 2 ? 2.5 : 1.2}
          opacity={n === 2 ? 0.9 : 0.22}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
