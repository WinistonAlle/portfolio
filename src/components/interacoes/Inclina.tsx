'use client';

/* O aparelho acompanha o mouse: inclina alguns graus na direção do cursor,
 * como um objeto na mão. Só com mouse, e nada roda com ele parado. */

import { useEffect, useRef, type ReactNode } from 'react';

export default function Inclina({ children, graus = 7, className }: { children: ReactNode; graus?: number; className?: string }) {
  const fora = useRef<HTMLDivElement>(null);
  const dentro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = fora.current!, el = dentro.current!;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, x = 0, y = 0, ax = 0, ay = 0;
    const quadro = () => {
      x += (ax - x) * 0.12; y += (ay - y) * 0.12;
      const parou = Math.abs(ax - x) + Math.abs(ay - y) < 0.02;
      if (parou) { x = ax; y = ay; }
      el.style.transform = x || y ? `perspective(1100px) rotateX(${y.toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)` : '';
      raf = parou ? 0 : requestAnimationFrame(quadro);
    };
    const ligar = () => { if (!raf) raf = requestAnimationFrame(quadro); };
    const mover = (e: PointerEvent) => {
      const r = area.getBoundingClientRect();
      ax = ((e.clientX - r.left) / r.width - 0.5) * 2 * graus;
      ay = -((e.clientY - r.top) / r.height - 0.5) * 2 * graus * 0.7;
      ligar();
    };
    const sair = () => { ax = ay = 0; ligar(); };
    area.addEventListener('pointermove', mover);
    area.addEventListener('pointerleave', sair);
    return () => {
      cancelAnimationFrame(raf);
      area.removeEventListener('pointermove', mover);
      area.removeEventListener('pointerleave', sair);
    };
  }, [graus]);

  return <div ref={fora} className={className}><div ref={dentro}>{children}</div></div>;
}
