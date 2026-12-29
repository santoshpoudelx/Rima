import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import PinnedDotSphere from '@/components/PinnedDotSphere';

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <Navbar>
      <section className="welcome-panel flex min-h-[clamp(320px,52svh,480px)] items-center justify-center rounded-[28px] bg-[var(--surface)] p-[clamp(32px,7vw,88px)] text-center max-[640px]:min-h-[clamp(280px,44svh,400px)] max-[640px]:rounded-[22px] max-[640px]:p-7" aria-labelledby="welcome-title">
        <h1 id="welcome-title" className="m-0 text-[clamp(2.5rem,2rem+4vw,4.75rem)] font-semibold leading-[1.05] -tracking-[0.04em] text-[var(--ink)]">Hello World!</h1>
      </section>
      <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center gap-6 md:ml-[calc((100%-100vw+80px)/2)] md:w-[calc(100vw-80px)] md:grid-cols-[minmax(0,1fr)_520px_minmax(0,1fr)]">
        <div
          className="hidden h-[380px] min-w-0 rounded-[22px] bg-[var(--surface)] md:block"
          aria-hidden="true"
        />
        <div className="grid min-w-0 place-items-center" aria-label="Animated rotating globe">
          <PinnedDotSphere />
        </div>
        <div
          className="hidden h-[380px] min-w-0 rounded-[22px] bg-[var(--surface)] md:block"
          aria-hidden="true"
        />
      </div>
      <div className="section-grid grid grid-cols-2 gap-4 max-[640px]:grid-cols-1 max-[640px]:gap-3">
        <section id="about" className="content-card min-h-[180px] scroll-mt-6 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-[clamp(24px,4vw,40px)] text-start max-[640px]:min-h-[152px] max-[640px]:p-6" aria-labelledby="about-title">
          <h2 id="about-title" className="m-0 text-[clamp(1.375rem,1.1rem+0.8vw,1.75rem)] font-semibold leading-[1.2] text-[var(--ink)]">About</h2>
          <p className="mt-6 text-[1.0625rem] leading-[1.5] text-[var(--soft)]">About placeholder</p>
        </section>
        <section id="blogs" className="content-card min-h-[180px] scroll-mt-6 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-[clamp(24px,4vw,40px)] text-start max-[640px]:min-h-[152px] max-[640px]:p-6" aria-labelledby="blogs-title">
          <h2 id="blogs-title" className="m-0 text-[clamp(1.375rem,1.1rem+0.8vw,1.75rem)] font-semibold leading-[1.2] text-[var(--ink)]">Blogs</h2>
          <p className="mt-6 text-[1.0625rem] leading-[1.5] text-[var(--soft)]">Blogs placeholder</p>
        </section>
        <section
          id="projects" className="content-card project-card min-h-[180px] scroll-mt-6 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-[clamp(24px,4vw,40px)] text-start max-[640px]:min-h-[152px] max-[640px]:p-6" aria-labelledby="projects-title">
          <h2 id="projects-title" className="m-0 text-[clamp(1.375rem,1.1rem+0.8vw,1.75rem)] font-semibold leading-[1.2] text-[var(--ink)]">Projects</h2>
          <p className="mt-6 text-[1.0625rem] leading-[1.5] text-[var(--soft)]">Projects placeholder</p>
        </section>
      </div>
    </Navbar>
  );
}
