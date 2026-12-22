import { Bike, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { MotorcycleOptions } from "@/components/analysis/motorcycle-options";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/server/session";
import { mockMotorcycles } from "@/mocks/data";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { PrototypeForm } from "@/mocks/prototype-form";
import { parseScreenState } from "@/mocks/screen-state";

export const metadata: Metadata = { title: "Yeni analiz" };

const STATES = [
  "dolu",
  "bos",
  "yukleniyor",
  "hata",
  "basarili",
  "devre-disi",
] as const;

const photoTips = [
  "Sağ yan",
  "Sol yan",
  "Ön",
  "Arka",
  "Motor bölgesi",
  "Gösterge",
];

export default async function NewAnalysisPage({
  searchParams,
}: PageProps<"/analizler/yeni">) {
  await requireUser("/analizler/yeni");
  const state = parseScreenState((await searchParams).durum, STATES);
  const showForm =
    state === "dolu" || state === "basarili" || state === "devre-disi";

  return (
    <>
      <PrototypeBar
        path="/analizler/yeni"
        states={STATES}
        current={state}
        note="Bilgiler uydurmadır. Fotoğraf ekleme adımı henüz yok; “Devam et” seni doğrudan bekleme ekranına götürür."
      />
      <PageHeader
        title="Yeni analiz"
        description="Önce motosikleti seç. Sonraki adımda fotoğraflarını eklersin."
      />
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          {state === "yukleniyor" ? (
            <div role="status" className="grid gap-3">
              <p className="sr-only">Motosikletlerin yükleniyor…</p>
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
              <Skeleton className="h-11" />
            </div>
          ) : null}
          {state === "bos" ? (
            <MessagePanel
              icon={Bike}
              title="Kayıtlı motosikletin yok"
              description="Analiz bir motosiklet kaydına bağlanır. Önce marka, model ve yılını eklemen gerekir."
              action={
                <div className="grid gap-2">
                  <Button disabled aria-describedby="kayit-notu">
                    Motosiklet ekle
                  </Button>
                  <p id="kayit-notu" className="text-sm">
                    Kayıt ekranı henüz hazır değil.
                  </p>
                </div>
              }
            />
          ) : null}
          {state === "hata" ? (
            <MessagePanel
              icon={CloudOff}
              title="Motosikletlerin yüklenemedi"
              description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
              action={
                <Link href="/analizler/yeni" className={buttonVariants()}>
                  Tekrar dene
                </Link>
              }
            />
          ) : null}
          {showForm ? (
            <PrototypeForm
              key={state}
              label="Motosiklet seçimi"
              submitLabel="Devam et"
              pendingLabel="Hazırlanıyor…"
              initialStatus={state === "basarili" ? "success" : "idle"}
              redirectTo="/analizler/ornek-bekleyen"
              success={{
                title: "Motosiklet seçildi",
                description: "Sonraki adım açılıyor.",
              }}
              disabledReason={
                state === "devre-disi"
                  ? "Bugünkü analiz sınırına ulaştın. Yarın yeniden başlatabilirsin."
                  : undefined
              }
            >
              <MotorcycleOptions
                motorcycles={mockMotorcycles}
                disabled={state === "devre-disi"}
              />
            </PrototypeForm>
          ) : null}
        </div>

        <section className="grid content-start gap-3 md:col-span-5">
          <h2 className="text-xl">Hangi fotoğraflar işe yarar?</h2>
          <p className="max-w-prose">
            En fazla 6 fotoğraf ekleyebilirsin. Hepsi zorunlu değil, ama her açı
            raporda daha az “görülemedi” demektir.
          </p>
          <ul className="grid grid-cols-2 gap-x-6">
            {photoTips.map((tip) => (
              <li key={tip} className="border-b py-2">
                {tip}
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground max-w-prose">
            Gündüz ışığında ve yakından çekilmiş fotoğraflar daha net sonuç
            verir. Plaka, yüz ve adres görünmemesine dikkat et.
          </p>
        </section>
      </div>
    </>
  );
}
