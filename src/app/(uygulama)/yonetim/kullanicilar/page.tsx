import { CircleCheck, CloudOff, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { UserList, UserListSkeleton } from "@/components/admin/user-list";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Pagination } from "@/components/layout/pagination";
import { RetryLink } from "@/components/layout/retry-link";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { ADMIN_PATH, ADMIN_USERS_PATH } from "@/lib/admin";
import { parsePageNumber } from "@/lib/page-number";
import { listUsers, requireAdmin } from "@/lib/server/admin-service";

import { pageIntros } from "../../page-intros";

// Sabit başlık, 404 yanıtında bile sayfanın adını söylerdi.
export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin();
  return { title: pageIntros.adminUsers.title };
}

const notices = new Map([
  [
    "kapandi",
    {
      title: "Hesap kapatıldı",
      description:
        "Yeni giriş yapılamaz. Açık bir oturum varsa en geç 1 saat içinde kapanır.",
    },
  ],
  [
    "acildi",
    {
      title: "Hesap açıldı",
      description: "Kullanıcı yeniden giriş yapabilir.",
    },
  ],
]);

export default async function AdminUsersPage({
  searchParams,
}: PageProps<"/yonetim/kullanicilar">) {
  await requireAdmin();
  const { sayfa, bildirim } = await searchParams;
  return (
    <Suspense
      fallback={
        <PageSkeleton {...pageIntros.adminUsers}>
          <UserListSkeleton />
        </PageSkeleton>
      }
    >
      <UserSection
        page={parsePageNumber(sayfa)}
        notice={typeof bildirim === "string" ? bildirim : ""}
      />
    </Suspense>
  );
}

async function UserSection({ page, notice }: { page: number; notice: string }) {
  const data = await listUsers(page);
  const isEmpty = data?.items.length === 0;
  // Son sayfadaki kullanıcı hesabını silmiş olabilir.
  if (isEmpty && page > 1) redirect(ADMIN_USERS_PATH);
  const message = notices.get(notice);

  return (
    <>
      <PageHeader
        // Basılan düğme kaybolur; başlık yenilenir ve focus ona geçer.
        key={data?.items.map(({ id, state }) => id + state).join()}
        {...pageIntros.adminUsers}
        action={
          <Link
            href={ADMIN_PATH}
            className={buttonVariants({ variant: "secondary" })}
          >
            Özete dön
          </Link>
        }
      />
      {message ? (
        <div className="mb-6">
          <Alert
            tone="success"
            live="status"
            icon={<CircleCheck className="size-5" />}
            title={message.title}
          >
            <p>{message.description}</p>
          </Alert>
        </div>
      ) : null}
      {data === null ? (
        <MessagePanel
          icon={CloudOff}
          title="Kullanıcılar yüklenemedi"
          description="Bağlantı kesilmiş olabilir. Sayfayı yeniden dene."
          action={<RetryLink href={ADMIN_USERS_PATH} />}
        />
      ) : isEmpty ? (
        <MessagePanel
          icon={Users}
          title="Henüz kullanıcı yok"
          description="Kayıt olan herkes burada görünür."
        />
      ) : (
        <>
          <UserList items={data.items} listPage={page} />
          <Pagination
            path={ADMIN_USERS_PATH}
            page={page}
            hasNext={data.hasNext}
          />
        </>
      )}
    </>
  );
}
