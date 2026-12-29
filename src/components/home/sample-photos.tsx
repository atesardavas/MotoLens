import type { ReactNode } from "react";

import { BikeCopy } from "@/components/layout/motorcycle-drawing";

import { ChainDrawing } from "./drawings";

/** Örnek rapordaki tek "fotoğraf"; kutusunu doldurur. */
function Shot({ viewBox, children }: { viewBox: string; children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid slice"
      className="block h-full w-full"
      fill="none"
    >
      {children}
    </svg>
  );
}

const mark = {
  fill: "none",
  stroke: "var(--lamp)",
  strokeWidth: 5,
} as const;

function WholeBike() {
  return (
    <Shot viewBox="-40 -60 740 555">
      <path d="M-40 384h740v120H-40z" fill="var(--hero-deep)" />
      <BikeCopy />
    </Shot>
  );
}

function ScratchedTank() {
  return (
    <Shot viewBox="258 84 200 150">
      <BikeCopy />
      <path
        d="m318 166 44-12 6 4 30-9"
        stroke="var(--hero-foreground)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx="358" cy="159" rx="54" ry="20" {...mark} strokeWidth="3" />
    </Shot>
  );
}

function Chain() {
  return (
    <span className="relative block h-full w-full">
      <ChainDrawing />
    </span>
  );
}

const rows = [0, 1, 2, 3, 4, 5];

function WornTire() {
  return (
    <Shot viewBox="0 0 240 180">
      <path
        d="M44 0c-14 60-14 120 0 180h152c14-60 14-120 0-180z"
        fill="var(--bike-seat)"
      />
      <g stroke="var(--bike-tire)" strokeWidth="9" strokeLinecap="round">
        {rows.map((row) => (
          <path
            key={row}
            d={`M84 ${row * 36 - 6}l-34 22M156 ${row * 36 - 6}l34 22`}
          />
        ))}
      </g>
      <path d="M92 0h56v180H92z" fill="var(--bike-metal-deep)" />
      <path d="M120 0v180" stroke="var(--bike-tire)" strokeWidth="2" />
      <ellipse cx="120" cy="90" rx="46" ry="66" {...mark} strokeWidth="4" />
    </Shot>
  );
}

function EngineStain() {
  return (
    <Shot viewBox="236 196 220 165">
      <BikeCopy />
      <path
        d="M288 290c18 8 52 10 74-2 6 14-8 20-20 18-6 12-18 10-22 2-14 4-32-4-32-18z"
        fill="var(--bike-tire)"
      />
      <ellipse cx="326" cy="299" rx="56" ry="22" {...mark} strokeWidth="3" />
    </Shot>
  );
}

/** Karanlık çekilmiş gösterge: çoğu yer kesik çizgidir. */
function DarkGauge() {
  return (
    <Shot viewBox="0 0 240 180">
      <path d="M0 0h240v180H0z" fill="var(--bike-tire)" />
      <g
        stroke="var(--hero-muted)"
        strokeWidth="4"
        strokeDasharray="4 10"
        strokeLinecap="round"
        opacity="0.8"
      >
        <circle cx="92" cy="92" r="54" />
        <circle cx="174" cy="104" r="34" />
        <path d="M92 92 62 64M174 104l16-18M20 160c60-14 140-14 200 0" />
      </g>
    </Shot>
  );
}

/** Sırası, mockReport bulgularının `photoIndex` değeridir. */
export const samplePhotos: ReactNode[] = [
  <WholeBike key="genel" />,
  <ScratchedTank key="depo" />,
  <Chain key="zincir" />,
  <WornTire key="lastik" />,
  <EngineStain key="motor" />,
  <DarkGauge key="gosterge" />,
];
