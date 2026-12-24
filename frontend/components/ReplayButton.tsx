"use client";

import { REPLAY_EVENT } from "@/lib/opening";

export default function ReplayButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-white/30 px-6 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#191820] ${className}`}
    >
      Replay opening mark
    </button>
  );
}
