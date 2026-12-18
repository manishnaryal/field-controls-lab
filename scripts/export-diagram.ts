import { writeFileSync } from "node:fs";
import { driveStep } from "../lib/simulations/classical";

// The banner is a plot of the same unit step students explore in Root locus.
// Keep all coordinates in the SVG viewBox, with the origin at (57, 258).
const gain = 25;
const damping = 2;
const spacing = Math.PI / Math.sqrt(gain - damping ** 2 / 4);
const point = (seconds: number) => ({
  x: (57 + 128 * seconds).toFixed(2),
  y: (258 - 132 * driveStep(gain, damping, seconds)).toFixed(2),
});
const trace = Array.from({ length: 481 }, (_, i) => {
  const { x, y } = point(i / 100);
  return `${x},${y}`;
}).join(" ");
const peaks = Array.from({ length: 6 }, (_, i) => {
  const { x, y } = point((i + 1) * spacing);
  return `<path d="M${x} ${y}V258" stroke="#59caff" stroke-opacity=".36" stroke-dasharray="3 5"/>
    <circle cx="${x}" cy="${y}" r="8" fill="#5affff" fill-opacity=".12"/>
    <circle cx="${x}" cy="${y}" r="3.4" fill="#061f3e" stroke="#c8fcff" stroke-width="1.7"/>`;
}).join("\n    ");
const ticks = Array.from({ length: 46 }, (_, i) =>
  `M${(57 + i * 12.8).toFixed(1)} 258v${i % 5 === 0 ? 8 : 3}`,
).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 310" width="680" height="310">
  <title>Underdamped response to a unit step</title>
  <defs>
    <radialGradient id="halo">
      <stop stop-color="#1369b6" stop-opacity=".4"/>
      <stop offset="1" stop-color="#1369b6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#06edff" stop-opacity=".28"/>
      <stop offset="1" stop-color="#167ef1" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="signal">
      <stop stop-color="#2e88ff"/>
      <stop offset=".13" stop-color="#83faff"/>
      <stop offset=".65" stop-color="#38caff"/>
      <stop offset="1" stop-color="#36adff" stop-opacity=".2"/>
    </linearGradient>
    <polyline id="curve" points="${trace}"/>
  </defs>
  <ellipse cx="292" cy="154" rx="355" ry="209" fill="url(#halo)"/>
  <g fill="none" stroke="#63a2d4" stroke-width="1">
    <path d="M57 32V258H648${ticks}" opacity=".6"/>
    <path d="M48 60h18M48 126h18M48 192h18M48 258h18" opacity=".75"/>
    <path d="M0 258H57V126H664" stroke="#a8d4ff" stroke-dasharray="7 7" opacity=".85"/>
    <path d="M57 60H638M57 192H638" stroke-dasharray="2 6" opacity=".45"/>
  </g>
  <polygon points="${trace} 671.4,258" fill="url(#area)"/>
  <g fill="none" stroke-linejoin="round" stroke-linecap="round">
    <use href="#curve" stroke="#12ccff" stroke-opacity=".08" stroke-width="15"/>
    <use href="#curve" stroke="#12ccff" stroke-opacity=".16" stroke-width="7"/>
    <use href="#curve" stroke="url(#signal)" stroke-width="2.8"/>
    ${peaks}
  </g>
</svg>
`;
writeFileSync("public/step-response.svg", svg);
