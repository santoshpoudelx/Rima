"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/** Fades its content up when it scrolls into view. */
export default function Rise({ as: Tag = "div", children }: { as?: ElementType; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setSeen(true),
      { threshold: 0.2 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={seen ? "rise in" : "rise"}>
      {children}
    </Tag>
  );
}
