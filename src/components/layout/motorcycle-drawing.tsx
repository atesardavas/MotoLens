import type { ReactNode } from "react";

function Pin({
  x,
  y,
  children,
}: {
  x: number;
  y: number;
  children: ReactNode;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="21"
        fill="var(--primary-foreground)"
        stroke="none"
      />
      <text
        x={x}
        y={y + 9}
        textAnchor="middle"
        fontSize="26"
        fill="var(--primary)"
        stroke="none"
        className="font-sans font-semibold"
      >
        {children}
      </text>
    </g>
  );
}

/**
 * Motolens'in ana görseli: düz çizgi fotoğrafta görülebilen, kesik çizgi
 * fotoğraftan anlaşılmayan bölgedir. Bilgi yanındaki listede de yazdığı için
 * çizim ekran okuyucudan gizlenir. Sıfırdan çizilmiştir.
 */
export function MotorcycleDrawing({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 660 400"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Zemin */}
      <path d="M20 382h620" strokeWidth="2" className="text-primary-muted" />

      {/* Jant ve lastikler */}
      {[142, 516].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="298" r="82" strokeWidth="7" />
          <circle cx={cx} cy="298" r="60" />
          <circle cx={cx} cy="298" r="13" />
          <path
            strokeWidth="3"
            d={`M${cx} 285v-47M${cx + 12.4} 294l44.7-14.5M${cx + 7.6} 308.5l27.6 38M${cx - 7.6} 308.5l-27.6 38M${cx - 12.4} 294l-44.7-14.5`}
          />
        </g>
      ))}

      {/* Çatal, ön çamurluk */}
      <path d="M509 286 436 122M523 282 452 118" />
      <path d="M452 232c34-28 82-28 114 2" />

      {/* Gidon, ayna, far, gösterge */}
      <path d="M440 120 408 92l-30 4" strokeWidth="6" />
      <path d="m414 92 10-34" strokeWidth="3" />
      <ellipse
        cx="428"
        cy="48"
        rx="20"
        ry="12"
        transform="rotate(-12 428 48)"
      />
      <path d="M452 122c22-14 46-6 48 18 0 18-16 28-36 24Z" />

      {/* Depo */}
      <path d="M428 146c-16-34-84-42-122-8l-24 40 104 14c26 2 48-16 42-46Z" />

      {/* Sele ve kuyruk */}
      <path d="M288 168c-34 16-70 8-98-10l-68-26-14 12 70 40 104 6" />
      <path d="m108 144-6 14 28 6" strokeWidth="3" />

      {/* Motor gövdesi */}
      <path d="M300 208h88l14 40-22 46-88 4-26-34Z" />
      <path d="m392 214 26 34-16 22" />

      {/* Salıncak ve zincir */}
      <path d="M270 270 146 288M272 288 150 308" />
      <circle cx="142" cy="298" r="27" strokeWidth="3" />
      <circle cx="276" cy="276" r="13" strokeWidth="3" />
      <path d="m140 271 134-8M144 325l134-36" strokeWidth="3" />

      {/* Egzoz */}
      <path d="M402 262c14 34 2 62-34 64" />
      <path d="M370 318h-98l-26 10v14l26 6h98c14 0 14-30 0-30Z" />

      {/* Fotoğraftan anlaşılmayanlar: kesik çizgi */}
      <g strokeDasharray="3 9" className="text-primary-muted">
        <path d="M438 134 286 232l-12 34M438 134l-26 74" />
        <path d="M322 222h40v28h-40zM342 250v22" />
        <circle cx="342" cy="280" r="9" />
        <circle cx="516" cy="298" r="36" />
      </g>

      <Pin x={428} y={48}>
        1
      </Pin>
      <Pin x={348} y={150}>
        2
      </Pin>
      <Pin x={74} y={232}>
        3
      </Pin>
      <Pin x={206} y={284}>
        4
      </Pin>
      <Pin x={318} y={350}>
        5
      </Pin>
      <Pin x={342} y={250}>
        A
      </Pin>
      <Pin x={516} y={298}>
        B
      </Pin>
      <Pin x={446} y={196}>
        C
      </Pin>
    </svg>
  );
}
