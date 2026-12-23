'use client';

/* Os segredos da mesa. Aqui só ficam os gatilhos, que pesam quase nada; cada
 * segredo mora no próprio arquivo e só é baixado quando alguém o descobre.
 *
 *   dois cliques no papel de parede .... onda de pixels
 *   clicar no número de projetos ....... constelação
 *   cinco cliques no título ou Konami .. gravidade
 *   lixeira ............................ arquivos (e a tela de erro)
 *   "cmd" na busca, ou a lupa do Mac ... terminal
 *   F12 ................................ recado no console */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Locale } from '@/i18n/config';
import { rolarAte } from '@/components/scroll/SmoothScroll';
import { EVENTO_SEGREDO, type Segredo } from './abrir';

const Janelas = dynamic(() => import('./Janelas'), { ssr: false });
const TelaDeErro = dynamic(() => import('./TelaDeErro'), { ssr: false });
const Constelacao = dynamic(() => import('./Constelacao'), { ssr: false });

type Projeto = { slug: string; nome: string };

const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' ');
const OCUPADO = 'a, button, input, h1, .widget, [role="dialog"], [role="status"]';
const SENTEM = '.win-arquivo, .mesa-arquivo, .widget, .ios-app, .tarefas__app, h1';
const poucoMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let recadoDado = false;

export default function Segredos({
  mesa, locale, projetos,
}: {
  mesa: RefObject<HTMLElement | null>;
  locale: Locale;
  projetos: Projeto[];
}) {
  const [aberto, setAberto] = useState<Segredo | null>(null);
  const devolverFoco = useRef<HTMLElement | null>(null);
  const pararGravidade = useRef<(() => void) | null>(null);

  const fechar = useCallback(() => {
    setAberto(null);
    devolverFoco.current?.focus({ preventScroll: true });
  }, []);

  const soltarOnda = useCallback(async (x = innerWidth / 2, y = innerHeight * 0.42) => {
    const el = mesa.current;
    if (!el) return;
    const { onda } = await import('@/components/interacoes/onda');
    onda(x, y, [...el.querySelectorAll<HTMLElement>(SENTEM)].filter((i) => i.getClientRects().length));
  }, [mesa]);

  const soltarGravidade = useCallback(async () => {
    const el = mesa.current;
    if (!el || pararGravidade.current || poucoMovimento()) return;
    pararGravidade.current = () => {};
    const { gravidade } = await import('./gravidade');
    pararGravidade.current = gravidade(
      el,
      locale === 'pt' ? 'Arrumar a mesa' : 'Tidy up the desk',
      () => { pararGravidade.current = null; },
    );
  }, [mesa, locale]);

  const revelar = useCallback((nome: Segredo) => {
    if (nome === 'onda') return void soltarOnda();
    if (nome === 'gravidade') { setAberto(null); return void soltarGravidade(); }
    const foco = document.activeElement;
    if (foco instanceof HTMLElement && !foco.closest('[role="dialog"]')) devolverFoco.current = foco;
    setAberto(nome);
  }, [soltarOnda, soltarGravidade]);

  useEffect(() => {
    const ouvir = (e: Event) => revelar((e as CustomEvent<Segredo>).detail);
    window.addEventListener(EVENTO_SEGREDO, ouvir);
    return () => window.removeEventListener(EVENTO_SEGREDO, ouvir);
  }, [revelar]);

  useEffect(() => () => pararGravidade.current?.(), []);

  useEffect(() => {
    const el = mesa.current;
    if (!el) return;

    /* Dois toques contados à mão: o `dblclick` não chega em todo celular. */
    let ultimo = { t: 0, x: 0, y: 0 };
    let noTitulo = 0;
    let inicioTitulo = 0;
    const clique = (e: MouseEvent) => {
      const alvo = e.target as HTMLElement;
      if (pararGravidade.current) return;
      if (alvo.closest('.widget--producao')) return revelar('constelacao');
      if (alvo.closest('h1')) {
        if (e.timeStamp - inicioTitulo > 2500) { noTitulo = 0; inicioTitulo = e.timeStamp; }
        if (++noTitulo === 5) { noTitulo = 0; revelar('gravidade'); }
        return;
      }
      if (alvo.closest(OCUPADO)) return;
      const perto = Math.hypot(e.clientX - ultimo.x, e.clientY - ultimo.y) < 40;
      if (perto && e.timeStamp - ultimo.t < 380) {
        ultimo = { t: 0, x: 0, y: 0 };
        void soltarOnda(e.clientX, e.clientY);
      } else ultimo = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    };

    /* As setas do código rolariam a página: a partir da terceira certa, elas
       são do segredo. */
    let passo = 0;
    const tecla = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.('input, textarea')) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      passo = k === KONAMI[passo] ? passo + 1 : k === KONAMI[0] ? (passo === 2 ? 2 : 1) : 0;
      if (passo > 2) e.preventDefault();
      if (passo === KONAMI.length) { passo = 0; rolarAte(0); revelar('gravidade'); }
    };

    el.addEventListener('click', clique);
    window.addEventListener('keydown', tecla);
    return () => {
      el.removeEventListener('click', clique);
      window.removeEventListener('keydown', tecla);
    };
  }, [mesa, revelar, soltarOnda]);

  /* Aberto: Esc fecha, e rolar para fora da mesa também. */
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar(); };
    const rolou = () => {
      const r = mesa.current?.getBoundingClientRect();
      if (r && r.bottom < r.height * 0.45) setAberto(null);
    };
    window.addEventListener('keydown', tecla);
    window.addEventListener('scroll', rolou, { passive: true });
    return () => {
      window.removeEventListener('keydown', tecla);
      window.removeEventListener('scroll', rolou);
    };
  }, [aberto, fechar, mesa]);

  useEffect(() => {
    if (recadoDado) return;
    recadoDado = true;
    console.log(
      `%c\n██╗    ██╗ █████╗\n██║    ██║██╔══██╗\n██║ █╗ ██║███████║\n██║███╗██║██╔══██║\n╚███╔███╔╝██║  ██║\n ╚══╝╚══╝ ╚═╝  ╚═╝\n%c${
        locale === 'pt'
          ? 'Já que você tá fuçando, a gente vai se dar bem. Me chama: winiston.com.br/pt/contato\nDica: tem coisa escondida na área de trabalho. Começa pela lixeira.'
          : 'If you are poking around in here, we will get along. Say hi: winiston.com.br/en/contato\nHint: there are things hidden on the desktop. Start with the trash.'
      }`,
      'color:#5b9cff;font-family:monospace;line-height:1.15',
      'color:inherit;font-size:13px;line-height:1.6',
    );
  }, [locale]);

  if (aberto === 'lixeira' || aberto === 'terminal')
    return <Janelas key={aberto} qual={aberto} locale={locale} projetos={projetos} onFechar={fechar} />;
  if (aberto === 'azul') return <TelaDeErro locale={locale} onFechar={fechar} />;
  if (aberto === 'constelacao') return <Constelacao locale={locale} projetos={projetos} onFechar={fechar} />;
  return null;
}
