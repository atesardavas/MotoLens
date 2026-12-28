"use client"; // Büyütme penceresini ilk tıklamada indirir ve açar.

import { TriangleAlert } from "lucide-react";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";

import { Alert } from "@/components/ui/alert";

function ViewerFailed() {
  return (
    <Alert
      tone="danger"
      live="alert"
      icon={<TriangleAlert className="size-5" />}
      title="Fotoğraf büyütülemedi"
    >
      <p>Bağlantın kesilmiş olabilir. Sayfayı yenileyip yeniden dene.</p>
    </Alert>
  );
}

const PhotoViewer = dynamic(() =>
  import("./photo-viewer").then(
    (viewer) => viewer.PhotoViewer,
    () => ViewerFailed,
  ),
);

type PhotoZoomProps = {
  /** Tam boy fotoğrafın adresi; JavaScript yoksa bağlantı olarak açılır. */
  href: string;
  title: string;
  children: ReactNode;
};

export function PhotoZoom({ href, title, children }: PhotoZoomProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a
        href={href}
        aria-haspopup="dialog"
        // Kutu taşanı keser; focus çizgisi içeride kalır.
        className="block focus-visible:-outline-offset-2"
        onClick={(event) => {
          // Yeni sekmede açma isteği tarayıcıya kalır.
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </a>
      {open ? (
        <PhotoViewer src={href} title={title} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}
