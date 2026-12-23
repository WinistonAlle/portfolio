'use client';

/* A onda de pixels nas outras páginas. Só em espaço vazio: dois cliques num
 * texto continuam selecionando a palavra. Na mesa quem cuida é Segredos.tsx. */

import { useEffect } from 'react';

const OCUPADO =
  '.mesa, a, button, input, textarea, select, label, dialog, header, p, h1, h2, h3, li, img, svg, canvas, video, figure, [role="dialog"]';

export default function OndaNoVazio() {
  useEffect(() => {
    const dois = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || e.target.closest(OCUPADO)) return;
      getSelection()?.removeAllRanges();
      void import('./onda').then(({ onda }) => onda(e.clientX, e.clientY));
    };
    document.addEventListener('dblclick', dois);
    return () => document.removeEventListener('dblclick', dois);
  }, []);
  return null;
}
