import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { MessagePanel } from "@/components/layout/message-panel";
import { buttonVariants } from "@/components/ui/button";
import { dbErrorMessages } from "@/lib/db-errors";

export const metadata: Metadata = { title: "Motosiklet bulunamadı" };

export default function MotorcycleNotFound() {
  return (
    <>
      <PageHeader title="Motosiklet bulunamadı" />
      <MessagePanel
        icon={SearchX}
        title={dbErrorMessages.not_found.title}
        description={dbErrorMessages.not_found.description}
        action={
          <Link href="/motosikletler" className={buttonVariants()}>
            Motosikletlere dön
          </Link>
        }
      />
    </>
  );
}
