'use client';

/* A lixeira aberta e o terminal. Uma moldura só, com os botões do lado que o
 * sistema de quem olha usa, e que se arrasta pela barra de título. */

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { usePixelTransition } from '@/components/transition/PixelTransition';
import { SOCIALS } from '@/data/socials';
import type { Locale } from '@/i18n/config';
import { useSistema } from '@/lib/sistema';
import { Documento, Pasta } from '../icones';
import { PastaWin } from '../icones-windows';
import { restaurar, restaurarTudo, useLixo } from '../area/lixo';
import { abrirSegredo } from './abrir';
import './segredos.css';

type Projeto = { slug: string; nome: string };

function Moldura({ titulo, tipo, onFechar, fechar, children }: {
  titulo: string; tipo: string; onFechar: () => void; fechar: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const windows = useSistema() === 'windows';
  const pega = useRef<{ x: number; y: number } | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const segurar = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pega.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };
  const arrastar = (e: PointerEvent<HTMLDivElement>) => {
    if (!pega.current) return;
    /* Nunca some da tela: a barra sempre fica ao alcance. */
    const lx = innerWidth * 0.42, ly = innerHeight * 0.32;
    setPos({
      x: Math.max(-lx, Math.min(lx, e.clientX - pega.current.x)),
      y: Math.max(-ly * 0.45, Math.min(ly, e.clientY - pega.current.y)),
    });
  };

  return (
    <div
      ref={ref}
      className={`seg-janela seg-janela--${tipo} seg-janela--${windows ? 'win' : 'mac'}`}
      role="dialog"
      aria-label={titulo}
      style={{ translate: `calc(-50% + ${pos.x}px) calc(-50% + ${pos.y}px)` }}
    >
      <div className="seg-janela__barra" onPointerDown={segurar} onPointerMove={arrastar} onPointerUp={() => { pega.current = null; }}>
        <span>{titulo}</span>
        <button type="button" aria-label={fechar} onClick={onFechar} autoFocus={tipo === 'lixeira'}>
          <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="m.5.5 9 9m0-9-9 9" /></svg>
        </button>
      </div>
      {children}
    </div>
  );
}

/* ---------- Lixeira ---------- */

const LIXO = {
  pt: [
    ['site-final-v7-agora-vai.zip', '1,2 GB', 'A v8 saiu no dia seguinte.'],
    ['node_modules', '48 GB', 'O objeto mais pesado do universo conhecido.'],
    ['na-minha-maquina-funciona.txt', '1 KB', 'Joguei fora no dia em que aprendi a fazer deploy.'],
    ['logo-um-pouquinho-maior.png', '9 MB', 'Um pouquinho. Só mais um pouquinho.'],
    ['console.log-aqui.js', '404 B', '"aqui", "aqui2", "agora vai", "por que".'],
    ['nao-abra.exe', '???', ''],
  ],
  en: [
    ['site-final-v7-this-is-it.zip', '1.2 GB', 'v8 came out the next day.'],
    ['node_modules', '48 GB', 'The heaviest object in the known universe.'],
    ['works-on-my-machine.txt', '1 KB', 'Threw it away the day I learned to deploy.'],
    ['logo-slightly-bigger.png', '9 MB', 'Slightly. Just slightly more.'],
    ['console.log-here.js', '404 B', '"here", "here2", "come on", "why".'],
    ['do-not-open.exe', '???', ''],
  ],
} as const;

function Lixeira({ locale }: { locale: Locale }) {
  const [sel, setSel] = useState(-1);
  const windows = useSistema() === 'windows';
  const itens = LIXO[locale];
  const jogados = useLixo();
  const pt = locale === 'pt';
  return (
    <>
      <ul className="seg-lixo" data-lenis-prevent>
        {/* O que a pessoa jogou vem antes, e um clique devolve para a mesa. */}
        {jogados.map(({ id, nome }) => (
          <li key={id}>
            <button type="button" className="seg-lixo__seu" onClick={() => restaurar(id)}>
              {nome.includes('.') ? <Documento size={48} extensao={nome.split('.').pop()!.toUpperCase()} /> : windows ? <PastaWin /> : <Pasta size={48} />}
              <span>{nome}</span>
              <small>{pt ? 'Restaurar' : 'Restore'}</small>
            </button>
          </li>
        ))}
        {itens.map(([nome, peso, recado], i) => (
          <li key={nome}>
            <button
              type="button"
              className={sel === i ? 'seg-lixo__sel' : ''}
              onClick={() => (recado ? setSel(i) : abrirSegredo('azul'))}
            >
              {nome === 'node_modules'
                ? (windows ? <PastaWin /> : <Pasta size={48} />)
                : <Documento size={48} extensao={nome.split('.').pop()!.toUpperCase()} />}
              <span>{nome}</span>
              <small>{peso}</small>
            </button>
          </li>
        ))}
      </ul>
      {jogados.length > 1 && (
        <button type="button" className="seg-lixo__tudo" onClick={restaurarTudo}>{pt ? 'Restaurar tudo' : 'Restore all'}</button>
      )}
      <p className="seg-lixo__recado" role="status">
        {sel >= 0 ? itens[sel][2] : locale === 'pt' ? `${itens.length} itens que eu prefiro esquecer` : `${itens.length} items I would rather forget`}
      </p>
    </>
  );
}

/* ---------- Terminal ---------- */

