import type { ReactNode } from "react";

import { RiskBadge } from "@/components/analysis/risk-badge";
import { PHOTO_MAX_COUNT } from "@/lib/photo";
import { mockChecklist, mockComparison, mockHistory } from "@/mocks/data";

import { BikeCrop } from "./drawings";

type FeatureProps = {
  title: string;
  text: string;
  className: string;
  children: ReactNode;
};

/** Üstte uygulamadan küçük bir örnek, altta ne işe yaradığı */
function Feature({ title, text, className, children }: FeatureProps) {
  return (
    <li
      className={`flex flex-col justify-between gap-6 overflow-clip rounded-lg p-5 md:p-7 ${className}`}
    >
      <div>
        <h3 className="font-heading mb-1 text-xl font-bold tracking-tight">
          {title}
        </h3>
        <p className="max-w-prose">{text}</p>
      </div>
      {children}
    </li>
  );
}

function PhotoSlots() {
  return (
    <div aria-hidden className="grid grid-cols-3 gap-2 md:gap-3">
      {(["far", "depo", "teker", "egzoz"] as const).map((part) => (
        <div
          key={part}
          className="bg-hero-deep aspect-4/3 overflow-clip rounded-md"
        >
          <BikeCrop part={part} />
        </div>
      ))}
      {/* Kesik çizgi: henüz eklenmemiş fotoğraf */}
      {[5, 6].map((slot) => (
        <div
          key={slot}
          className="border-hero-muted text-hero-muted grid aspect-4/3 place-items-center rounded-md border-2 border-dashed text-xl font-bold"
        >
          {slot}
        </div>
      ))}
    </div>
  );
}

function Checklist() {
  return (
    <ul className="grid gap-3">
      {mockChecklist.map((item) => (
        <li key={item} className="flex gap-3 border-b pb-3 last:border-b-0">
          <span
            aria-hidden
            className="border-input mt-0.5 size-5 shrink-0 rounded-sm border-2"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

function History() {
  return (
    <ul className="grid gap-2">
      {mockHistory.map(({ name, date, risk }) => (
        <li
          key={name}
          className="bg-background flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-md px-4 py-3"
        >
          <span>
            <span className="block font-semibold">{name}</span>
            <span className="text-muted-foreground text-sm">{date}</span>
          </span>
          <RiskBadge level={risk} />
        </li>
      ))}
    </ul>
  );
}

function Comparison() {
  return (
    <table className="w-full table-fixed text-left">
      <thead>
        <tr className="border-foreground border-b-2">
          <td className="hidden md:table-cell" />
          <th scope="col" className="pb-2">
            Motosiklet A
          </th>
          <th scope="col" className="pb-2">
            Motosiklet B
          </th>
        </tr>
      </thead>
      <tbody>
        {mockComparison.map(({ label, first, second }) => (
          <tr key={label} className="border-b align-bottom last:border-b-0">
            <th
              scope="row"
              className="text-muted-foreground max-md:sr-only py-3 font-normal"
            >
              {label}
            </th>
            {[first, second].map((value, index) => (
              <td key={index} className="py-3 text-lg font-bold tabular-nums">
                {/* Telefonda ölçüt adı değerin üstünde durur. */}
                <span
                  aria-hidden
                  className="text-muted-foreground block text-sm font-normal md:hidden"
                >
                  {label}
                </span>
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Features() {
  return (
    <section className="bg-card">
      <div className="max-w-page mx-auto grid gap-8 px-4 py-14 md:gap-10 md:px-6 md:py-24">
        <div className="grid gap-3">
          <h2 className="text-2xl">Hesabınla neler yapabilirsin?</h2>
          <p className="max-w-prose text-lg">
            Bir ilanı inceler, birkaçını yan yana koyar, ustaya giderken listeni
            yanında götürürsün.
          </p>
        </div>
        <ul data-mock className="grid gap-4 lg:grid-cols-12 lg:gap-6">
          <Feature
            title="İlanı analiz et"
            text={`İlandaki fotoğrafları ekle, en fazla ${PHOTO_MAX_COUNT} tane. Her açı, raporda daha az “görülemedi” demektir.`}
            className="surface-hero lg:col-span-7"
          >
            <PhotoSlots />
          </Feature>
          <Feature
            title="Kontrol listeni al"
            text="Rapor, almadan önce neye baktıracağını madde madde yazar."
            className="bg-background lg:col-span-5"
          >
            <Checklist />
          </Feature>
          <Feature
            title="Geçmişine dön"
            text="Raporların hesabında durur. İstediğini açar, istediğini silersin."
            className="bg-muted lg:col-span-5"
          >
            <History />
          </Feature>
          <Feature
            title="İki motosikleti karşılaştır"
            text="Bilgiler ve bulgular yan yana gelir. Puan verilmez, kazanan seçilmez; karar senindir."
            className="bg-background lg:col-span-7"
          >
            <Comparison />
          </Feature>
        </ul>
        <p className="text-muted-foreground text-sm">
          Bu bölümdeki motosikletler ve değerler örnektir, gerçek bir ilana ait
          değildir.
        </p>
      </div>
    </section>
  );
}
