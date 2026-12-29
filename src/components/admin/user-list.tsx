import {
  CircleCheck,
  Lock,
  MailQuestionMark,
  ShieldUser,
  type LucideIcon,
} from "lucide-react";

import {
  closeAccountAction,
  reopenAccountAction,
} from "@/app/(uygulama)/yonetim/actions";
import { ActionForm } from "@/components/ui/action-form";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { AccountState, AdminUserRow } from "@/lib/admin";
import { formatDate, formatNumber } from "@/lib/format";

const listClass = "grid gap-3";
const rowClass =
  "bg-card grid gap-x-6 gap-y-3 rounded-lg p-4 md:grid-cols-12 md:items-center md:px-6";

const states: Record<
  AccountState,
  { label: string; tone: BadgeTone; icon: LucideIcon }
> = {
  open: { label: "Açık", tone: "success", icon: CircleCheck },
  closed: { label: "Kapalı", tone: "danger", icon: Lock },
  unconfirmed: {
    label: "E-posta doğrulanmadı",
    tone: "neutral",
    icon: MailQuestionMark,
  },
};

type UserListProps = {
  items: AdminUserRow[];
  /** İşlemden sonra aynı sayfaya dönülür. */
  listPage: number;
};

export function UserList({ items, listPage }: UserListProps) {
  return (
    <ul className={`arrive-list ${listClass}`}>
      {items.map((user) => {
        const { label, tone, icon } = states[user.state];
        return (
          <li key={user.id} className={rowClass}>
            <div className="grid min-w-0 gap-2 md:col-span-4">
              <p className="font-semibold wrap-anywhere">{user.email}</p>
              <div className="flex flex-wrap gap-2">
                <Badge tone={tone} icon={icon}>
                  {label}
                </Badge>
                {user.isAdmin ? (
                  <Badge tone="info" icon={ShieldUser}>
                    Yönetici
                  </Badge>
                ) : null}
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 md:col-span-5">
              <Value label="Kayıt">{formatDate(user.createdAt)}</Value>
              <Value label="Son giriş">
                {user.lastSignInAt ? formatDate(user.lastSignInAt) : "Yok"}
              </Value>
              <Value label="Motosiklet">
                {formatNumber(user.motorcycleCount)}
              </Value>
              <Value label="Analiz">{formatNumber(user.analysisCount)}</Value>
            </dl>
            <div className="md:col-span-3 md:justify-self-end">
              {user.isAdmin ? null : user.state === "closed" ? (
                // -mb-4: formun sonundaki boş mesaj alanının boşluğunu geri alır.
                <div className="-mb-4 w-fit">
                  <ActionForm
                    action={reopenAccountAction.bind(null, user.id, listPage)}
                    label={`${user.email} hesabını aç`}
                    submitLabel="Hesabı aç"
                    submitContext={user.email}
                    submitVariant="secondary"
                    pendingLabel="Açılıyor…"
                  />
                </div>
              ) : (
                <ConfirmDialog
                  triggerLabel="Hesabı kapat"
                  triggerContext={user.email}
                  title="Bu hesabı kapatmak istiyor musun?"
                  confirmLabel="Hesabı kapat"
                  pendingLabel="Kapatılıyor…"
                  onConfirm={closeAccountAction.bind(null, user.id, listPage)}
                >
                  <p className="wrap-anywhere">
                    <strong>{user.email}</strong> yeniden giriş yapamaz. Açık
                    bir oturumu varsa en geç 1 saat içinde kapanır. Kayıtları
                    silinmez; hesabı istediğin zaman yeniden açabilirsin.
                  </p>
                </ConfirmDialog>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Value({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  );
}

export function UserListSkeleton() {
  return (
    <div role="status">
      <p className="sr-only">Kullanıcılar yükleniyor…</p>
      <div className={listClass}>
        {["a", "b", "c"].map((key) => (
          <div key={key} className={rowClass}>
            <Skeleton className="h-14 md:col-span-4" />
            <Skeleton className="h-24 md:col-span-5" />
            <Skeleton className="h-11 md:col-span-3" />
          </div>
        ))}
      </div>
    </div>
  );
}
