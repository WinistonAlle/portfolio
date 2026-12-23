'use client';

/* Clicar no número de projetos: a mesa vira céu, cada projeto é uma estrela, e
 * juntas elas desenham o monograma WA. Passar por cima mostra o nome; clicar
 * abre o case. O canvas pinta; por cima dele há links de verdade, que dão
 * teclado e leitor de tela de graça. */

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePixelTransition } from '@/components/transition/PixelTransition';
import type { Locale } from '@/i18n/config';
import { nivelAtual } from '@/lib/nivel';
import './segredos.css';

type P = [number, number];
/* W e A em caixas de 1x1; o traço do A vai à parte. */
const W: P[] = [[0, 0], [0.25, 1], [0.5, 0.28], [0.75, 1], [1, 0]];
const A: P[] = [[0, 1], [0.5, 0], [1, 1]];
const TRACO: [P, P] = [[0.21, 0.64], [0.79, 0.64]];

/** `n` estrelas nas letras: os vértices primeiro, o resto pelo comprimento. */
function monograma(n: number, emPe: boolean) {
  const lw = 1.25, vao = 0.22;
  const poeW = ([x, y]: P): P => [x * lw, y];
  const poeA = ([x, y]: P): P => (emPe ? [0.14 + x * 0.97, y + 1.25] : [x * 0.97 + lw + vao, y]);
  const traços = [W.map(poeW), A.map(poeA)];
  const seg: { de: P; ate: P; k: number; larg: number }[] = [];
  for (const t of traços) for (let i = 1; i < t.length; i++)
    seg.push({ de: t[i - 1], ate: t[i], k: 0, larg: Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]) });
  const barra = TRACO.map(poeA);
  seg.push({ de: barra[0], ate: barra[1], k: 0, larg: 0.56 });
  for (let resta = n - W.length - A.length; resta > 0; resta--)
    seg.reduce((m, s) => (s.larg / (s.k + 1) > m.larg / (m.k + 1) ? s : m)).k++;
  const pontos: P[] = [], linhas: [number, number][] = [];
  const meio = (s: (typeof seg)[number], j: number): P => {
    const f = (j + 1) / (s.k + 1);
    return [s.de[0] + (s.ate[0] - s.de[0]) * f, s.de[1] + (s.ate[1] - s.de[1]) * f];
  };
  let i = 0;
  for (const t of traços) {
    pontos.push(t[0]);
    for (let v = 1; v < t.length; v++) {
      const s = seg[i++];
      for (let j = 0; j < s.k; j++) { pontos.push(meio(s, j)); linhas.push([pontos.length - 2, pontos.length - 1]); }
      pontos.push(t[v]); linhas.push([pontos.length - 2, pontos.length - 1]);
    }
  }
  const s = seg[i];
  for (let j = 0; j < s.k; j++) { pontos.push(meio(s, j)); if (j) linhas.push([pontos.length - 2, pontos.length - 1]); }
  return { pontos: pontos.slice(0, n), linhas: linhas.filter(([a, b]) => a < n && b < n), w: emPe ? lw : lw + vao + 0.97, h: emPe ? 2.25 : 1 };
}

const chega = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

