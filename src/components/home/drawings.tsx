import { BikeCopy } from "@/components/layout/motorcycle-drawing";
import type { RiskLevel } from "@/lib/analysis";

/*
 * Ana sayfanın çizimleri; hepsi Motolens için sıfırdan çizildi. Anlattıkları yanlarındaki
 * metinde de yazdığı için ekran okuyucudan gizlenir. Kural her yerde aynıdır:
 * düz çizgi görülen, kesik çizgi görülemeyen.
 */

const round = (value: number) => Math.round(value * 10) / 10;

const SPROCKET = { x: 190, y: 210, radius: 118, teeth: 24 };

/** Zincirin pimleri: alttan gelir, dişlinin solundan döner, üstten çıkar. */
function getChainPins(): [number, number][] {
  const { x, y, radius, teeth } = SPROCKET;
  const pitch = (2 * Math.PI * radius) / teeth;
  const straight = Array.from({ length: 16 }, (_, index) => index + 1);
  const slope = 0.05;
  const bottom = straight
    .toReversed()
    .map((n): [number, number] => [
      x + n * pitch,
      y + radius - n * pitch * slope,
    ]);
  const arc = Array.from({ length: teeth / 2 + 1 }, (_, n) => {
    const angle = Math.PI / 2 + (n * 2 * Math.PI) / teeth;
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)] as [
      number,
      number,
    ];
  });
  const top = straight.map((n): [number, number] => [
    x + n * pitch,
    y - radius + n * pitch * slope,
  ]);
  return [...bottom, ...arc, ...top];
}

const chainPins = getChainPins();
/** Paslı baklalar; işaret çemberi bunların çevresindedir. */
const RUSTY_FROM = 32;
const RUSTY_TO = 40;

/** Örnek bulgunun resmi: arka dişli ve paslanmış zincir. */
export function ChainCloseUp({ className = "" }: { className?: string }) {
  const { x, y, radius, teeth } = SPROCKET;
  return (
    <div aria-hidden className={`surface-hero stage ${className}`}>
      <svg
        viewBox="0 0 640 420"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <circle
          cx={x}
          cy={y}
          r="250"
          fill="none"
          stroke="var(--bike-tire)"
          strokeWidth="90"
        />
        <circle
          cx={x}
          cy={y}
          r="196"
          fill="none"
          stroke="var(--bike-metal-deep)"
          strokeWidth="14"
        />
        <path
          d={`M${x} ${y} 660 150v70z`}
          fill="var(--bike-seat)"
          stroke="var(--bike-seat)"
          strokeWidth="40"
          strokeLinejoin="round"
        />
        {/* Dişli */}
        {Array.from({ length: teeth }, (_, index) => (
          <path
            key={index}
            d={`M${x - 9} ${y - radius + 14}l5-20h8l5 20z`}
            fill="var(--bike-metal)"
            transform={`rotate(${(index * 360) / teeth + 7.5} ${x} ${y})`}
          />
        ))}
        <circle cx={x} cy={y} r={radius - 12} fill="var(--bike-metal)" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <circle
            key={angle}
            cx={x}
            cy={y - 68}
            r="23"
            fill="var(--hero)"
            transform={`rotate(${angle} ${x} ${y})`}
          />
        ))}
        <circle cx={x} cy={y} r="34" fill="var(--bike-metal-deep)" />
        <path
          d={`M${x - 17} ${y - 10}l17-10 17 10v20l-17 10-17-10z`}
          fill="var(--bike-metal)"
        />

        {/* Baklalar: dar ve geniş plaka sırayla */}
        {chainPins.slice(1).map(([endX, endY], index) => {
          const [startX, startY] = chainPins[index];
          const isRusty = index >= RUSTY_FROM && index < RUSTY_TO;
          const isWide = index % 2 === 0;
          const plain = isWide ? "var(--bike-metal)" : "var(--bike-metal-deep)";
          return (
            <path
              key={index}
              d={`M${round(startX)} ${round(startY)}L${round(endX)} ${round(endY)}`}
              stroke={isRusty ? "var(--bike-rust)" : plain}
              strokeOpacity={isRusty && !isWide ? 0.75 : 1}
              strokeWidth={isWide ? 24 : 17}
              strokeLinecap="round"
            />
          );
        })}
        {chainPins.map(([pinX, pinY], index) => (
          <circle
            key={index}
            cx={round(pinX)}
            cy={round(pinY)}
            r="5"
            fill="var(--bike-tire)"
          />
        ))}

        <ellipse
          cx="430"
          cy="104"
          rx="158"
          ry="54"
          fill="none"
          stroke="var(--lamp)"
          strokeWidth="6"
        />
      </svg>
      <div className="light-pass light-pass-scroll" />
    </div>
  );
}

const crops = {
  far: "372 20 216 162",
  depo: "250 90 216 162",
  teker: "34 200 216 162",
  egzoz: "220 236 180 135",
} as const;

