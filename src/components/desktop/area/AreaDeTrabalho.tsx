'use client';

/* A mesa que funciona de verdade, no Windows e no Mac: arrastar ícones e
 * widgets, selecionar com o laço, jogar na lixeira, botão direito, pasta
 * nova, papel de parede. Só no computador com mouse.
 *
 * Os ícones são os mesmos <a> que a mesa já desenha. Aqui eles são achados
 * por `data-id` e movidos pela propriedade `translate`, sem estado do React
 * por quadro. Clique simples continua abrindo a página. */

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import type { Locale } from '@/i18n/config';
import type { Sistema } from '@/lib/sistema';
import { Pasta } from '../icones';
import { PastaWin } from '../icones-windows';
import { abrirSegredo } from '../segredos/abrir';
import { desfazerLixo, jogarNoLixo, restaurarTudo, useLixo } from './lixo';
import { TEXTOS, type TextoArea } from './textos';
import './area.css';

type PastaNova = { id: string; nome: string; x: number; y: number };
type Item = { rotulo: string; fazer: () => void; separa?: boolean };
type Menu = { x: number; y: number; itens: Item[] };

const ICONE = '.mesa-arquivo[data-id], .win-arquivo[data-id]';
const MOVEL = `${ICONE}, .mesa-mac .widget, .mesa-win .widget`;
const LIXEIRA = '.dock__item--lixo, button.win-arquivo';
const FORA = '[role="dialog"], [role="status"], .tarefas, .dock, .mesa-menu, .area-menu, input';
const PAPEIS = { windows: ['', 'android', 'malha'], apple: ['', 'windows', 'malha'] } as const;
const CURVA = 'cubic-bezier(0.2, 0, 0, 1)';

/* Sobrevivem à ida e volta entre páginas, como o lixo. */
let pastasGuardadas: PastaNova[] = [];
let conta = 0;

const visivel = (el: Element) => el.getClientRects().length > 0 && !el.hasAttribute('data-no-lixo');
const nomeDe = (el: Element) => el.querySelector('.win-arquivo__nome, .mesa-arquivo__nome')?.textContent ?? '';
const cruza = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

function MenuDeContexto({ menu, rotulo, fechar }: { menu: Menu; rotulo: string; fechar: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  /* Nasce no cursor e vira para dentro quando não cabe. */
  useLayoutEffect(() => {
    const el = ref.current!;
    const pai = el.offsetParent!;
    el.style.left = `${Math.max(6, Math.min(menu.x, pai.clientWidth - el.offsetWidth - 6))}px`;
    el.style.top = `${Math.max(6, Math.min(menu.y, pai.clientHeight - el.offsetHeight - 6))}px`;
    el.querySelector('button')?.focus({ preventScroll: true });
  }, [menu]);

  const teclas = (e: KeyboardEvent) => {
    const bs = [...ref.current!.querySelectorAll('button')];
    const i = bs.indexOf(document.activeElement as HTMLButtonElement);
    const ir = { ArrowDown: i + 1, ArrowUp: i - 1 + bs.length, Home: 0, End: bs.length - 1 }[e.key];
    if (ir !== undefined) { e.preventDefault(); bs[ir % bs.length].focus(); }
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); fechar(); }
  };

  return (
    <div ref={ref} className="area-menu" role="menu" aria-label={rotulo} onKeyDown={teclas}>
      {menu.itens.map((i) => (
        <button
          key={i.rotulo}
          type="button"
          role="menuitem"
          className={i.separa ? 'area-menu__separa' : undefined}
          onPointerEnter={(e) => e.currentTarget.focus({ preventScroll: true })}
          onClick={() => { fechar(); i.fazer(); }}
        >
          {i.rotulo}
        </button>
      ))}
    </div>
  );
}

