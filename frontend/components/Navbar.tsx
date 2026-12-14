"use client";

import Link from "next/link";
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

      <main className="site-main">{children}</main>
    </div>
  );
}
