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
      <div
        ref={veil}
        id="veil"
        className="fixed inset-0 z-[1000] invisible bg-[var(--bg)] [.site.opening_&]:visible"
        aria-hidden="true"
      />

      <header className="mx-auto grid w-[min(100%,1280px)] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 px-[clamp(20px,5vw,56px)] pt-[20px] pb-[20px] max-[640px]:grid-cols-[minmax(0,1fr)_auto] max-[640px]:grid-rows-[auto_auto] max-[640px]:gap-x-4 max-[640px]:gap-y-3 max-[640px]:pt-[max(18px,env(safe-area-inset-top))] max-[640px]:pb-2">
        <button ref={slot} type="button" id="home" aria-label="Replay logo animation" className="col-[1] row-[1] justify-self-start h-12 w-12 p-0 border-0 rounded-[14px] bg-transparent cursor-pointer transition-colors duration-200 hover:bg-[var(--surface)] active:scale-95 active:bg-[var(--line)] max-[640px]:h-11 max-[640px]:w-11">
          <svg ref={logo} id="logo" viewBox="199 283 340 340" aria-hidden="true" className="block h-full w-full overflow-visible">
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
        <nav
          id="primary-navigation"
          aria-label="Primary"
          className="site-nav col-[2] justify-self-center flex gap-0.5 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 text-[16px] max-[640px]:col-[1/-1] max-[640px]:row-[2] max-[640px]:w-auto max-[640px]:text-[15px] max-[640px]:data-[open=false]:hidden max-[640px]:data-[open=true]:flex"
          data-open={menuOpen}
        >
          <Link href="/" aria-current="page" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 font-medium text-[var(--soft)] no-underline transition-colors aria-[current=page]:bg-[var(--bg)] aria-[current=page]:font-semibold aria-[current=page]:text-[var(--ink)] hover:bg-[var(--bg)] hover:text-[var(--ink)]" onClick={() => setMenuOpen(false)}>Home</Link>
          <a href="#about" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 font-medium text-[var(--soft)] no-underline transition-colors hover:bg-[var(--bg)] hover:text-[var(--ink)] max-[360px]:px-2.5" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#blogs" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 font-medium text-[var(--soft)] no-underline transition-colors hover:bg-[var(--bg)] hover:text-[var(--ink)] max-[360px]:px-2.5" onClick={() => setMenuOpen(false)}>Blogs</a>
        </nav>
        <div className="header-actions col-[3] justify-self-end flex items-center gap-2 max-[640px]:col-[2] max-[640px]:row-[1] max-[640px]:gap-1.5">
          <Link
            className="site-login-link inline-flex min-h-11 items-center justify-center rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-4 text-[16px] font-semibold text-[var(--ink)] no-underline transition-colors hover:bg-[var(--disabled-surface)] max-[360px]:px-3 max-[360px]:text-[14px]"
            href="/login"
          >
            Sign in
          </Link>
          <button className="discord-login min-h-11 whitespace-nowrap rounded-[14px] border border-[var(--line)] bg-[var(--disabled-surface)] px-4 text-[16px] font-semibold text-[var(--disabled-ink)] cursor-not-allowed max-[640px]:hidden max-[360px]:px-3 max-[360px]:text-[14px]" type="button" aria-label="Login with Discord (unavailable)" disabled>
            Login with Discord
          </button>
          <button
            ref={menuButton}
            className="mobile-menu-toggle hidden h-11 w-11 items-center justify-center rounded-[14px] border border-[var(--line)] bg-[var(--surface)] p-2.5 text-[var(--ink)] cursor-pointer max-[640px]:inline-flex"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="block h-[22px] w-[22px] fill-none stroke-current stroke-2 [stroke-linecap:round]">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>

      <main className="site-main grid w-[min(100%,1160px)] gap-5 mx-auto px-[clamp(20px,5vw,56px)] pt-7 pb-[88px] max-[640px]:gap-4 max-[640px]:px-5 max-[640px]:pb-16">{children}</main>
    </div>
  );
}
