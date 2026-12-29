type Pin = { x: number; y: number; label: string };

const pins: Pin[] = [
  { x: 428, y: 48, label: "1" },
  { x: 348, y: 150, label: "2" },
  { x: 74, y: 232, label: "3" },
  { x: 206, y: 284, label: "4" },
  { x: 318, y: 342, label: "5" },
  { x: 342, y: 238, label: "A" },
  { x: 516, y: 298, label: "B" },
  { x: 446, y: 196, label: "C" },
];

/** İşaretlerin sırası ışığın geçişini izler: soldaki önce çıkar (globals.css, .pin). */
const orderStyle = (x: number) =>
  ({ "--x": (x / 660).toFixed(2) }) as React.CSSProperties;

function Wheel({ cx }: { cx: number }) {
  return (
    <g className="wheel" fill="none" stroke="var(--bike-metal)">
      <circle
        cx={cx}
        cy="298"
        r="73"
        stroke="var(--bike-tire)"
        strokeWidth="22"
      />
      <circle cx={cx} cy="298" r="57" strokeWidth="6" />
      <path
        strokeWidth="7"
        d={`M${cx} 298v-56M${cx} 298l53-17M${cx} 298l33 45M${cx} 298l-33 45M${cx} 298l-53-17`}
      />
      <circle cx={cx} cy="298" r="15" fill="var(--bike-metal)" stroke="none" />
    </g>
  );
}

function Body() {
  return (
    <g
      className="bike-body"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Salıncak, çatal, ön çamurluk */}
      <path
        d="M276 278 142 298"
        stroke="var(--bike-metal-deep)"
        strokeWidth="15"
      />
      <path d="M516 298 444 120" stroke="var(--bike-metal)" strokeWidth="15" />
      <path
        d="M446 226c34-30 92-32 126 6-40-14-84-12-116 12z"
        fill="var(--bike-paint)"
      />

      {/* Şasi ve motor */}
      <path
        d="M286 200 438 150 420 262 310 292 262 262z"
        fill="var(--bike-seat)"
      />
      <path
        d="M300 208h88l14 40-22 46-88 4-26-34Z"
        fill="var(--bike-metal-deep)"
      />
      <path
        d="M312 222h72M308 236h82M306 250h84"
        stroke="var(--bike-metal)"
        strokeWidth="5"
      />
      <circle cx="342" cy="274" r="17" fill="var(--bike-metal)" />

      {/* Egzoz */}
      <path
        d="M402 258c18 38 2 66-36 70"
        stroke="var(--bike-metal)"
        strokeWidth="13"
      />
      <path
        d="M372 314h-102l-34 9v20l34 7h102c16 0 16-36 0-36Z"
        fill="var(--bike-metal)"
      />

      {/* Sele ve kuyruk */}
      <path
        d="M292 166c-34 18-72 8-102-10l-76-30-10 14 72 48 110 8z"
        fill="var(--bike-seat)"
      />
      <path
        d="m104 140 72 48 110 8 4-12c-60 2-104-14-150-46z"
        fill="var(--bike-paint-deep)"
      />

      {/* Depo */}
      <path
        d="M430 146c-16-36-88-46-128-8l-24 46 112 16c26 2 50-22 40-54Z"
        fill="var(--bike-paint)"
      />
      <path
        d="M314 146c26-22 66-22 92-6-32-6-62-2-92 6z"
        fill="var(--hero-foreground)"
        opacity="0.35"
      />

      {/* Gidon, ayna, far */}
      <path
        d="M442 122 408 92l-30 4"
        stroke="var(--bike-metal)"
        strokeWidth="9"
      />
      <path d="m414 92 10-34" stroke="var(--bike-metal)" strokeWidth="5" />
      <ellipse
        cx="428"
        cy="48"
        rx="21"
        ry="13"
        fill="var(--bike-metal)"
        transform="rotate(-12 428 48)"
      />
      <path
        d="M450 120c24-16 50-6 52 18 0 20-18 30-40 26Z"
        fill="var(--bike-paint-deep)"
      />
      <path d="M486 122c14 4 18 22 6 34-8-10-10-22-6-34z" fill="var(--lamp)" />
    </g>
  );
}

function Bike() {
  return (
    <>
      <Wheel cx={142} />
      <Wheel cx={516} />
      <Body />
    </>
  );
}

/** Kesik çizgi: fotoğraftan anlaşılmayan bölgeler (motorun içi, şasi, fren). */
function UnseenParts() {
  return (
    <g
      fill="none"
      stroke="var(--hero-muted)"
      strokeWidth="4"
      strokeDasharray="4 9"
      strokeLinecap="round"
    >
      <path d="M438 134 286 232l-12 34M438 134l-26 74" />
      <path d="M316 214h52v44h-52z" />
      <circle cx="516" cy="298" r="36" />
    </g>
  );
}

/**
 * Motolens'in ana görseli, sıfırdan çizilmiştir. Motosiklet gelir, bir ışık üstünden
 * geçer ve numaralar çıkar: numara fotoğrafta görülebilen, harf ve kesik çizgi
 * fotoğraftan anlaşılmayan bölgedir. Bilgi yanındaki listede de yazdığı için çizim
 * ekran okuyucudan gizlenir. Koyu "hero" zeminde kullanılır.
 */
export function MotorcycleInspection() {
  return (
    <div aria-hidden className="stage">
      <div className="ride">
        <svg viewBox="0 0 660 400" className="h-auto w-full">
          <Bike />
          <UnseenParts />
        </svg>
      </div>
      <div className="night" />
      <div className="beam" />
      <svg viewBox="0 0 660 400" className="absolute inset-0 h-full w-full">
        {pins.map(({ x, y, label }) => (
          <g key={label} className="pin" style={orderStyle(x)}>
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
        ))}
      </svg>
    </div>
  );
}

type MotorcycleArrivalProps = {
  className?: string;
  /** İnceleme sürerken ışık motosikletin üstünden iki kez geçer. */
  scanning?: boolean;
};

/** Küçük sahne: motosiklet gelir, durur ve farını yakar. Sayfada bir kez kullanılır. */
export function MotorcycleArrival({
  className = "",
  scanning = false,
}: MotorcycleArrivalProps) {
  return (
    <div aria-hidden className={`stage ${className}`}>
      <svg viewBox="0 0 1100 392" className="block h-auto w-full">
        <defs>
          <linearGradient id="far-isigi">
            <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.45" />
            <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M494 138 1100 20v360H700Z"
          fill="url(#far-isigi)"
          className="headlight"
        />
        <path d="M0 384h1100" stroke="var(--hero-muted)" strokeWidth="4" />
        <g className="ride">
          <Bike />
        </g>
      </svg>
      {scanning ? <div className="beam beam-repeat" /> : null}
    </div>
  );
}

/** Örnek bulgunun resmi: çizimin zincir ve arka tekerlek bölgesi. */
export function ChainCloseUp() {
  return (
    <div aria-hidden className="surface-hero stage aspect-2/1">
      <svg
        viewBox="40 200 290 145"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <Bike />
      </svg>
      <div className="light-pass light-pass-scroll" />
    </div>
  );
}