/** Aynı motosikletin dört yakın planı: yüklenen fotoğrafların yerine */
export function BikeCrop({ part }: { part: keyof typeof crops }) {
  return (
    <svg aria-hidden viewBox={crops[part]} className="h-auto w-full">
      <BikeCopy />
    </svg>
  );
}

const ground = (
  <path d="M0 212h384" stroke="var(--foreground)" strokeWidth="4" />
);

function ListingScene() {
  return (
    <>
      {/* Telefonda bir ilan */}
      <rect
        x="70"
        y="24"
        width="112"
        height="188"
        rx="16"
        fill="var(--foreground)"
      />
      <rect
        x="78"
        y="34"
        width="96"
        height="168"
        rx="9"
        fill="var(--background)"
      />
      <rect x="86" y="42" width="80" height="58" rx="5" fill="var(--hero)" />
      <svg x="88" y="46" width="76" height="50" viewBox="0 20 660 390">
        <BikeCopy />
      </svg>
      <path
        d="M88 116h58M88 132h72M88 148h44"
        stroke="var(--input)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect
        x="88"
        y="168"
        width="76"
        height="20"
        rx="6"
        fill="var(--primary)"
      />
      {/* Bilgi formu */}
      <path d="M218 82h112v130H218z" fill="var(--muted)" />
      <path
        d="M234 108h52M234 136h80M234 164h64M234 190h36"
        stroke="var(--primary)"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </>
  );
}

function PhotoScene() {
  return (
    <>
      <svg x="14" y="78" width="222" height="135" viewBox="0 0 660 400">
        <BikeCopy />
      </svg>
      {/* Bakış açısı ve kamera */}
      <path d="M296 112 214 66v112z" fill="var(--primary)" opacity="0.16" />
      <path
        d="M326 142 302 212M326 142l24 70"
        stroke="var(--foreground)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M312 78h28l6 12h-40z" fill="var(--foreground)" />
      <rect
        x="294"
        y="88"
        width="66"
        height="52"
        rx="9"
        fill="var(--foreground)"
      />
      <circle cx="322" cy="114" r="17" fill="var(--background)" />
      <circle cx="322" cy="114" r="9" fill="var(--primary)" />
    </>
  );
}

function WorkshopScene() {
  return (
    <>
      <path d="M84 84 214 30l130 54v128H84z" fill="var(--primary)" />
      <path
        d="M72 88 214 28l142 60"
        stroke="var(--foreground)"
        strokeWidth="9"
      />
      <path d="M116 108h196v104H116z" fill="var(--hero)" />
      <path
        d="M116 118h196M116 130h196"
        stroke="var(--hero-muted)"
        strokeWidth="3"
        opacity="0.6"
      />
      <svg x="136" y="128" width="140" height="85" viewBox="0 0 660 400">
        <BikeCopy />
      </svg>
      {/* Tabela: anahtar */}
      <circle cx="214" cy="70" r="21" fill="var(--lamp)" />
      <path
        d="m205 80 14-14m-2-9a8 8 0 1 0 10 10l-6 1-5-5z"
        fill="none"
        stroke="var(--lamp-foreground)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Elindeki rapor */}
      <path d="M22 118h44v60H22z" fill="var(--muted)" />
      <path
        d="M31 133h26M31 146h26M31 159h16"
        stroke="var(--primary)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M44 178v34" stroke="var(--foreground)" strokeWidth="5" />
    </>
  );
}

const scenes = {
  listing: ListingScene,
  photo: PhotoScene,
  workshop: WorkshopScene,
};

/** Üç durak yan yana gelince yer çizgileri birleşir ve tek yol olur. */
export function StepScene({ name }: { name: keyof typeof scenes }) {
  const Scene = scenes[name];
  return (
    <svg
      aria-hidden
      viewBox="0 0 384 214"
      fill="none"
      className="block h-auto w-full"
    >
      <Scene />
      {ground}
    </svg>
  );
}

const treadRows = [0, 1, 2, 3, 4];

