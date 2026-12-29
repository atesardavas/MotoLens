import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { MotorcycleArrival } from "@/components/layout/motorcycle-drawing";
import { PageHeader } from "@/components/layout/page-header";
import { MotorcycleLoadError } from "@/components/motorcycle/motorcycle-load-error";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { formatKm, formatPrice } from "@/lib/format";
import {
  engineTypeLabels,
  getMotorcycleName,
  vehicleTypeLabels,
} from "@/lib/motorcycle";
import { isPublicWebAddress } from "@/lib/motorcycle-schema";
import { requireUser } from "@/lib/server/session";

import { deleteMotorcycleAction } from "../actions";
import { loadMotorcycle } from "../load-motorcycle";

export const metadata: Metadata = { title: "Motosiklet" };

const notices = new Map([
  ["eklendi", "Motosiklet eklendi"],
  ["guncellendi", "Değişiklikler kaydedildi"],
]);

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-4 border-b py-3 last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 wrap-anywhere">{children}</dd>
    </div>
  );
}

// Bu klasörde loading.tsx yoktur: kayıt bulunamazsa gerçek 404 dönebilsin.
export default async function MotorcyclePage({
  params,
  searchParams,
}: PageProps<"/motosikletler/[id]">) {
  const { id } = await params;
  const path = `/motosikletler/${encodeURIComponent(id)}`;
  const user = await requireUser(path);
  const [motorcycle, { bildirim }] = await Promise.all([
    loadMotorcycle(user.id, id),
    searchParams,
  ]);
  if (!motorcycle) return <MotorcycleLoadError retryHref={path} />;

  const name = getMotorcycleName(motorcycle);
  const notice =
    typeof bildirim === "string" ? notices.get(bildirim) : undefined;

  return (
    <>
      {/* Yeni kayıt "gelir". Çizim motosiklet olduğu için scooterda gösterilmez. */}
      {bildirim === "eklendi" && motorcycle.vehicleType === "motorcycle" ? (
        <div className="surface-hero mb-6 overflow-clip rounded-lg pt-4">
          <MotorcycleArrival className="mx-auto max-w-xl" />
        </div>
      ) : null}
      <PageHeader
        title={name}
        description="Bilgiler senin yazdığın gibidir; Motolens doğruluğunu kontrol etmez."
        action={
          <Link
            href={`/analizler/yeni?motosiklet=${motorcycle.id}`}
            className={buttonVariants()}
          >
            Bu motosikleti analiz et
          </Link>
        }
      />
      {notice ? (
        <div className="mb-6">
          <Alert
            tone="success"
            icon={<CircleCheck className="size-5" />}
            title={notice}
          />
        </div>
      ) : null}
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Card className="grid gap-2">
          <h2 className="text-xl">Bilgiler</h2>
          <dl>
            <Row label="Tür">{vehicleTypeLabels[motorcycle.vehicleType]}</Row>
            <Row label="Model yılı">{motorcycle.modelYear}</Row>
            <Row label="Kilometre">
              {motorcycle.mileageKm === null
                ? "Yazılmadı"
                : formatKm(motorcycle.mileageKm)}
            </Row>
            <Row label="Motor tipi">
              {motorcycle.engineType === "unknown"
                ? "Bilinmiyor"
                : engineTypeLabels[motorcycle.engineType]}
            </Row>
            <Row label="Fiyat">
              {motorcycle.askingPrice === null
                ? "Yazılmadı"
                : formatPrice(motorcycle.askingPrice, motorcycle.currency)}
            </Row>
            <Row label="İlan">
              {motorcycle.listingUrl === null ? (
                "Yazılmadı"
              ) : // Kayıt, form atlanarak da yazılmış olabilir; açılmadan önce yine bakılır.
              !isPublicWebAddress(motorcycle.listingUrl) ? (
                "Bağlantı geçersiz"
              ) : (
                <a
                  href={motorcycle.listingUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-primary -my-2 inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {new URL(motorcycle.listingUrl).hostname}
                  <span className="sr-only"> (yeni sekmede açılır)</span>
                </a>
              )}
            </Row>
          </dl>
        </Card>
        <Card className="grid gap-2">
          <h2 className="text-xl">Notların</h2>
          {motorcycle.notes === null ? (
            <p className="text-muted-foreground">Henüz not yazmadın.</p>
          ) : (
            <p className="max-w-prose whitespace-pre-line wrap-anywhere">
              {motorcycle.notes}
            </p>
          )}
        </Card>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`${path}/duzenle`}
          className={buttonVariants({ variant: "secondary" })}
        >
          Bilgileri düzenle
        </Link>
        <ConfirmDialog
          triggerLabel="Motosikleti sil"
          title="Bu motosikleti silmek istiyor musun?"
          confirmLabel="Motosikleti sil"
          pendingLabel="Siliniyor…"
          onConfirm={deleteMotorcycleAction.bind(null, motorcycle.id)}
        >
          <p className="wrap-anywhere">
            <strong>{name}</strong> kaydı ve notların kalıcı olarak silinir. Bu
            motosikletin varsa bütün analizleri, raporları ve fotoğrafları da
            silinir. Bu işlem geri alınamaz.
          </p>
        </ConfirmDialog>
      </div>
    </>
  );
}
