import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { MessagePanel } from "@/components/layout/message-panel";
import { buttonVariants } from "@/components/ui/button";
import { dbErrorMessages } from "@/lib/db-errors";

export const metadata: Metadata = { title: "Analiz bulunamadı" };

export default function AnalysisNotFound() {
  return (
    <>
      <PageHeader title="Analiz bulunamadı" />
      <MessagePanel
        icon={SearchX}
        title={dbErrorMessages.not_found.title}
        description={dbErrorMessages.not_found.description}
        action={
          <Link href="/analizler" className={buttonVariants()}>
            Analizlere dön
          </Link>
        }
      />
    </>
  );
}
