/* Dois cliques num espaço vazio: uma onda de choque em pixels corre a tela a
 * partir do clique, na mesma linguagem da cortina que troca de página. Na
 * mesa, os ícones sentem o tranco quando ela passa. */

import { nivelAtual } from '@/lib/nivel';

const VEL = 1.35; // px por ms

export function onda(x: number, y: number, atingidos: Iterable<HTMLElement> = []) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const w = innerWidth, h = innerHeight;
  const lado = nivelAtual() === 'leve' ? 26 : 16;
  const cv = document.createElement('canvas');
  cv.className = 'onda-de-pixels';
  cv.setAttribute('aria-hidden', 'true');
  cv.width = w; cv.height = h;
  document.body.append(cv);
  const c = cv.getContext('2d')!;
  const fim = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 190;
  const cols = Math.ceil(w / lado), lins = Math.ceil(h / lado);
  const sorte = Float32Array.from({ length: cols * lins }, () => Math.random());

  for (const el of atingidos) {
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, d = Math.hypot(dx, dy) || 1;
    const f = 34 * Math.max(0.15, 1 - d / fim);
    el.animate(
      [
        { translate: '0px 0px' },
        { translate: `${(dx / d) * f}px ${(dy / d) * f}px`, offset: 0.22, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
        { translate: `${(-dx / d) * f * 0.18}px ${(-dy / d) * f * 0.18}px`, offset: 0.62 },
        { translate: '0px 0px' },
      ],
      { duration: 620, delay: d / VEL, composite: 'add', easing: 'ease-out' },
    );
  }

  const t0 = performance.now();
  const quadro = (t: number) => {
    const raio = (t - t0) * VEL;
    if (raio > fim) return cv.remove();
    c.clearRect(0, 0, w, h);
    const forca = 1 - raio / fim;
    for (let j = 0, k = 0; j < lins; j++) {
      const cy = j * lado + lado / 2 - y;
      for (let i = 0; i < cols; i++, k++) {
        const cx = i * lado + lado / 2 - x;
        const atras = raio - Math.sqrt(cx * cx + cy * cy) + sorte[k] * 34;
        if (atras < 0 || atras > 190) continue;
        const frente = atras < 26;
        /* A frente é cheia; o rastro vai perdendo pixels. */
        if (!frente && sorte[k] < atras / 190) continue;
        c.globalAlpha = (frente ? 0.85 : 0.5 * (1 - atras / 190)) * (0.25 + forca * 0.75);
        c.fillStyle = frente ? '#cfe2ff' : sorte[k] > 0.7 ? '#7de2ff' : '#3f86ff';
        const s = lado * (frente ? 0.72 : 0.5);
        c.fillRect(i * lado + (lado - s) / 2, j * lado + (lado - s) / 2, s, s);
      }
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}
