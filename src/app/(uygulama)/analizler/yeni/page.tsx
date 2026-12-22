import { Bike, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { MotorcycleOptions } from "@/components/analysis/motorcycle-options";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { RetryLink } from "@/components/layout/retry-link";
import { Pagination } from "@/components/layout/pagination";
import { buttonVariants } from "@/components/ui/button";
import { parsePageNumber } from "@/lib/page-number";
import {
  getMotorcycle,
  listMotorcycles,
} from "@/lib/server/motorcycle-service";
import { requireUser } from "@/lib/server/session";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { PrototypeForm } from "@/mocks/prototype-form";
import { parseScreenState } from "@/mocks/screen-state";

export const metadata: Metadata = { title: "Yeni analiz" };

// Boş, yükleniyor ve hata durumları artık gerçektir; bunlar yalnızca örnek adımındır.
const STATES = ["dolu", "basarili", "devre-disi"] as const;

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
  const { durum, motosiklet, sayfa } = await searchParams;
  const state = parseScreenState(durum, STATES);
  const page = parsePageNumber(sayfa);
  // Kayıt ayrıntısından gelindiyse o motosiklet seçili açılır. Giriş gerekirse seçim kaybolmaz.
  const selectedId = typeof motosiklet === "string" ? motosiklet : undefined;
  const user = await requireUser(
    selectedId
      ? `/analizler/yeni?${new URLSearchParams({ motosiklet: selectedId })}`
      : "/analizler/yeni",
  );
  const [{ data }, { data: selected }] = await Promise.all([
    listMotorcycles(user.id, page),
    selectedId ? getMotorcycle(user.id, selectedId) : { data: null },
  ]);
  if (page > 1 && data?.items.length === 0) redirect("/analizler/yeni");
  // Seçili kayıt bu sayfada değilse başa eklenir.
  const items = data?.items ?? [];
  const motorcycles =
    selected && !items.some(({ id }) => id === selected.id)
      ? [selected, ...items]
      : items;

  return (
    <>
      <PrototypeBar
        path="/analizler/yeni"
        states={STATES}
        current={state}
        note="Motosikletler senin kayıtların. Fotoğraf ekleme ve analiz henüz yok: “Devam et” hiçbir analiz başlatmaz, seni uydurma verili örnek bekleme ekranına götürür."
      />
      <PageHeader
        title="Yeni analiz"
        description="Önce motosikleti seç. Sonraki adımda fotoğraflarını eklersin."
      />
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          {data === null ? (
            <MessagePanel
              icon={CloudOff}
              title="Motosikletlerin yüklenemedi"
              description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
              action={<RetryLink href="/analizler/yeni" />}
            />
          ) : motorcycles.length === 0 ? (
            <MessagePanel
              icon={Bike}
              title="Kayıtlı motosikletin yok"
              description="Analiz bir motosiklet kaydına bağlanır. Önce marka, model ve yılını eklemen gerekir."
              action={
                <Link href="/motosikletler/yeni" className={buttonVariants()}>
                  Motosiklet ekle
                </Link>
              }
            />
          ) : (
            <>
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
                  motorcycles={motorcycles}
                  selectedId={selected?.id}
                  disabled={state === "devre-disi"}
                />
              </PrototypeForm>
              <Pagination
                path="/analizler/yeni"
                page={page}
                hasNext={data.hasNext}
              />
              <Link
                href="/motosikletler/yeni"
                className="text-primary mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
              >
                Başka bir motosiklet ekle
              </Link>
            </>
          )}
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
