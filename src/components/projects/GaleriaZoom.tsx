'use client';

/* Clicar num print amplia: a imagem cresce do lugar dela até o meio da tela.
 * Setas passam, Esc ou clique fora fecha (o <dialog> cuida do foco). */

import { useLayoutEffect, useRef, useState } from 'react';

export type Foto = { src: string; alt: string; caption?: string };
export type RotulosZoom = { zoom: string; prev: string; next: string; close: string };

export default function GaleriaZoom({ fotos, t }: { fotos: Foto[]; t: RotulosZoom }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const grande = useRef<HTMLImageElement>(null);
  const origem = useRef<DOMRect | null>(null);
  const [i, setI] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (i === null) return;
    const d = dlg.current!;
    if (!d.open) d.showModal();
    const de = origem.current, img = grande.current!;
    origem.current = null;
    if (!de || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cresce = () => {
      const r = img.getBoundingClientRect();
      if (!r.width) return;
      img.animate(
        [
          { transform: `translate(${de.left + de.width / 2 - r.left - r.width / 2}px, ${de.top + de.height / 2 - r.top - r.height / 2}px) scale(${de.width / r.width})` },
          { transform: 'none' },
        ],
        { duration: 360, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
      );
    };
    if (img.complete) cresce(); else img.addEventListener('load', cresce, { once: true });
  }, [i]);

  const passar = (n: number) => setI((v) => (v === null ? v : (v + n + fotos.length) % fotos.length));
  const foto = i === null ? null : fotos[i];

  return (
    <>
      <ul className={`grid grid-cols-1 gap-8 ${fotos.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {fotos.map((f, n) => (
          <li key={f.src}>
            <figure>
              <button
                type="button"
                aria-label={`${t.zoom}: ${f.alt}`}
                className="galeria__print"
                onClick={(e) => {
                  origem.current = e.currentTarget.getBoundingClientRect();
                  setI(n);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.src} alt={f.alt} className="block h-auto w-full" loading="lazy" />
              </button>
              {f.caption && <figcaption className="mt-3 text-sm leading-relaxed text-muted">{f.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dlg}
        className="galeria-zoom"
        aria-label={foto?.alt ?? t.zoom}
        data-lenis-prevent
        onClose={() => setI(null)}
        onClick={(e) => { if (!(e.target as HTMLElement).closest('button, img, p')) dlg.current?.close(); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') passar(1);
          if (e.key === 'ArrowLeft') passar(-1);
        }}
      >
        {foto && (
          <div className="galeria-zoom__miolo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={grande} src={foto.src} alt={foto.alt} />
            {foto.caption && <p>{foto.caption}</p>}
            <div className="galeria-zoom__botoes">
              {fotos.length > 1 && <button type="button" aria-label={t.prev} onClick={() => passar(-1)}>←</button>}
              <button type="button" onClick={() => dlg.current?.close()}>{t.close}</button>
              {fotos.length > 1 && <button type="button" aria-label={t.next} onClick={() => passar(1)}>→</button>}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
