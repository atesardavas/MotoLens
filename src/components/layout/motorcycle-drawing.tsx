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
      {/* Lastiğin üstüne düşen ışık: koyu zeminde lastiği ayırır. */}
      <path
        d={`M${cx - 68} 250a83 83 0 0 1 136 0`}
        stroke="var(--hero-muted)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx={cx} cy="298" r="57" strokeWidth="6" />
      <path
        strokeWidth="7"
        d={`M${cx} 298v-56M${cx} 298l53-17M${cx} 298l33 45M${cx} 298l-33 45M${cx} 298l-53-17`}
      />
      {/* Fren diski */}
      <circle
        cx={cx}
        cy="298"
        r="27"
        stroke="var(--bike-metal-deep)"
        strokeWidth="7"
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
      {/* Zincir ve arka amortisör */}
      <path
        d="M142 273 302 266M142 323l160-26"
        stroke="var(--bike-metal-deep)"
        strokeWidth="5"
      />
      <path d="M252 188 222 284" stroke="var(--bike-metal)" strokeWidth="5" />
      <path
        d="m238 206 22 10M233 222l22 10M228 238l22 10M223 254l22 10"
        stroke="var(--bike-metal)"
        strokeWidth="6"
      />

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
      <circle cx="342" cy="274" r="7" fill="var(--bike-metal-deep)" />
      <path
        d="M396 206 424 176"
        stroke="var(--bike-metal-deep)"
        strokeWidth="9"
      />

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
      <path d="M286 332h78" stroke="var(--bike-metal-deep)" strokeWidth="5" />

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

      <path
        d="M306 180c40 6 84 6 118-8"
        stroke="var(--bike-paint-deep)"
        strokeWidth="7"
      />
      {/* Stop lambası */}
      <path d="m104 136 16 10-6 12-16-10z" fill="var(--bike-rust)" />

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

const BIKE_ID = "motosiklet";

/**
 * Motosikletin kopyası (660 × 400). Çizim sayfaya bir kez iner; sayfada
 * MotorcycleInspection veya BikeDefinition bulunmalıdır.
 */
export function BikeCopy(props: React.SVGProps<SVGUseElement>) {
  return <use href={`#${BIKE_ID}`} {...props} />;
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

/** Görünmeyen asıl çizim: sahnesi olmayan sayfada BikeCopy'nin kaynağıdır. */
export function BikeDefinition() {
  return (
    <svg aria-hidden className="absolute size-0">
      <g id={BIKE_ID}>
        <Bike />
      </g>
    </svg>
  );
}

/** Garaj: asılı lamba, ışık konisi, duvardaki takımlar ve zemin. */
function Garage() {
  return (
    <svg viewBox="0 0 660 520" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="lamba-isigi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.5" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0.04" />
        </linearGradient>
        <radialGradient id="zemin-isigi">
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.4" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Takım panosu */}
      <g
        fill="none"
        stroke="var(--hero-muted)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.4"
      >
        <path d="M20 62h196M56 62v14M100 62v14M144 62v14M188 62v14" />
        {/* Anahtar */}
        <path d="M48 80c-12 8-10 26 2 30v58c0 8 12 8 12 0v-58c12-4 14-22 2-30v14H48z" />
        {/* Tornavida */}
        <path d="M94 78h12v36H94zM100 114v44M95 158h10" />
        {/* Çekiç */}
        <path d="M126 80h36v16h-36zM140 96h8v72h-8z" />
        {/* Lokma kolu */}
        <path d="M188 78a10 10 0 1 1 0 20a10 10 0 1 1 0-20M188 98v62M178 160h20" />
        {/* Raf ve kask */}
        <path d="M492 150h148M512 150v18M620 150v18" />
        <path d="M530 148c-10-52 74-66 86-14l2 14z" />
        <path d="M576 112c16-6 34 2 40 18l-34 2c-8-4-10-12-6-20z" />
      </g>

      {/* Zemin */}
      <ellipse cx="330" cy="494" rx="330" ry="26" fill="url(#zemin-isigi)" />

      {/* Lamba */}
      <path d="M288 52h84l182 440H106z" fill="url(#lamba-isigi)" />
      <path d="M330 0v18" stroke="var(--hero-muted)" strokeWidth="4" />
      <path d="M316 18h28l30 36h-88z" fill="var(--bike-metal)" />
      <path d="M294 54h72c-6 14-66 14-72 0z" fill="var(--lamp)" />
    </svg>
  );
}

/**
 * Motolens'in ana görseli, sıfırdan çizilmiştir. Motosiklet garaja girer, bir ışık
 * üstünden geçer ve numaralar çıkar: numara fotoğrafta görülebilen, harf ve kesik
 * çizgi fotoğraftan anlaşılmayan bölgedir. Bilgi altındaki listede de yazdığı için
 * çizim ekran okuyucudan gizlenir. Koyu "hero" zeminde kullanılır.
 */
export function MotorcycleInspection() {
  return (
    <div aria-hidden className="stage">
      <Garage />
      <div className="ride">
        <svg viewBox="0 -112 660 520" className="h-auto w-full">
          <g id={BIKE_ID}>
            <Bike />
          </g>
          <UnseenParts />
        </svg>
      </div>
      <div className="night" />
      <div className="beam" />
      <svg viewBox="0 -112 660 520" className="absolute inset-0 h-full w-full">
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
