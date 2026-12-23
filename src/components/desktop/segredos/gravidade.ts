/* A gravidade chega na mesa: ícones, widgets e título caem, empilham em cima
 * da barra e podem ser arremessados. "Arrumar" (ou Esc) devolve tudo.
 *
 * Física feita à mão: caixas sem rotação que se empurram, com uma inclinação
 * só visual. Mexe nas propriedades `translate` e `rotate`, que são separadas
 * do `transform` das animações da mesa. */

type Corpo = {
  el: HTMLElement; x0: number; y0: number; w: number; h: number;
  x: number; y: number; vx: number; vy: number; ang: number; va: number; espera: number; bx: number; by: number;
};

const CORPOS = '.win-arquivo, .mesa-arquivo, .widget, .ios-grade .ios-app, .and-grade .ios-app, h1';
const PISOS = '.tarefas, .dock, .ios-dock, .and-dock';
const visivel = (el: Element) => el.getClientRects().length > 0;

export function gravidade(mesa: HTMLElement, rotulo: string, aoFim: () => void) {
  const m = mesa.getBoundingClientRect();
  /* O tranco: tudo pula antes de cair, puxado para o meio, senão as colunas
     de ícones só desceriam em fila. */
  const corpos: Corpo[] = [...mesa.querySelectorAll<HTMLElement>(CORPOS)]
    .filter((el) => visivel(el) && !el.hasAttribute('data-no-lixo') && !el.parentElement!.closest('.widget'))
    .map((el, i) => {
      const r = el.getBoundingClientRect();
      /* Onde a pessoa já tinha arrastado: a queda parte dali e volta para lá. */
      const [bx = 0, by = 0] = el.style.translate.split(' ').map((v) => parseFloat(v) || 0);
      return {
        el, x0: r.left - m.left, y0: r.top - m.top, w: r.width, h: r.height,
        x: r.left - m.left, y: r.top - m.top, vx: ((m.left + m.width / 2 - r.left - r.width / 2) / m.width) * 26 * Math.random() + (Math.random() - 0.5) * 7,
        vy: -5 - Math.random() * 9,
        ang: 0, va: (Math.random() - 0.5) * 3.4, espera: 90 + (i % 7) * 55, bx, by,
      };
    });

  /* A barra é o chão só onde ela existe: no Mac dá para cair dos lados. */
  const pisos = [...mesa.querySelectorAll<HTMLElement>(PISOS)].filter(visivel).map((el) => {
    const r = el.getBoundingClientRect();
    return { a: r.left - m.left, b: r.right - m.left, y: r.top - m.top };
  });
  const W = m.width, H = m.height;
  const chao = (b: Corpo) => {
    let y = H;
    for (const p of pisos) if (b.x + b.w > p.a && b.x < p.b && b.y + b.h * 0.6 < p.y) y = Math.min(y, p.y);
    return y;
  };

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'seg-arrumar';
  botao.textContent = rotulo;
  mesa.append(botao);
  mesa.classList.add('mesa--gravidade');
  for (const b of corpos) b.el.style.willChange = 'translate, rotate';

  let pego: Corpo | null = null;
  const mao = { x: 0, y: 0, dx: 0, dy: 0 };
  const ponto = (e: PointerEvent) => { mao.x = e.clientX - m.left; mao.y = e.clientY - mesa.getBoundingClientRect().top; };
  const pegar = (e: PointerEvent) => {
    const b = corpos.find((c) => c.el.contains(e.target as Node));
    if (!b) return;
    e.preventDefault();
    ponto(e);
    pego = b; b.espera = 0;
    mao.dx = mao.x - b.x; mao.dy = mao.y - b.y;
  };
  const largar = () => { pego = null; };
  /* Durante a brincadeira os ícones são brinquedo, não link. */
  const semClique = (e: MouseEvent) => {
    if (corpos.some((c) => c.el.contains(e.target as Node))) { e.preventDefault(); e.stopPropagation(); }
  };
  const semArrasto = (e: Event) => e.preventDefault();
  const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') arrumar(); };

  let raf = 0;
  let antes = performance.now();
  let sobra = 0;

  const passo = () => {
    for (const b of corpos) {
      if (b === pego) {
        b.vx = (mao.x - mao.dx - b.x) * 0.32;
        b.vy = (mao.y - mao.dy - b.y) * 0.32;
      } else if (b.espera > 0) { b.espera -= 16.7; continue; }
      else b.vy += 0.75;
      b.vx = Math.max(-42, Math.min(42, b.vx));
      b.vy = Math.max(-42, Math.min(42, b.vy));
      const piso = chao(b);
      b.x += b.vx; b.y += b.vy;
      b.ang += b.va; b.va *= 0.97;
      if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * 0.5; }
      if (b.x + b.w > W) { b.x = W - b.w; b.vx = -Math.abs(b.vx) * 0.5; }
      if (b.y + b.h > piso) {
        b.y = piso - b.h;
        if (b.vy > 3) b.va += b.vx * 0.12 + (Math.random() - 0.5) * 1.2;
        b.vy = b.vy > 2.4 ? -b.vy * 0.38 : 0;
        b.vx *= 0.86; b.ang *= 0.8; b.va *= 0.7;
      }
    }
    for (let volta = 0; volta < 4; volta++) {
      for (let i = 0; i < corpos.length; i++) for (let j = i + 1; j < corpos.length; j++) {
        const a = corpos[i], b = corpos[j];
        if (a.espera > 0 || b.espera > 0) continue;
        const sx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const sy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (sx <= 0 || sy <= 0) continue;
        const pa = a === pego ? 0 : b === pego ? 1 : (b.w * b.h) / (a.w * a.h + b.w * b.h), pb = 1 - pa;
        if (sx < sy) {
          const s = a.x + a.w / 2 < b.x + b.w / 2 ? -1 : 1;
          a.x += s * sx * pa; b.x -= s * sx * pb;
          const v = a.vx - b.vx;
          if (v * s < 0) { a.vx -= v * pa * 1.25; b.vx += v * pb * 1.25; }
        } else {
          const s = a.y + a.h / 2 < b.y + b.h / 2 ? -1 : 1;
          a.y += s * sy * pa; b.y -= s * sy * pb;
          const v = a.vy - b.vy;
          if (v * s < 0) { a.vy -= v * pa * 1.15; b.vy += v * pb * 1.15; }
          const cima = s < 0 ? a : b;
          cima.ang *= 0.86; cima.va *= 0.8; cima.vx *= 0.95;
        }
      }
      for (const b of corpos) {
        if (b.espera > 0) continue;
        b.x = Math.max(0, Math.min(W - b.w, b.x));
        b.y = Math.min(b.y, chao(b) - b.h);
      }
    }
  };

  const quadro = (t: number) => {
    sobra = Math.min(60, sobra + t - antes);
    antes = t;
    while (sobra >= 16.7) { passo(); sobra -= 16.7; }
    for (const b of corpos) {
      b.el.style.translate = `${(b.x - b.x0 + b.bx).toFixed(1)}px ${(b.y - b.y0 + b.by).toFixed(1)}px`;
      b.el.style.rotate = `${b.ang.toFixed(2)}deg`;
    }
    raf = requestAnimationFrame(quadro);
  };

  let acabou = false;
  const desligar = () => {
    acabou = true;
    cancelAnimationFrame(raf);
    mesa.removeEventListener('pointerdown', pegar);
    window.removeEventListener('pointermove', ponto);
    window.removeEventListener('pointerup', largar);
    window.removeEventListener('pointercancel', largar);
    mesa.removeEventListener('click', semClique, true);
    mesa.removeEventListener('dragstart', semArrasto);
    window.removeEventListener('keydown', tecla);
    botao.remove();
    mesa.classList.remove('mesa--gravidade');
    for (const b of corpos) {
      for (const p of ['rotate', 'will-change']) b.el.style.removeProperty(p);
      if (b.bx || b.by) b.el.style.translate = `${b.bx}px ${b.by}px`;
      else b.el.style.removeProperty('translate');
    }
    aoFim();
  };
  const arrumar = () => {
    if (acabou) return;
    const voltas = corpos.map((b, i) =>
      b.el.animate(
        [{ translate: b.el.style.translate, rotate: b.el.style.rotate }, { translate: `${b.bx}px ${b.by}px`, rotate: '0deg' }],
        { duration: 620, delay: (i % 8) * 28, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'both' },
      ));
    desligar();
    void Promise.allSettled(voltas.map((v) => v.finished)).then(() => voltas.forEach((v) => v.cancel()));
  };

  mesa.addEventListener('pointerdown', pegar);
  window.addEventListener('pointermove', ponto);
  window.addEventListener('pointerup', largar);
  window.addEventListener('pointercancel', largar);
  mesa.addEventListener('click', semClique, true);
  mesa.addEventListener('dragstart', semArrasto);
  window.addEventListener('keydown', tecla);
  botao.addEventListener('click', arrumar);
  raf = requestAnimationFrame(quadro);
  return desligar;
}
