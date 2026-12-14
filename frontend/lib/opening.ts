import { BASE, FOOT, HIT, PLAY, SPEED, poseAt, smash, type SmashParts } from "./logo";

export const REPLAY_EVENT = "replay-opening";

export interface OpeningElements extends SmashParts {
  site: HTMLElement;
  veil: HTMLElement;
  slot: HTMLButtonElement;
  logo: SVGSVGElement;
  mark: SVGPathElement;
}

/** Runs the opening sequence. Returns a cleanup function. */
export function startOpening(el: OpeningElements): () => void {
  const { site, veil, slot, logo, mark } = el;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0;
  let clock = 0;
  let busy = false;
  let loaded = document.readyState === "complete";
  let fade: Animation | undefined;

  const onLoad = () => (loaded = true);
  const pose = (t: number) => mark.setAttribute("d", poseAt(t));

  // a ring that spreads across the screen from a point
  function pulse(x: number, y: number, size: number, ms: number) {
    const ring = document.body.appendChild(document.createElement("div"));
    ring.className = "pulse";
    Object.assign(ring.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` });
    ring
      .animate(
        { transform: ["scale(0)", "scale(1)"], opacity: [0.5, 0] },
        { duration: ms, easing: "cubic-bezier(.1,.7,.3,1)" },
      )
      .finished.then(() => ring.remove())
      .catch(() => ring.remove());
  }

  function play(done: () => void) {
    cancelAnimationFrame(raf);
    let start: number | undefined;
    let struck = false;
    const tick = (now: number) => {
      start ??= now;
      const t = ((now - start) / 1000) * SPEED;
      clock = t;
      pose(t);
      smash(el, t - HIT);
      if (!struck && t >= HIT) {
        struck = true;
        const matrix = logo.getScreenCTM();
        if (busy && matrix) {
          const p = new DOMPoint(FOOT, 630).matrixTransform(matrix);
          pulse(p.x, p.y, Math.max(window.innerWidth, window.innerHeight) * 1.6, 900);
        }
      }
      if (t < (busy && loaded ? HIT + 0.03 : PLAY)) raf = requestAnimationFrame(tick);
      else done();
    };
    raf = requestAnimationFrame(tick);
  }

  function finish() {
    pose(0);
    smash(el, -1);
    site.classList.remove("opening", "closed");
    logo.style.transform = "";
    fade?.cancel();
    busy = false;
  }

  // one quick leap from the middle of the screen into the header
  function land() {
    const from = logo.getBoundingClientRect();
    const to = slot.getBoundingClientRect();
    const S0 = from.width;
    const S1 = to.width;
    const x0 = from.left + S0 / 2;
    const y0 = from.top + S0 * BASE;
    const x1 = to.left + S1 / 2;
    const y1 = to.top + S1 * BASE;
    const LIFT = Math.min(60, (y0 - y1) * 0.18); // small enough never to overshoot
    const PUSH = 80;
    const LEAP = 450;
    const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
    const hit = clock;
    let start: number | undefined;
    let shown = false;

    fade = veil.animate({ opacity: [1, 0] }, { duration: 300, delay: PUSH + 80, fill: "forwards" });

    const run = (now: number) => {
      start ??= now;
      const ms = now - start;
      if (ms >= PUSH + LEAP) return finish();

      const t = hit + (ms / 1000) * SPEED; // the logo finishes its move while it flies
      pose(t);
      smash(el, t - HIT);

      let x = x0;
      let y = y0;
      let size = S0;
      let k = 0; // above 0 squashes, below 0 stretches
      if (ms < PUSH) {
        k = 0.16 * Math.sin((Math.PI * ms) / PUSH);
      } else {
        const p = (ms - PUSH) / LEAP;
        const q = 1 - Math.pow(1 - p, 3);
        x = lerp(x0, x1, q);
        y = lerp(y0, y1, q) - LIFT * 4 * q * (1 - q);
        size = S0 * Math.pow(S1 / S0, q);
        k = -0.08 * Math.sin(Math.PI * q);
        if (!shown && p > 0.35) {
          shown = true;
          site.classList.remove("closed");
        }
      }
      const sx = 1 + k;
      const sy = 1 - k;
      logo.style.transform = `translate(${x - (size * sx) / 2 - from.left}px, ${y - size * sy * BASE - from.top}px) scale(${(size / S0) * sx}, ${(size / S0) * sy})`;
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
  }

  function open() {
    if (busy) return;
    busy = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    site.classList.add("opening", "closed");
    pose(0);
    smash(el, -1);
    if (still) return finish();
    // only repeats if the page is genuinely still loading
    const next = () => (loaded ? land() : play(next));
    play(next);
  }

  const replayLogo = () => {
    if (!busy && !still) play(() => smash(el, -1));
  };

  window.addEventListener("load", onLoad);
  window.addEventListener(REPLAY_EVENT, open);
  slot.addEventListener("click", replayLogo);
  history.scrollRestoration = "manual";
  open();

  return () => {
    cancelAnimationFrame(raf);
    fade?.cancel();
    window.removeEventListener("load", onLoad);
    window.removeEventListener(REPLAY_EVENT, open);
    slot.removeEventListener("click", replayLogo);
    document.querySelectorAll(".pulse").forEach((p) => p.remove());
    logo.style.transform = "";
  };
}