/** Lastiğin sırtı: diş derinliği ve çatlak, etiketin anlamını örnekler. */
export function TireSample({ level }: { level: RiskLevel }) {
  if (level === "insufficient_evidence") {
    return (
      <svg aria-hidden viewBox="0 0 240 180" className="h-auto w-full">
        <path d="M0 0h240v180H0z" fill="var(--hero-deep)" />
        <path
          d="M58 0c-10 60-10 120 0 180M182 0c10 60 10 120 0 180M120 20v140"
          fill="none"
          stroke="var(--hero-muted)"
          strokeWidth="4"
          strokeDasharray="4 10"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  const grooveWidth = { low: 13, medium: 5, high: 2 }[level];
  return (
    <svg aria-hidden viewBox="0 0 240 180" className="h-auto w-full">
      <path d="M0 0h240v180H0z" fill="var(--hero)" />
      <path
        d="M52 0c-12 60-12 120 0 180h136c12-60 12-120 0-180z"
        fill="var(--bike-seat)"
      />
      <g
        fill="none"
        stroke="var(--bike-tire)"
        strokeWidth={grooveWidth}
        strokeLinecap="round"
      >
        <path d="M120 0v180" />
        {treadRows.map((row) => (
          <path
            key={row}
            d={`M106 ${row * 42 - 4} 62 ${row * 42 + 24}M134 ${row * 42 - 4}l44 28`}
          />
        ))}
      </g>
      {level === "low" ? null : (
        // Ortası düzleşmiş lastik
        <path
          d="M98 0h44v180H98z"
          fill="var(--bike-metal-deep)"
          opacity={level === "high" ? 0.75 : 0.45}
        />
      )}
      {level === "high" ? (
        <path
          d="m66 26 16 12-6 14 20 12M160 70l-14 16 14 10-10 20 18 10M78 118l18 8-4 18 16 12M112 40l10 14-8 12"
          fill="none"
          stroke="var(--bike-rust)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
}

/** Yarısı ışıkta, yarısı karanlıkta: aynı motosikletin görülen ve görülemeyen hâli */
export function HalfSeenBike() {
  return (
    <svg aria-hidden viewBox="0 20 660 372" className="h-auto w-full">
      <defs>
        <clipPath id="isikta-kalan">
          <path d="M0 0h330v400H0z" />
        </clipPath>
        <clipPath id="karanlikta-kalan">
          <path d="M330 0h330v400H330z" />
        </clipPath>
      </defs>
      <g clipPath="url(#isikta-kalan)">
        <BikeCopy />
      </g>
      <g
        clipPath="url(#karanlikta-kalan)"
        fill="none"
        stroke="var(--hero-muted)"
        strokeWidth="4"
        strokeDasharray="4 10"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="516" cy="298" r="84" />
        <circle cx="516" cy="298" r="57" />
        <circle cx="516" cy="298" r="15" />
        <path d="M516 298 444 120M446 226c34-30 92-32 126 6-40-14-84-12-116 12z" />
        <path d="M430 146c-16-36-88-46-128-8l-24 46 112 16c26 2 50-22 40-54Z" />
        <path d="M300 208h88l14 40-22 46-88 4-26-34Z" />
        <path d="M402 258c18 38 2 66-36 70M372 314h-102v36h102c16 0 16-36 0-36Z" />
        <path d="M442 122 408 92l-30 4M414 92l10-34" />
        <ellipse
          cx="428"
          cy="48"
          rx="21"
          ry="13"
          transform="rotate(-12 428 48)"
        />
        <path d="M450 120c24-16 50-6 52 18 0 20-18 30-40 26Z" />
      </g>
    </svg>
  );
}

/** Konum etiketi üstünden silinen fotoğraf */
export function PhotoWithoutLocation() {
  return (
    <svg aria-hidden viewBox="0 0 400 320" className="h-auto w-full">
      <path d="M34 40 330 14l22 226-296 28z" fill="var(--muted)" />
      <rect
        x="30"
        y="34"
        width="320"
        height="240"
        rx="14"
        fill="var(--card)"
        stroke="var(--input)"
        strokeWidth="3"
      />
      <rect x="44" y="48" width="292" height="184" rx="6" fill="var(--hero)" />
      <path d="M44 214h292v18H44z" fill="var(--hero-deep)" />
      <svg x="58" y="62" width="264" height="160" viewBox="0 0 660 400">
        <BikeCopy />
      </svg>
      {/* Konum iğnesi ve üstündeki çizgi */}
      <circle cx="330" cy="248" r="56" fill="var(--lamp)" />
      <path
        d="M330 282c-16-20-26-31-26-45a26 26 0 0 1 52 0c0 14-10 25-26 45z"
        fill="none"
        stroke="var(--lamp-foreground)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <circle cx="330" cy="237" r="8" fill="var(--lamp-foreground)" />
      <path
        d="m296 214 68 68"
        stroke="var(--bike-rust)"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Gece yolu: farı yanan motosiklet. Hareketsizdir. */
export function NightRoad({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMinYMax slice"
      className={className}
    >
      <defs>
        <linearGradient id="gece-fari">
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.42" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 300 150 190l110 70 170-150 190 160 150-90 180 120 170-130 160 110 160-70v210H0z"
        fill="var(--hero-deep)"
      />
      <path d="M0 384h1440v36H0z" fill="var(--bike-tire)" />
      <path d="M0 384h1440" stroke="var(--hero-muted)" strokeWidth="4" />
      <path d="M452 224 1440 20v364H640z" fill="url(#gece-fari)" />
      <svg x="60" y="118" width="440" height="267" viewBox="0 0 660 400">
        <BikeCopy />
      </svg>
    </svg>
  );
}
