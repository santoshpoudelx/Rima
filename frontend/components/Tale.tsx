"use client";

import { useEffect, useRef } from "react";

/** The story lights up word by word as the visitor scrolls. */
export default function Tale({ text }: { text: string }) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = section.current!;
    const words = Array.from(el.querySelectorAll("i"));
    const read = () => {
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.3 - r.top) / (r.height - window.innerHeight);
      words.forEach((w, i) => w.classList.toggle("lit", i < p * words.length));
    };
    window.addEventListener("scroll", read, { passive: true });
    read();
    return () => window.removeEventListener("scroll", read);
  }, []);

  return (
    <section ref={section} className="story" id="story" aria-label="Our story">
      <div>
        <p id="tale">
          {text.split(" ").map((word, i) => (
            <span key={i}>
              <i>{word}</i>{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
