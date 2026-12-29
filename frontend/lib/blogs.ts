export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: "Engineering" | "Design" | "AI" | "Craft";
  date: string;
  readTime: string;
  featured?: boolean;
  accent: string;
  author: {
    name: string;
    role: string;
  };
  sections: {
    heading?: string;
    paragraphs: string[];
    quote?: string;
  }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "physics-of-the-pinned-dot-sphere",
    title: "The Physics Behind Our Scroll-Driven Particle Globe",
    excerpt:
      "How we built a 60fps 3D projection engine on raw HTML5 Canvas—complete with golden orbital rings, live signal arcs, and a scroll-synced gravitational black hole.",
    category: "Engineering",
    date: "December 14, 2026",
    readTime: "6 min read",
    featured: true,
    accent: "from-[#2b78c4]/20 via-[#6ff3ff]/10 to-[#ffc247]/15",
    author: {
      name: "Rima Studio",
      role: "Interactive Graphics",
    },
    sections: [
      {
        paragraphs: [
          "Most 3D globes on the web ship megabytes of WebGL runtime just to spin a textured sphere. For Rima, we wanted something lighter, sharper on Retina displays, and tightly coupled to the rhythm of the page scroll.",
          "Instead of pulling in a heavy scene graph, we projected 4,600 Fibonacci-distributed surface points, 3,200 golden ring particles, and 34 procedurally cratered asteroids directly onto a 2D canvas with perspective foreshortening.",
        ],
      },
      {
        heading: "Binding Scroll Progress to Orbital Motion",
        paragraphs: [
          "Raw scroll listeners feel jittery when mapped one-to-one to rotation angles. The trick is treating scroll progress as a spring target rather than a hard coordinate. Each animation frame eases toward the target using exponential damping, so fast trackpad flicks settle with physical weight.",
          "As you pass through the pinned stage, scroll progress smoothly orbits the continents, tilts the ecliptic plane, and modulates the accretion disk around the companion black hole—while mobile touch scrolling stays completely native.",
        ],
        quote:
          "Good motion should feel like turning a brass instrument in your hand—responsive to every nudge, never fighting your momentum.",
      },
      {
        heading: "Keeping Mobile Cool at 60fps",
        paragraphs: [
          "Performance on phones matters just as much as desktop. We cap the backing pixel ratio at 2x, trim particle counts on narrow viewports, and pause the requestAnimationFrame loop automatically via IntersectionObserver the moment the globe leaves the screen.",
        ],
      },
    ],
  },
  {
    slug: "grace-with-a-voice-designing-quiet-interfaces",
    title: "Grace With a Voice: Designing Interfaces People Remember",
    excerpt:
      "Why restraint, deliberate pacing, and tactile micro-interactions outlast noisy gradients and generic SaaS templates.",
    category: "Design",
    date: "December 8, 2026",
    readTime: "4 min read",
    accent: "from-[#5B4B5F]/20 via-[#D7C2E2]/15 to-transparent",
    author: {
      name: "Rima Studio",
      role: "Design Systems",
    },
    sections: [
      {
        paragraphs: [
          "Every week another landing page arrives with ten competing animations, three floating chat bubbles, and zero breathing room. Attention is easy to grab for half a second; memory takes restraint.",
          "At Rima, our design tokens start with paper-soft surfaces in light mode, deep obsidian-plum in dark mode, and editorial serif headings paired with crisp system sans-serif UI chrome.",
        ],
      },
      {
        heading: "Let One Hero Moment Carry the Room",
        paragraphs: [
          "When every card bounces and glows, nothing feels special. We concentrate motion into intentional focal points: the opening mark settling into the header, the scroll-driven orbital globe, and the manifesto that illuminates word by word as you read.",
        ],
        quote:
          "Some things shout to be noticed. We would rather be remembered.",
      },
      {
        heading: "Accessibility Without Compromise",
        paragraphs: [
          "Every interactive surface honors prefers-reduced-motion, high-contrast media queries, 44px minimum touch targets, and full keyboard focus rings. Beauty that excludes half your audience isn't finished craft.",
        ],
      },
    ],
  },
  {
    slug: "identifying-ai-vs-real-content-at-scale",
    title: "Identifying AI vs. Real Content Without Breaking Trust",
    excerpt:
      "A look inside the signals, provenance checks, and transparent UX patterns behind our AI Content Detector experience.",
    category: "AI",
    date: "November 29, 2026",
    readTime: "5 min read",
    accent: "from-[#7dff9b]/15 via-[#2b78c4]/15 to-transparent",
    author: {
      name: "Rima Studio",
      role: "Applied AI",
    },
    sections: [
      {
        paragraphs: [
          "Synthetic text and imagery have crossed the threshold where human intuition alone can no longer separate authentic media from generated artifacts. Yet binary '100% AI' badges often do more harm than good.",
          "Our approach pairs statistical cadence analysis and visual artifact inspection with calibrated confidence intervals—showing users what triggered a signal instead of hiding behind an opaque score.",
        ],
      },
      {
        heading: "Designing for Clarity Over Fear",
        paragraphs: [
          "Detection tools should empower editors, educators, and creators to verify provenance quickly. Clean drag-and-drop workflows, transparent breakdowns, and zero dark patterns turn verification into an everyday habit.",
        ],
      },
    ],
  },
  {
    slug: "building-rima-with-nextjs-16-and-tailwind-4",
    title: "Building Rima on Next.js 16, React 19, and Tailwind CSS 4",
    excerpt:
      "Practical notes from migrating to Turbopack CSS, partial prefetching, and React 19 server-first architecture.",
    category: "Craft",
    date: "November 18, 2026",
    readTime: "5 min read",
    accent: "from-[#ff7ad9]/15 via-[#5B4B5F]/15 to-transparent",
    author: {
      name: "Rima Studio",
      role: "Web Platform",
    },
    sections: [
      {
        paragraphs: [
          "Next.js 16 and Tailwind CSS 4 remove layers of configuration glue that used to slow down frontend iteration. With Turbopack handling CSS compilation natively and React 19 powering our Server Components, most of Rima ships zero client JavaScript outside the interactive canvas and navigation shell.",
        ],
      },
      {
        heading: "Server-First Content, Client-Only Motion",
        paragraphs: [
          "By keeping our editorial pages, metadata, and blog routes strictly server-rendered while isolating canvas physics and scroll listeners inside small client islands, we get instant first paints and rock-solid Core Web Vitals on both desktop and mobile.",
        ],
      },
    ],
  },
];

export const BLOG_CATEGORIES = ["All", "Engineering", "Design", "AI", "Craft"] as const;

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
