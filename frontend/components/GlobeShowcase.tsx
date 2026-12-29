"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import PinnedDotSphere from "@/components/PinnedDotSphere";
import serviceTwo from "@/assets/service-2.png";
import serviceThree from "@/assets/service-3.png";

const CHAPTERS = [
  {
    id: "signal",
    index: "01",
    label: "Global Signal Mesh",
    summary:
      "Real-time orbital telemetry linking creative nodes and verification signals across every timezone.",
  },
  {
    id: "verify",
    index: "02",
    label: "AI Content Detector",
    summary:
      "Inspect text and imagery with transparent provenance indicators—built for clarity, not guesswork.",
  },
  {
    id: "experiences",
    index: "03",
    label: "Rima Experiences",
    summary:
      "Tactile digital worlds where editorial typography meets 60fps interactive craft on any screen.",
  },
] as const;

export default function GlobeShowcase() {
  const trackRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const activeIndex = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
  const activeChapter = CHAPTERS[activeIndex];

  const jumpToChapter = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetProgress = index === 0 ? 0.08 : index === 1 ? 0.5 : 0.92;
    const top = track.offsetTop + scrollable * targetProgress;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section
      ref={trackRef}
      id="experiences"
      aria-label="Interactive Rima globe showcase"
      className="relative w-full py-0 text-left md:min-h-[240vh]"
    >
      <div className="md:sticky md:top-20 md:flex md:min-h-[calc(100svh-5rem)] md:flex-col md:justify-center">
        {/* Main dark cosmic stage container */}
        <div className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[#0b0d17] p-4 text-white shadow-[0_24px_80px_rgba(10,8,20,0.22)] sm:p-6 lg:p-8">
          {/* Subtle ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(43,120,196,0.22),transparent_62%),radial-gradient(circle_at_85%_20%,rgba(255,194,71,0.1),transparent_45%)]"
          />

          {/* Top status bar */}
          <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#6ff3ff] shadow-[0_0_12px_#6ff3ff]" />
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-white/70">
                Orbital Stage · {activeChapter.index} / 03
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-xs text-white/55 sm:inline">
                Scroll to orbit · Drag to inspect
              </span>
              <div
                className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6ff3ff] via-[#ffc247] to-[#ff7ad9] transition-[width] duration-150"
                  style={{ width: `${Math.max(8, Math.round(progress * 100))}%` }}
                />
              </div>
            </div>
          </div>

          {/* 3-column desktop / stacked mobile showcase */}
          <div className="relative z-10 grid grid-cols-1 items-center gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(340px,1.25fr)_minmax(0,1fr)]">
            {/* Left Card: AI Content Detector */}
            <article
              className={`group relative isolate order-2 h-[320px] overflow-hidden rounded-[22px] border transition-all duration-500 lg:order-1 lg:h-[400px] ${
                activeIndex === 1
                  ? "border-[#6ff3ff]/60 shadow-[0_0_40px_rgba(111,243,255,0.16)]"
                  : "border-white/15"
              }`}
            >
              <Image
                src={serviceTwo}
                alt="AI Content Detector visual preview"
                fill
                sizes="(min-width: 1024px) 28vw, 100vw"
                className="z-[-2] object-cover object-[68%_center] transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 z-[-1] bg-gradient-to-b from-black/15 via-black/10 to-black/75"
                aria-hidden="true"
              />
              <div className="absolute left-5 right-5 top-5 rounded-[16px] border border-white/30 bg-white/15 px-4 py-3 font-mono text-sm leading-snug text-white shadow-[0_12px_32px_rgba(0,0,0,0.18)] backdrop-blur-md">
                Hey, can you identify AI or Real?
              </div>
              <div className="absolute inset-x-5 bottom-5">
                <h3 className="mb-2 font-mono text-lg font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                  AI Content Detector
                </h3>
                <p className="m-0 rounded-[14px] border border-white/20 bg-black/35 px-4 py-3 font-mono text-xs leading-relaxed text-white/90 backdrop-blur-md sm:text-sm">
                  Upload or paste text or imagery to inspect authenticity signals
                  with transparent confidence metrics.
                </p>
              </div>
            </article>

            {/* Center: Pinned Interactive Dot Sphere */}
            <div className="order-1 flex flex-col items-center justify-center lg:order-2">
              <PinnedDotSphere scrollProgress={progress} />
              <div className="mt-1 max-w-md text-center">
                <p className="m-0 font-serif text-xl font-medium tracking-tight text-white sm:text-2xl">
                  {activeChapter.label}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">
                  {activeChapter.summary}
                </p>
              </div>
            </div>

            {/* Right Card: Rima Experiences */}
            <article
              className={`group relative isolate order-3 h-[320px] overflow-hidden rounded-[22px] border transition-all duration-500 lg:h-[400px] ${
                activeIndex === 2
                  ? "border-[#ffc247]/60 shadow-[0_0_40px_rgba(255,194,71,0.16)]"
                  : "border-white/15"
              }`}
            >
              <Image
                src={serviceThree}
                alt="Rima Experiences creative showcase"
                fill
                sizes="(min-width: 1024px) 28vw, 100vw"
                className="z-[-2] object-cover object-[58%_center] transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 z-[-1] bg-gradient-to-b from-black/15 via-black/10 to-black/75"
                aria-hidden="true"
              />
              <div className="absolute left-5 right-5 top-5 rounded-[16px] border border-white/30 bg-white/15 px-4 py-3 font-mono text-sm leading-snug text-white shadow-[0_12px_32px_rgba(0,0,0,0.18)] backdrop-blur-md">
                Create beyond the ordinary
              </div>
              <div className="absolute inset-x-5 bottom-5">
                <h3 className="mb-2 font-mono text-lg font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                  Rima Experiences
                </h3>
                <p className="m-0 rounded-[14px] border border-white/20 bg-black/35 px-4 py-3 font-mono text-xs leading-relaxed text-white/90 backdrop-blur-md sm:text-sm">
                  Explore stories, ideas, and tools shaped for a creative digital
                  future.
                </p>
              </div>
            </article>
          </div>

          {/* Chapter selector strip */}
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Orbital chapters">
              {CHAPTERS.map((chapter, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => jumpToChapter(index)}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                      isActive
                        ? "border-white/40 bg-white text-[#0b0d17] font-semibold"
                        : "border-white/15 bg-white/5 text-white/70 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    <span>{chapter.index}</span>
                    <span>{chapter.label}</span>
                  </button>
                );
              })}
            </div>
            <Link
              href="/blogs/physics-of-the-pinned-dot-sphere"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-medium text-white/85 no-underline transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white"
            >
              How the globe works
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
