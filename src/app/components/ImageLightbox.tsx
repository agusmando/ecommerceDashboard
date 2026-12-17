import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cld, cldSrcSet } from '../lib/cloudinary';

/**
 * Visor ampliado de imágenes (portal a <body>): Escape o clic afuera cierra,
 * flechas del teclado y botones laterales navegan cuando hay más de una.
 * Mismo comportamiento que la galería de la tienda (canelaEnRamaWeb).
 */
export function ImageLightbox({
  images,
  index,
  name,
  onClose,
}: {
  images: string[];
  index: number;
  name: string;
  onClose: () => void;
}) {
  const [i, setI] = useState(index);

  useEffect(() => setI(index), [index, images]);

  // Escape cierra y se bloquea el scroll del fondo.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (images.length > 1 && e.key === 'ArrowLeft') setI((x) => (x - 1 + images.length) % images.length);
      if (images.length > 1 && e.key === 'ArrowRight') setI((x) => (x + 1) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [images.length, onClose]);

  const current = images[i];
  if (!current) return null;

  const step = (d: number) => setI((x) => (x + d + images.length) % images.length);
  const navBtn =
    'absolute flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20';

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Imagen ampliada de ${name}`}
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Cerrar imagen"
        onClick={onClose}
        className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
      >
        <X className="size-5" />
      </button>
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Imagen anterior"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            className={`${navBtn} left-3 sm:left-6`}
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Imagen siguiente"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            className={`${navBtn} right-3 sm:right-6`}
          >
            <ChevronRight className="size-5" />
          </button>
        </>
      )}
      <img
        src={cld(current, { w: 1600 })}
        srcSet={cldSrcSet(current, [800, 1200, 1600, 2000])}
        sizes="100vw"
        alt={name}
        onClick={(e) => e.stopPropagation()}
        className="max-h-full max-w-full rounded-md object-contain"
      />
      {images.length > 1 && (
        <p className="absolute bottom-4 text-sm text-white/70 tabular-nums">
          {i + 1} / {images.length}
        </p>
      )}
    </div>,
    document.body,
  );
}
