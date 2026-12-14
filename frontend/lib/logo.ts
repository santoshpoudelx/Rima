import { FRAMES } from "./frames";

export const PLAY = (FRAMES.length - 1) / 60; // one full logo animation (s)
export const HIT = 63 / 60; // when the right leg strikes (s)
export const SPEED = 1; // speed of the logo animation (1 = normal)
export const FOOT = 507; // x position of the right foot inside the SVG
export const BASE = (620 - 283) / 340; // ground line, as a fraction of the logo box

const NUMS = FRAMES.map((f) => (f.match(/-?[\d.]+/g) ?? []).map(Number));

/** Path at time t (seconds), blended between steps so it stays smooth on any screen. */
export function poseAt(t: number): string {
  const q = Math.min(Math.max(t * 60, 0), FRAMES.length - 1);
  const i = Math.floor(q);
  const j = Math.min(i + 1, FRAMES.length - 1);
  const u = q - i;
  const a = NUMS[i];
  const b = NUMS[j];
  let d = "";
  for (let k = 0; k < a.length; k += 2) {
    const x = a[k] + (b[k] - a[k]) * u;
    const y = a[k + 1] + (b[k + 1] - a[k + 1]) * u;
    d += `${k ? " L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

export interface SmashParts {
  ring: SVGEllipseElement;
  body: SVGGElement;
  sparks: SVGGElement;
  dust: SVGGElement;
}

/** Draws the impact effect; s = seconds since the strike (negative clears it). */
export function smash({ ring, body, sparks, dust }: SmashParts, s: number): void {
  const on = s >= 0 && s < 0.7;
  const r = on ? Math.min(s / 0.5, 1) : 1;
  ring.setAttribute("rx", String(20 + 130 * r));
  ring.setAttribute("ry", String(5 + 28 * r));
  ring.setAttribute("stroke-width", String(10 * (1 - r)));
  ring.setAttribute("opacity", String(on ? 1 - r : 0));

  // the whole mark recoils, then settles
  body.setAttribute(
    "transform",
    on ? `translate(0 ${(16 * Math.exp(-9 * s) * Math.sin(30 * s)).toFixed(2)})` : "",
  );

  const k = Math.min(s / 0.4, 1);
  sparks.innerHTML =
    on && s < 0.4
      ? [-170, -148, -122, -58, -32, -10]
          .map((a) => {
            const x = Math.cos((a * Math.PI) / 180);
            const y = Math.sin((a * Math.PI) / 180);
            const near = 40 + 80 * k;
            const far = near + 45 * (1 - k);
            return `<line opacity="${1 - k}" x1="${FOOT + x * near}" y1="${625 + y * near}" x2="${FOOT + x * far}" y2="${625 + y * far}"/>`;
          })
          .join("")
      : "";

  dust.innerHTML = on
    ? [[-260, -330], [-170, -470], [-90, -260], [80, -300], [160, -440], [270, -280], [-320, -150], [320, -170]]
        .map(
          ([vx, vy], n) =>
            `<circle cx="${FOOT + vx * s}" cy="${628 + vy * s + 650 * s * s}" r="${((n % 3) + 5) * (1 - s / 0.7)}"/>`,
        )
        .join("")
    : "";
}