const zap = SOCIALS.find((s) => s.id === 'whatsapp')!.href;
const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function Terminal({ locale, projetos, onFechar }: { locale: Locale; projetos: Projeto[]; onFechar: () => void }) {
  const pt = locale === 'pt';
  const { navigate } = usePixelTransition();
  const [linhas, setLinhas] = useState<ReactNode[]>([
    pt ? 'WinistonOS. Digite "ajuda" para ver os comandos.' : 'WinistonOS. Type "help" to see the commands.',
  ]);
  const [texto, setTexto] = useState('');
  const historico = useRef<string[]>([]);
  const volta = useRef(0);
  const fim = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const prompt = pt ? 'visitante@winiston:~$' : 'guest@winiston:~$';

  useEffect(() => { fim.current?.scrollTo({ top: fim.current.scrollHeight }); }, [linhas]);
  useEffect(() => { campo.current?.focus({ preventScroll: true }); }, []);

  const link = (href: string, nome: string) => (
    <a href={href} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); navigate(href); } }}>{nome}</a>
  );
  const ir = (rota: string) => { navigate(`/${locale}/${rota}`); return pt ? 'Abrindo...' : 'Opening...'; };

  const responder = (entrada: string): ReactNode => {
    const cmd = semAcento(entrada.trim());
    if (/^(ajuda|help|\?)$/.test(cmd))
      return pt
        ? 'projetos · sobre · contato · quemsou · gravidade · onda · constelacao · sudo contratar winiston · limpar · sair'
        : 'projects · about · contact · whoami · gravity · wave · constellation · sudo hire winiston · clear · exit';
    if (/^(projetos|projects|ls|dir)$/.test(cmd))
      return <span className="seg-term__lista">{projetos.map((p) => <span key={p.slug}>{link(`/${locale}/projetos/${p.slug}`, p.nome)}</span>)}</span>;
    if (/^(sobre|about)$/.test(cmd)) return ir('sobre-mim');
    if (/^(contato|contact)$/.test(cmd)) return ir('contato');
    if (/^(quemsou|whoami)$/.test(cmd))
      return pt ? 'Alguém curioso o bastante para abrir um terminal num portfólio. Gostei de você.' : 'Someone curious enough to open a terminal in a portfolio. I like you.';
    if (/^(gravidade|gravity)$/.test(cmd)) { setTimeout(() => abrirSegredo('gravidade'), 350); return pt ? 'Segura a mesa...' : 'Hold on to the desk...'; }
    if (/^(onda|wave)$/.test(cmd)) { abrirSegredo('onda'); return pt ? 'Tremeu tudo.' : 'Everything shook.'; }
    if (/^(constelacao|constellation)$/.test(cmd)) { setTimeout(() => abrirSegredo('constelacao'), 250); return pt ? 'Olha pra cima.' : 'Look up.'; }
    if (/^sudo (contratar|hire)( winiston)?$/.test(cmd)) {
      abrirSegredo('onda');
      return <>{pt ? 'Permissão concedida. Melhor comando do dia: ' : 'Permission granted. Best command of the day: '}<a href={zap} target="_blank" rel="noopener noreferrer">{pt ? 'me chama no WhatsApp' : 'message me on WhatsApp'}</a></>;
    }
    if (cmd.startsWith('sudo')) return pt ? 'Boa tentativa. Só aceito "sudo contratar winiston".' : 'Nice try. I only accept "sudo hire winiston".';
    if (/^rm /.test(cmd)) { setTimeout(() => abrirSegredo('azul'), 500); return pt ? 'Você não fez isso.' : 'You did not just do that.'; }
    return pt ? `"${entrada}" não existe aqui. Tente "ajuda".` : `"${entrada}" is not a thing here. Try "help".`;
  };

  const enviar = () => {
    const entrada = texto.trim();
    setTexto('');
    if (!entrada) return;
    historico.current.push(entrada);
    volta.current = historico.current.length;
    const cmd = semAcento(entrada);
    if (/^(limpar|clear|cls)$/.test(cmd)) return setLinhas([]);
    if (/^(sair|exit)$/.test(cmd)) return onFechar();
    const saida = responder(entrada);
    setLinhas((l) => [...l, <span key="e" className="seg-term__eco">{prompt} {entrada}</span>, saida]);
  };

  return (
    <div className="seg-term" ref={fim} data-lenis-prevent onClick={(e) => { if (e.target === e.currentTarget) campo.current?.focus(); }}>
      <div role="log">{linhas.map((l, i) => <div key={i}>{l}</div>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <label htmlFor="seg-term">{prompt}</label>
        <input
          id="seg-term"
          ref={campo}
          value={texto}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            const h = historico.current;
            volta.current = Math.max(0, Math.min(h.length, volta.current + (e.key === 'ArrowUp' ? -1 : 1)));
            setTexto(h[volta.current] ?? '');
          }}
        />
      </form>
    </div>
  );
}

export default function Janelas({ qual, locale, projetos, onFechar }: {
  qual: 'lixeira' | 'terminal'; locale: Locale; projetos: Projeto[]; onFechar: () => void;
}) {
  const pt = locale === 'pt';
  const windows = useSistema() === 'windows';
  const titulo = qual === 'terminal' ? 'Terminal' : pt ? (windows ? 'Lixeira' : 'Lixo') : windows ? 'Recycle Bin' : 'Trash';
  return (
    <Moldura titulo={titulo} tipo={qual} onFechar={onFechar} fechar={pt ? 'Fechar' : 'Close'}>
      {qual === 'lixeira' ? <Lixeira locale={locale} /> : <Terminal locale={locale} projetos={projetos} onFechar={onFechar} />}
    </Moldura>
  );
}
