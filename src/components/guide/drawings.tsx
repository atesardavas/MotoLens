import { BikeCopy } from "@/components/layout/motorcycle-drawing";

/* Rehberin çizimleri. Bilgi yanındaki listede de yazdığı için ekran okuyucudan gizlenir. */

type Mark = { x: number; y: number; label: string };

function Marks({ items }: { items: Mark[] }) {
  return items.map(({ x, y, label }) => (
    <g key={label}>
      <circle cx={x} cy={y} r="21" fill="var(--lamp)" />
      <text
        x={x}
        y={y + 9}
        textAnchor="middle"
        fontSize="25"
        fill="var(--lamp-foreground)"
        className="font-bold"
      >
        {label}
      </text>
    </g>
  ));
}

const cameras: (Mark & { turn: number })[] = [
  { x: 236, y: 372, label: "1", turn: 0 },
  { x: 236, y: 48, label: "2", turn: 180 },
  { x: 612, y: 210, label: "3", turn: -90 },
  { x: 48, y: 210, label: "4", turn: 90 },
  { x: 470, y: 362, label: "5", turn: -42 },
  { x: 480, y: 66, label: "6", turn: 208 },
];

/** Kuş bakışı motosiklet ve çevresindeki altı çekim noktası; ön taraf sağdadır. */
export function ShotMap() {
  return (
    <svg aria-hidden viewBox="0 0 660 420" className="h-auto w-full">
      {cameras.map(({ x, y, label, turn }) => (
        <path
          key={label}
          d="M0-10-62-104H62z"
          fill="var(--lamp)"
          opacity="0.18"
          transform={`translate(${x} ${y}) rotate(${turn})`}
        />
      ))}
      <g strokeLinecap="round" strokeLinejoin="round">
        <rect
          x="150"
          y="197"
          width="96"
          height="26"
          rx="13"
          fill="var(--bike-tire)"
        />
        <rect
          x="430"
          y="198"
          width="92"
          height="24"
          rx="12"
          fill="var(--bike-tire)"
        />
        <path
          d="M160 206c40-10 90-14 140-12v32c-50 2-100-2-140-12z"
          fill="var(--bike-paint-deep)"
        />
        <path
          d="M204 196c30-8 70-10 98-8v44c-28 2-68 0-98-8z"
          fill="var(--bike-seat)"
        />
        <path
          d="M296 210c0-36 40-42 74-34 24 6 38 20 38 34s-14 28-38 34c-34 8-74 2-74-34z"
          fill="var(--bike-paint)"
        />
        <circle cx="352" cy="210" r="11" fill="var(--bike-metal)" />
        <path
          d="M392 134c18 18 26 46 26 76s-8 58-26 76"
          fill="none"
          stroke="var(--bike-metal)"
          strokeWidth="10"
        />
        <path
          d="M392 134l-16-10M392 286l-16 10"
          stroke="var(--bike-seat)"
          strokeWidth="14"
        />
        <ellipse cx="412" cy="126" rx="10" ry="16" fill="var(--bike-metal)" />
        <ellipse cx="412" cy="294" rx="10" ry="16" fill="var(--bike-metal)" />
        <path
          d="M420 188h26c14 6 14 38 0 44h-26z"
          fill="var(--bike-paint-deep)"
        />
        <path d="M446 194c10 6 10 26 0 32z" fill="var(--lamp)" />
        <path d="M262 246h70" stroke="var(--bike-metal)" strokeWidth="14" />
      </g>
      <Marks items={cameras} />
    </svg>
  );
}

const stops: Mark[] = [
  { x: 330, y: 372, label: "1" },
  { x: 206, y: 306, label: "2" },
  { x: 74, y: 232, label: "3" },
  { x: 556, y: 372, label: "4" },
  { x: 484, y: 216, label: "5" },
  { x: 392, y: 78, label: "6" },
  { x: 268, y: 214, label: "7" },
];

/** Yerinde bakılacak yedi nokta */
export function InspectionMap() {
  return (
    <svg aria-hidden viewBox="0 20 660 400" className="h-auto w-full">
      <path d="M0 384h660" stroke="var(--hero-muted)" strokeWidth="4" />
      <BikeCopy />
      <Marks items={stops} />
    </svg>
  );
}