export default function AreaDeTrabalho({
  mesa, locale, so,
}: {
  mesa: RefObject<HTMLElement | null>;
  locale: Locale;
  so: Sistema;
}) {
  const t: TextoArea = TEXTOS[locale];
  const windows = so === 'windows';
  const lixo = useLixo();
  const laco = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [pastas, setPastas] = useState<PastaNova[]>(pastasGuardadas);
  const [editando, setEditando] = useState<string | null>(null);
  const [papel, setPapel] = useState(0);
  const [aviso, setAviso] = useState<{ texto: string; n: number } | null>(null);

  const avisar = (texto: string) => setAviso({ texto, n: ++conta });
  const mudarPastas = (f: (p: PastaNova[]) => PastaNova[]) => setPastas((p) => (pastasGuardadas = f(p)));

  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(id);
  }, [aviso]);

  /* Quem está no lixo some da mesa, mas o lugar na grade continua dele. */
  useEffect(() => {
    mesa.current?.querySelectorAll<HTMLElement>(ICONE).forEach((el) => {
      const fora = lixo.some((l) => l.id === el.dataset.id);
      if (fora) el.removeAttribute('data-sel');
      el.toggleAttribute('data-no-lixo', fora);
    });
  }, [lixo, pastas, so, mesa]);

  /* As ações que o ouvinte nativo chama; a ref evita religar tudo a cada
     desenho do componente. */
  const acoes = useRef<{ jogar: (els: HTMLElement[]) => void; abrirMenu: (e: MouseEvent) => void }>({ jogar() {}, abrirMenu() {} });

  const posicoes = useRef(new Map<HTMLElement, { x: number; y: number }>());
  const pos = (el: HTMLElement) => posicoes.current.get(el) ?? { x: 0, y: 0 };
  const mover = (el: HTMLElement, x: number, y: number) => {
    posicoes.current.set(el, { x, y });
    el.style.translate = `${x}px ${y}px`;
  };
  const voltar = (el: HTMLElement, x: number, y: number) => {
    const de = pos(el);
    mover(el, x, y);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.animate([{ translate: `${de.x}px ${de.y}px` }, { translate: `${x}px ${y}px` }], { duration: 340, easing: CURVA });
  };
  const moveis = () => [...(mesa.current?.querySelectorAll<HTMLElement>(MOVEL) ?? [])].filter(visivel);
  const icones = () => moveis().filter((el) => el.matches(ICONE));
  const marcados = () => icones().filter((el) => el.hasAttribute('data-sel'));
  const limpar = () => mesa.current?.querySelectorAll('[data-sel]').forEach((el) => el.removeAttribute('data-sel'));
  const lixeira = () => [...(mesa.current?.querySelectorAll<HTMLElement>(LIXEIRA) ?? [])].find(visivel);

  const jogar = (els: HTMLElement[]) => {
    const alvo = lixeira();
    if (!els.length || !alvo) return;
    const r = alvo.getBoundingClientRect();
    const itens = els.map((el) => ({ id: el.dataset.id!, nome: nomeDe(el) }));
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const idas = calmo ? [] : els.map((el, i) => {
      const b = el.getBoundingClientRect(), p = pos(el);
      const x = p.x + r.left + r.width / 2 - b.left - b.width / 2;
      const y = p.y + r.top + r.height / 2 - b.top - b.height / 2;
      return el.animate(
        [
          { translate: `${p.x}px ${p.y}px`, scale: 1, rotate: '0deg' },
          { translate: `${x}px ${y}px`, scale: 0.12, rotate: '28deg', opacity: 0.4 },
        ],
        { duration: 300, delay: i * 45, easing: 'cubic-bezier(0.3, 0, 1, 1)', fill: 'forwards' },
      ).finished;
    });
    void Promise.allSettled(idas).then((fins) => {
      jogarNoLixo(itens);
      els.forEach((el) => { posicoes.current.delete(el); el.style.removeProperty('translate'); el.toggleAttribute('data-no-lixo', true); });
      fins.forEach((f) => f.status === 'fulfilled' && f.value.cancel());
      if (!calmo)
        alvo.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 380, easing: 'ease-out' });
      const texto = itens.some((i) => i.id === 'curriculo') ? t.curriculo : t.foi;
      avisar(windows ? texto : texto.replace('Ctrl', 'Cmd'));
    });
  };

  const criarPasta = (x: number, y: number) => {
    const id = `pasta-${++conta}`;
    mudarPastas((p) => [...p, { id, nome: t.novaPasta, x, y }]);
    setEditando(id);
  };

  const abrirMenu = (e: MouseEvent) => {
    const area = mesa.current!;
    const alvo = e.target as HTMLElement;
    const r = area.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const icone = alvo.closest<HTMLElement>(ICONE);
    let itens: Item[];
    if (alvo.closest(LIXEIRA)) {
      itens = [{ rotulo: t.abrir, fazer: () => abrirSegredo('lixeira') }];
      if (lixo.length) itens.push({ rotulo: t.restaurar, fazer: restaurarTudo });
    } else if (alvo.closest(FORA)) return;
    else if (icone) {
      if (!icone.hasAttribute('data-sel')) { limpar(); icone.setAttribute('data-sel', ''); }
      const href = icone.getAttribute('href');
      itens = [
        { rotulo: t.abrir, fazer: () => icone.click() },
        href
          ? { rotulo: t.aba, fazer: () => window.open(href, '_blank', 'noopener') }
          : { rotulo: t.renomear, fazer: () => setEditando(icone.dataset.id!) },
        { rotulo: t.jogar, fazer: () => jogar(marcados()), separa: true },
      ];
    } else {
      itens = [
        { rotulo: t.novaPasta, fazer: () => criarPasta(x - 49, y - 40) },
        { rotulo: t.tudo, fazer: () => icones().forEach((el) => el.setAttribute('data-sel', '')) },
        { rotulo: t.organizar, fazer: () => moveis().forEach((el) => voltar(el, 0, 0)) },
        { rotulo: t.papel, fazer: () => setPapel((n) => n + 1) },
        { rotulo: t.terminal, fazer: () => abrirSegredo('terminal'), separa: true },
        { rotulo: t.gravidade, fazer: () => abrirSegredo('gravidade') },
      ];
    }
    e.preventDefault();
    setMenu({ x, y, itens });
  };

  useEffect(() => {
    acoes.current = { jogar, abrirMenu };
  });

  useEffect(() => {
    const area = mesa.current;
    if (!area) return;
    const brincando = () => area.classList.contains('mesa--gravidade');
    let gesto: {
      x: number; y: number; andou: boolean;
      grupo: { el: HTMLElement; x: number; y: number }[] | null;
      pego: HTMLElement | null;
    } | null = null;
    let engolirClique = false;

    const sobreALixeira = (e: PointerEvent) => {
      const r = lixeira()?.getBoundingClientRect();
      const m = 16;
      return !!r && e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m;
    };

    const baixar = (e: PointerEvent) => {
      const alvo = e.target as HTMLElement;
      if (!alvo.closest('.area-menu')) setMenu(null);
      if (e.button !== 0 || e.pointerType === 'touch' || brincando() || alvo.closest(FORA)) return;
      const pego = alvo.closest<HTMLElement>(MOVEL);
      if (!pego && alvo.closest('a, button')) return;
      if (!pego) limpar();
      gesto = { x: e.clientX, y: e.clientY, andou: false, grupo: null, pego };
    };

    const andar = (e: PointerEvent) => {
      if (!gesto) return;
      const dx = e.clientX - gesto.x, dy = e.clientY - gesto.y;
      if (!gesto.andou) {
        if (Math.hypot(dx, dy) < 5) return;
        gesto.andou = true;
        area.classList.add('mesa--arrastando');
        const { pego } = gesto;
        if (pego) {
          if (!pego.hasAttribute('data-sel')) { limpar(); if (pego.matches(ICONE)) pego.setAttribute('data-sel', ''); }
          const els = pego.matches(ICONE) ? marcados() : [pego];
          gesto.grupo = els.map((el) => ({ el, ...pos(el) }));
          els.forEach((el) => el.setAttribute('data-no-ar', ''));
        }
      }
      if (gesto.grupo) {
        gesto.grupo.forEach((g) => mover(g.el, g.x + dx, g.y + dy));
        lixeira()?.toggleAttribute('data-alvo', sobreALixeira(e));
        return;
      }
      const m = area.getBoundingClientRect();
      const px = Math.max(m.left, Math.min(m.right, e.clientX)), py = Math.max(m.top, Math.min(m.bottom, e.clientY));
      const caixa = new DOMRect(Math.min(gesto.x, px), Math.min(gesto.y, py), Math.abs(px - gesto.x), Math.abs(py - gesto.y));
      const el = laco.current!;
      el.hidden = false;
      el.style.cssText = `left:${caixa.x - m.left}px;top:${caixa.y - m.top}px;width:${caixa.width}px;height:${caixa.height}px`;
      icones().forEach((i) => i.toggleAttribute('data-sel', cruza(caixa, i.getBoundingClientRect())));
    };

    const soltar = (e: PointerEvent) => {
      const g = gesto;
      gesto = null;
      if (!g?.andou) return;
      engolirClique = true;
      setTimeout(() => { engolirClique = false; });
      area.classList.remove('mesa--arrastando');
      laco.current!.hidden = true;
      if (!g.grupo) return;
      lixeira()?.removeAttribute('data-alvo');
      g.grupo.forEach(({ el }) => el.removeAttribute('data-no-ar'));
      if (e.type === 'pointerup' && sobreALixeira(e)) {
        if (g.pego!.matches(ICONE)) return acoes.current.jogar(g.grupo.map((i) => i.el));
        voltar(g.grupo[0].el, g.grupo[0].x, g.grupo[0].y);
        return avisar(t.widget);
      }
      /* Largado fora da mesa ou debaixo da barra: volta para onde estava. */
      const m = area.getBoundingClientRect();
      const cabe = e.clientX > m.left && e.clientX < m.right && e.clientY > m.top + 4 && e.clientY < m.bottom - 56;
      if (!cabe) g.grupo.forEach((i) => voltar(i.el, i.x, i.y));
    };

    const clique = (e: MouseEvent) => {
      if (engolirClique) { e.preventDefault(); e.stopPropagation(); }
    };
    const semArrastoNativo = (e: Event) => e.preventDefault();
    const semTexto = (e: Event) => {
      const n = e.target instanceof Element ? e.target : (e.target as Node).parentElement;
      if (!n?.closest('input, [role="dialog"]')) e.preventDefault();
    };
    const contexto = (e: MouseEvent) => {
      /* Com Shift o menu do navegador continua ao alcance. */
      if (!e.shiftKey && !brincando()) acoes.current.abrirMenu(e);
    };
    const tecla = (e: globalThis.KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (alvo.closest?.('input, textarea, [role="dialog"]') || area.getBoundingClientRect().bottom < 120) return;
      if (e.key === 'Escape') limpar();
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const els = marcados();
        const focado = alvo.closest?.<HTMLElement>(ICONE);
        if (!els.length && focado) els.push(focado);
        if (els.length) { e.preventDefault(); acoes.current.jogar(els); }
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) desfazerLixo();
    };
    /* A janela mudou de tamanho: posições antigas podem ter saído da tela. */
    const redimensionou = () => {
      posicoes.current.forEach((_, el) => el.style.removeProperty('translate'));
      posicoes.current.clear();
      setMenu(null);
    };
    const rolou = () => setMenu(null);

    area.addEventListener('pointerdown', baixar);
    window.addEventListener('pointermove', andar);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    area.addEventListener('click', clique, true);
    area.addEventListener('dragstart', semArrastoNativo);
    area.addEventListener('selectstart', semTexto);
    area.addEventListener('contextmenu', contexto);
    window.addEventListener('keydown', tecla);
    window.addEventListener('resize', redimensionou);
    window.addEventListener('scroll', rolou, { passive: true });
    return () => {
      area.removeEventListener('pointerdown', baixar);
      window.removeEventListener('pointermove', andar);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', soltar);
      area.removeEventListener('click', clique, true);
      area.removeEventListener('dragstart', semArrastoNativo);
      area.removeEventListener('selectstart', semTexto);
      area.removeEventListener('contextmenu', contexto);
      window.removeEventListener('keydown', tecla);
      window.removeEventListener('resize', redimensionou);
      window.removeEventListener('scroll', rolou);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as funções só leem refs
  }, [mesa, so, locale]);

  const batizar = (id: string, nome: string) => {
    mudarPastas((p) => p.map((i) => (i.id === id ? { ...i, nome: nome.trim() || t.novaPasta } : i)));
    setEditando(null);
  };
  const c = windows ? 'win-arquivo' : 'mesa-arquivo';
  const fundo = PAPEIS[so][papel % 3];

  return (
    <>
      {fundo && <div key={fundo} className={`area-papel area-papel--${fundo}`} aria-hidden="true" />}
      <div ref={laco} className="area-laco" hidden aria-hidden="true" />

      {pastas.map((p) => (
        <div
          key={p.id}
          data-id={p.id}
          role={editando === p.id ? undefined : 'button'}
          tabIndex={editando === p.id ? undefined : 0}
          className={`${c} area-pasta`}
          style={{ left: p.x, top: p.y }}
          onClick={() => editando !== p.id && avisar(t.vazia)}
          onKeyDown={(e) => { if (e.key === 'Enter' && editando !== p.id) avisar(t.vazia); }}
        >
          <span className={`${c}__icone`}>{windows ? <PastaWin /> : <Pasta size={80} />}</span>
          {editando === p.id ? (
            <input
              autoFocus
              defaultValue={p.nome}
              maxLength={40}
              aria-label={t.nome}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={(e) => batizar(p.id, e.currentTarget.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur();
              }}
            />
          ) : (
            <span className={`${c}__nome`}>{p.nome}</span>
          )}
        </div>
      ))}

      {menu && <MenuDeContexto menu={menu} rotulo={t.menu} fechar={() => setMenu(null)} />}
      <p className="area-aviso" role="status">{aviso && <span key={aviso.n}>{aviso.texto}</span>}</p>
    </>
  );
}
