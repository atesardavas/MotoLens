import { deleteAnalysisAction } from "@/app/(uygulama)/analizler/actions";
import { ConfirmDialog } from "@/components/ui/dialog";

type DeleteAnalysisProps = {
  id: string;
  motorcycleName: string;
  isDraft: boolean;
  /** Listede verilir: düğme satır satır yinelenir ve silince aynı sayfaya dönülür. */
  listPage?: number;
};

export function DeleteAnalysis({
  id,
  motorcycleName,
  isDraft,
  listPage,
}: DeleteAnalysisProps) {
  const isInList = listPage !== undefined;
  const label = isDraft ? "Taslağı sil" : "Analizi sil";
  return (
    <ConfirmDialog
      triggerLabel={isInList ? "Sil" : label}
      triggerContext={
        isInList
          ? `${motorcycleName} ${isDraft ? "taslağı" : "analizi"}`
          : undefined
      }
      title={
        isDraft
          ? "Bu taslağı silmek istiyor musun?"
          : "Bu analizi silmek istiyor musun?"
      }
      confirmLabel={label}
      pendingLabel="Siliniyor…"
      onConfirm={deleteAnalysisAction.bind(null, id, listPage ?? 1)}
    >
      <p className="wrap-anywhere">
        <strong>{motorcycleName}</strong>{" "}
        {isDraft
          ? "taslağı ve eklediğin bütün fotoğraflar kalıcı olarak silinir."
          : "analizi, raporu ve bütün fotoğrafları kalıcı olarak silinir. Kullandığın günlük analiz hakkı geri gelmez."}{" "}
        Bu işlem geri alınamaz. Motosiklet kaydın durur.
      </p>
    </ConfirmDialog>
  );
}
