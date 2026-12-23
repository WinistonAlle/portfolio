/* Dois cliques no papel de parede: uma flor abre no ponto do clique, e as
 * pétalas se soltam e vão embora no vento. O mouse sopra as que estiverem
 * perto. Canvas 2D: são poucas formas, e assim roda em qualquer máquina. */

import { nivelAtual } from '@/lib/nivel';

type Petala = {
  x: number; y: number; vx: number; vy: number;
  ang: number; giro: number; tam: number; tom: number;
  nasce: number; solta: number; vida: number; fase: number;
};

const TONS = [['#1b4fd8', '#8fc0ff'], ['#2f6bff', '#cfe3ff'], ['#4b3fe0', '#a9b4ff'], ['#0f3bb0', '#5b9cff']];
let ativa: { soltar: (x: number, y: number) => void } | null = null;

const mola = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 8 - 0.75) * 2.1) * -1);

function forma(tam: number) {
  const p = new Path2D();
  p.moveTo(0, 0);
  p.bezierCurveTo(tam * 0.42, -tam * 0.28, tam * 0.4, -tam * 0.82, 0, -tam);
  p.bezierCurveTo(-tam * 0.4, -tam * 0.82, -tam * 0.42, -tam * 0.28, 0, 0);
  return p;
}

export function petalas(mesa: HTMLElement, x: number, y: number) {
  if (ativa) return ativa.soltar(x, y);

  const cv = document.createElement('canvas');
  cv.className = 'seg-petalas';
  cv.setAttribute('aria-hidden', 'true');
  mesa.append(cv);
  const c = cv.getContext('2d')!;
  const leve = nivelAtual() === 'leve';
  const dpr = leve ? 1 : Math.min(devicePixelRatio, 1.5);
  const w = mesa.clientWidth, h = mesa.clientHeight;
  cv.width = w * dpr; cv.height = h * dpr;

  /* Uma forma e um degradê por tom, em tamanho 100, reaproveitados. */
  const base = forma(100);
  const tintas = TONS.map(([a, b]) => {
    const g = c.createLinearGradient(0, 0, 0, -100);
    g.addColorStop(0, a); g.addColorStop(1, b);
    return g;
  });

  const lista: Petala[] = [];
  const mouse = { x: -999, y: -999, vx: 0, vy: 0 };
  const mover = (e: PointerEvent) => {
    const r = mesa.getBoundingClientRect();
    const nx = e.clientX - r.left, ny = e.clientY - r.top;
    if (mouse.x > -900) { mouse.vx = nx - mouse.x; mouse.vy = ny - mouse.y; }
    mouse.x = nx; mouse.y = ny;
  };
  mesa.addEventListener('pointermove', mover);

  const soltar = (ox: number, oy: number) => {
    if (lista.length > 150) return;
    const agora = performance.now();
    const aneis = leve ? [[7, 78]] : [[9, 104], [8, 76], [6, 46]];
    aneis.forEach(([n, tam], anel) => {
      for (let i = 0; i < n; i++) {
        lista.push({
          x: ox, y: oy, vx: 0, vy: 0,
          ang: ((i + anel * 0.5) / n) * Math.PI * 2, giro: (Math.random() - 0.5) * 0.05,
          tam: tam * (0.92 + Math.random() * 0.16), tom: (i + anel) % TONS.length,
          nasce: agora + anel * 90 + i * 16, solta: agora + 1050 + (2 - anel) * 130 + Math.random() * 420,
          vida: 2600 + Math.random() * 1500, fase: Math.random() * 6.28,
        });
      }
    });
  };

  let antes = performance.now();
  const quadro = (t: number) => {
    const dt = Math.min(2.5, (t - antes) / 16.7);
    antes = t;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    for (let i = lista.length - 1; i >= 0; i--) {
      const p = lista[i];
      const idade = t - p.solta;
      if (idade > p.vida || p.y > h + 130) { lista.splice(i, 1); continue; }
      const abre = mola((t - p.nasce) / 720);
      if (abre <= 0) continue;
      let dobra = 1;
      if (idade > 0) {
        if (!p.vx && !p.vy) {
          p.vx = Math.sin(p.ang) * (2.2 + Math.random() * 2.4);
          p.vy = -Math.cos(p.ang) * (2.2 + Math.random() * 2) - 1.4;
        }
        const perto = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (perto < 130) { p.vx += mouse.vx * 0.045 * dt; p.vy += mouse.vy * 0.045 * dt; }
        p.vx += (0.035 + Math.sin(t / 620 + p.fase) * 0.06) * dt;
        p.vy += 0.045 * dt;
        p.vx *= 0.985 ** dt; p.vy *= 0.97 ** dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.ang += (p.giro + p.vx * 0.004) * dt;
        /* A pétala vira no ar: estreita e alarga, como folha caindo. */
        dobra = 0.35 + 0.65 * Math.abs(Math.cos(idade / (340 + p.fase * 45)));
      }
      const some = Math.min(1, Math.max(0, (p.vida - idade) / 700));
      const k = (p.tam / 100) * abre * (idade > 0 ? 1 - Math.min(0.45, idade / 6000) : 1);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.ang);
      c.scale(k * dobra, k);
      c.globalAlpha = 0.9 * some;
      c.fillStyle = tintas[p.tom];
      c.fill(base);
      c.globalAlpha = 0.45 * some;
      c.strokeStyle = '#e6f0ff';
      c.lineWidth = 1.2;
      c.stroke(base);
      c.restore();
    }
    mouse.vx *= 0.8; mouse.vy *= 0.8;
    if (lista.length && cv.isConnected) requestAnimationFrame(quadro);
    else {
      ativa = null;
      mesa.removeEventListener('pointermove', mover);
      cv.remove();
    }
  };

  ativa = { soltar };
  soltar(x, y);
  requestAnimationFrame(quadro);
}
