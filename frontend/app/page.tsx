import Navbar from "@/components/Navbar";
import PinnedDotSphere from '@/components/PinnedDotSphere';
import Image from "next/image";
import serviceTwo from "../assets/service-2.png";
import serviceThree from "../assets/service-3.png";

export default function Home() {
  return (
    <Navbar>
      <section className="welcome-panel" aria-labelledby="welcome-title">
        <h1 id="welcome-title">Hello World!</h1>
      </section>
      <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center gap-6 md:ml-[calc((100%-100vw+80px)/2)] md:w-[calc(100vw-80px)] md:grid-cols-[minmax(0,1fr)_520px_minmax(0,1fr)]">
        <div className="relative isolate hidden h-[380px] min-w-0 overflow-hidden rounded-[22px] border border-white/20 bg-[#090c18] md:block">
          <Image
            src={serviceTwo}
            alt=""
            fill
            sizes="(min-width: 768px) 25vw, 100vw"
            className="z-[-2] object-cover object-[68%_center]"
          />
          <div className="absolute inset-0 z-[-1] bg-gradient-to-b from-black/5 via-transparent to-black/55" aria-hidden="true" />
          <div className="absolute left-[8%] right-[8%] top-[10%] rounded-[18px] border border-white/35 bg-white/15 px-5 py-4 font-mono text-[clamp(0.95rem,1.1vw,1.25rem)] leading-[1.32] text-white shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-md">
            Hey, Can you Identify AI or Real
          </div>
          <div className="absolute inset-x-[8%] bottom-[8%]">
            <h2 className="mb-3 font-mono text-[clamp(1.05rem,1.2vw,1.35rem)] font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">AI Content Detector</h2>
            <p className="m-0 rounded-[16px] border border-white/25 bg-black/25 px-5 py-4 font-mono text-[clamp(0.85rem,0.9vw,1.05rem)] leading-[1.45] text-white/90 backdrop-blur-md">
              Upload or paste text or image to check if it&apos;s written by AI models.
            </p>
          </div>
        </div>
        <div className="grid min-w-0 place-items-center" aria-label="Animated rotating globe">
          <PinnedDotSphere />
        </div>
        <div className="relative isolate hidden h-[380px] min-w-0 overflow-hidden rounded-[22px] border border-white/20 bg-[#090c18] md:block">
          <Image
            src={serviceThree}
            alt=""
            fill
            sizes="(min-width: 768px) 25vw, 100vw"
            className="z-[-2] object-cover object-[58%_center]"
          />
          <div className="absolute inset-0 z-[-1] bg-gradient-to-b from-black/5 via-transparent to-black/55" aria-hidden="true" />
          <div className="absolute left-[8%] right-[8%] top-[10%] rounded-[18px] border border-white/35 bg-white/15 px-5 py-4 font-mono text-[clamp(0.95rem,1.1vw,1.25rem)] leading-[1.32] text-white shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-md">
            Create beyond the ordinary
          </div>
          <div className="absolute inset-x-[8%] bottom-[8%]">
            <h2 className="mb-3 font-mono text-[clamp(1.05rem,1.2vw,1.35rem)] font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">Rima Experiences</h2>
            <p className="m-0 rounded-[16px] border border-white/25 bg-black/25 px-5 py-4 font-mono text-[clamp(0.85rem,0.9vw,1.05rem)] leading-[1.45] text-white/90 backdrop-blur-md">
              Explore stories, ideas, and tools shaped for a creative digital future.
            </p>
          </div>
        </div>
      </div>
      <div className="section-grid grid grid-cols-2 gap-4 max-[640px]:grid-cols-1 max-[640px]:gap-3">
        <section id="about" className="content-card min-h-[180px] scroll-mt-6 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-[clamp(24px,4vw,40px)] text-start max-[640px]:min-h-[152px] max-[640px]:p-6" aria-labelledby="about-title">
          <h2 id="about-title" className="m-0 text-[clamp(1.375rem,1.1rem+0.8vw,1.75rem)] font-semibold leading-[1.2] text-[var(--ink)]">About</h2>
          <p className="mt-6 text-[1.0625rem] leading-[1.5] text-[var(--soft)]">About placeholder</p>
        </section>
        <section id="blogs" className="content-card" aria-labelledby="blogs-title">
          <h2 id="blogs-title">Blogs</h2>
          <p>Blogs placeholder</p>
        </section>
      </div>
    </Navbar>
  );
}