export default function Constelacao({
  locale, projetos, onFechar,
}: {
  locale: Locale;
  projetos: { slug: string; nome: string }[];
  onFechar: () => void;
}) {
  const { navigate } = usePixelTransition();
  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const foco = useRef(-1);
  const [ativo, setAtivo] = useState(-1);
  const [medida, setMedida] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = caixa.current!;
    const ro = new ResizeObserver(() => setMedida({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    el.focus({ preventScroll: true });
    return () => ro.disconnect();
  }, []);

  const mapa = useMemo(() => {
    if (!medida) return null;
    const { w, h } = medida;
    const m = monograma(projetos.length, w < h);
    const e = Math.min((w * 0.76) / m.w, (h * 0.58) / m.h);
    const ox = (w - m.w * e) / 2, oy = (h - m.h * e) / 2 - h * 0.03;
    return { linhas: m.linhas, pontos: m.pontos.map(([x, y]): P => [ox + x * e, oy + y * e]) };
  }, [medida, projetos.length]);

  const marcar = (i: number) => { foco.current = i; setAtivo(i); };

  useEffect(() => {
    if (!mapa || !medida) return;
    const { w, h } = medida;
    const cv = tela.current!;
    const c = cv.getContext('2d')!;
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const leve = nivelAtual() === 'leve';
    const dpr = leve ? 1 : Math.min(devicePixelRatio, 2);
    cv.width = w * dpr; cv.height = h * dpr;

    /* O brilho é um carimbo pronto: um degradê por estrela por quadro pesa. */
    const halo = document.createElement('canvas');
    halo.width = halo.height = 64;
    const hc = halo.getContext('2d')!;
    const g = hc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(190,215,255,0.95)'); g.addColorStop(0.18, 'rgba(110,165,255,0.5)'); g.addColorStop(1, 'rgba(60,110,255,0)');
    hc.fillStyle = g; hc.fillRect(0, 0, 64, 64);

    const poeira = Array.from({ length: leve ? 70 : 220 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.4 + Math.random() * 1.1, z: 0.2 + Math.random() * 0.8, f: Math.random() * 6.28,
    }));
    const saida = mapa.pontos.map((_, i) => ({ a: i * 2.4, r: Math.max(w, h) * (0.25 + ((i * 37) % 50) / 90) }));
    const tamanho = mapa.pontos.map(() => 1);
    const olho = { x: 0, y: 0, ax: 0, ay: 0 };
    const mover = (e: PointerEvent) => { olho.ax = e.clientX / w - 0.5; olho.ay = e.clientY / h - 0.5; };
    window.addEventListener('pointermove', mover);

    const t0 = performance.now();
    let raf = 0;
    const quadro = (agora: number) => {
      const t = parado ? 9999 : agora - t0;
      olho.x += (olho.ax - olho.x) * 0.05; olho.y += (olho.ay - olho.y) * 0.05;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#cfe0ff';
      for (const p of poeira) {
        c.globalAlpha = (0.25 + 0.4 * Math.abs(Math.sin(agora / 1300 + p.f))) * chega(t / 900) * p.z;
        c.fillRect(p.x - olho.x * 34 * p.z, p.y - olho.y * 34 * p.z, p.r, p.r);
      }
      /* As estrelas chegam em espiral e assentam na letra. */
      const pos = mapa.pontos.map(([x, y], i): P => {
        const k = chega((t - i * 14) / 1500);
        const r = saida[i].r * (1 - k), a = saida[i].a + (1 - k) * 3.2;
        return [
          w / 2 + (x - w / 2) * k + Math.cos(a) * r - olho.x * 12,
          h / 2 + (y - h / 2) * k + Math.sin(a) * r - olho.y * 12,
        ];
      });
      c.strokeStyle = '#7fb0ff';
      c.lineWidth = 1;
      mapa.linhas.forEach(([a, b], i) => {
        const k = chega((t - 1250 - i * 22) / 500);
        if (!k) return;
        c.globalAlpha = foco.current === a || foco.current === b ? 0.95 : 0.34;
        c.beginPath();
        c.moveTo(...pos[a]);
        c.lineTo(pos[a][0] + (pos[b][0] - pos[a][0]) * k, pos[a][1] + (pos[b][1] - pos[a][1]) * k);
        c.stroke();
      });
      pos.forEach(([x, y], i) => {
        tamanho[i] += ((foco.current === i ? 2.3 : 1) - tamanho[i]) * 0.18;
        const pulso = parado ? 1 : 1 + 0.16 * Math.sin(agora / 700 + i * 1.7);
        const s = 26 * tamanho[i] * pulso * chega(t / 700);
        c.globalAlpha = 0.9;
        c.drawImage(halo, x - s / 2, y - s / 2, s, s);
        c.globalAlpha = 1;
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x, y, 1.9 * Math.sqrt(tamanho[i]), 0, 7);
        c.fill();
      });
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', mover); };
  }, [mapa, medida]);

  const pt = locale === 'pt';
  return (
    <div
      ref={caixa}
      className="seg-ceu"
      role="dialog"
      aria-modal="true"
      aria-label={pt ? 'Constelação de projetos' : 'Project constellation'}
      tabIndex={-1}
      onClick={(e) => { if (!(e.target as HTMLElement).closest('a')) onFechar(); }}
    >
      <canvas ref={tela} aria-hidden="true" />
      {mapa?.pontos.map(([x, y], i) => (
        <a
          key={projetos[i].slug}
          href={`/${locale}/projetos/${projetos[i].slug}`}
          className="seg-estrela"
          style={{ left: x, top: y }}
          aria-label={projetos[i].nome}
          onPointerEnter={(e) => e.pointerType === 'mouse' && marcar(i)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && marcar(-1)}
          onFocus={(e) => e.currentTarget.matches(':focus-visible') && marcar(i)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            /* No toque, o primeiro mostra o nome e o segundo abre. */
            if (ativo !== i) return marcar(i);
            navigate(`/${locale}/projetos/${projetos[i].slug}`);
          }}
        />
      ))}
      <p className="seg-ceu__nome" aria-hidden="true">
        {ativo >= 0 ? (
          <strong key={ativo}>{projetos[ativo].nome}</strong>
        ) : pt ? `${projetos.length} projetos, uma constelação. Escolha uma estrela.` : `${projetos.length} projects, one constellation. Pick a star.`}
      </p>
      <button type="button" className="seg-ceu__fechar" onClick={onFechar}>
        {pt ? 'Voltar para a mesa' : 'Back to the desk'}
      </button>
    </div>
  );
}
