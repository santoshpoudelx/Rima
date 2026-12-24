"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FRAMES } from "@/lib/frames";
import { startOpening } from "@/lib/opening";

/** Page shell: the loader, the header logo it turns into, and the content. */
export default function Navbar({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const site = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const logo = useRef<SVGSVGElement>(null);
  const mark = useRef<SVGPathElement>(null);
  const body = useRef<SVGGElement>(null);
  const ring = useRef<SVGEllipseElement>(null);
  const sparks = useRef<SVGGElement>(null);
  const dust = useRef<SVGGElement>(null);

  useEffect(
    () =>
      startOpening({
        site: site.current!,
        veil: veil.current!,
        slot: slot.current!,
        logo: logo.current!,
        mark: mark.current!,
        body: body.current!,
        ring: ring.current!,
        sparks: sparks.current!,
        dust: dust.current!,
      }),
    [],
  );

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <div ref={site} className="site opening closed">
      <div ref={veil} id="veil" aria-hidden="true" />

      <header>
        <button ref={slot} type="button" id="home" aria-label="Replay logo animation">
          <svg ref={logo} id="logo" viewBox="199 283 340 340" aria-hidden="true">
            <defs>
              <clipPath id="base">
                <rect x="0" y="0" width="720" height="620" />
              </clipPath>
            </defs>
            <g ref={body}>
              <g clipPath="url(#base)">
                <path ref={mark} d={FRAMES[0]} fill="none" stroke="var(--ink)" strokeWidth="49" strokeLinejoin="round" />
              </g>
            </g>
            <ellipse ref={ring} cx="507" cy="642" fill="none" stroke="var(--ink)" opacity="0" />
            <g ref={sparks} stroke="var(--ink)" strokeWidth="9" strokeLinecap="round" />
            <g ref={dust} fill="var(--ink)" />
          </svg>
        </button>
        <nav id="primary-navigation" aria-label="Primary" className="site-nav" data-open={menuOpen}>
          <Link href="/" aria-current="page" onClick={() => setMenuOpen(false)}>Home</Link>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#blogs" onClick={() => setMenuOpen(false)}>Blogs</a>
        </nav>
        <div className="header-actions">
          <button className="discord-login" type="button" aria-label="Login with Discord (unavailable)" disabled>
            Login with Discord
          </button>
          <button
            ref={menuButton}
            className="mobile-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>

      <main className="site-main grid w-[min(100%,1160px)] gap-5 mx-auto px-[clamp(20px,5vw,56px)] pt-7 pb-[88px] max-[640px]:gap-4 max-[640px]:px-5 max-[640px]:pb-16">{children}</main>

      <footer className="mx-auto mb-5 w-[min(calc(100%-40px),1160px)] overflow-hidden rounded-[28px] border border-[var(--line)] bg-[#202225] text-white max-[640px]:mb-3 max-[640px]:w-[calc(100%-32px)] max-[640px]:rounded-[22px]">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-8 px-[clamp(24px,5vw,56px)] pt-10 max-[640px]:grid-cols-1 max-[640px]:gap-6 max-[640px]:pt-8">
          <div>
            <Image
              src="/Rima-footer.svg"
              alt="Rima"
              width={1085}
              height={400}
              className="h-auto w-[min(520px,72%)] max-[640px]:w-[88%]"
            />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-3 pb-2 text-[15px] max-[640px]:pb-0">
            <Link href="/" className="text-white/75 no-underline transition-colors hover:text-white">Home</Link>
            <a href="#about" className="text-white/75 no-underline transition-colors hover:text-white">About</a>
            <a href="#blogs" className="text-white/75 no-underline transition-colors hover:text-white">Blogs</a>
            <a href="#projects" className="text-white/75 no-underline transition-colors hover:text-white">Projects</a>
          </nav>
        </div>
        <div className="mx-[clamp(24px,5vw,56px)] mt-8 flex items-center justify-between gap-4 border-t border-white/10 py-5 max-[640px]:mt-6 max-[640px]:flex-col max-[640px]:items-start">
          <p className="m-0 text-[13px] text-white/55">&copy; 2026 Rima</p>
          <button type="button" disabled aria-label="Join Rima on Discord (unavailable)" className="inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-[#5865F2] px-5 text-[15px] font-semibold text-white opacity-80 cursor-not-allowed">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current">
              <path d="M19.54 5.33A16.9 16.9 0 0 0 15.35 4l-.51 1.04a15.7 15.7 0 0 0-5.68 0L8.65 4a16.9 16.9 0 0 0-4.19 1.33C1.82 9.42 1.05 13.4 1.37 17.33A16.7 16.7 0 0 0 6.42 19.8l1.02-1.66a10.7 10.7 0 0 1-1.61-.78l.39-.31a11.9 11.9 0 0 0 11.56 0l.39.31c-.5.28-1.04.54-1.61.78l1.02 1.66a16.7 16.7 0 0 0 5.05-2.47c.38-4.56-.65-8.51-3.09-12ZM8.44 15.21c-1 0-1.82-.92-1.82-2.05s.8-2.06 1.82-2.06c1.03 0 1.84.93 1.82 2.06 0 1.13-.8 2.05-1.82 2.05Zm7.12 0c-1 0-1.82-.92-1.82-2.05s.8-2.06 1.82-2.06c1.03 0 1.84.93 1.82 2.06 0 1.13-.79 2.05-1.82 2.05Z" />
            </svg>
            Join Discord
          </button>
        </div>
      </footer>
    </div>
  );
}
