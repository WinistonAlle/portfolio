'use client';

/* A mesa do Windows 11, irmã da do Mac (Mesa.tsx). Os destinos, a janela que
 * vira página e os textos vêm prontos de lá; aqui só mora o que é do Windows:
 * barra de tarefas, menu Iniciar com busca de verdade nos projetos, bandeja e
 * a notificação no canto de baixo.
 *
 * Movimento: arquétipo Corporate do motion-design, uma curva só
 * (0.2, 0, 0, 1), 200 a 260ms na entrada e menos na saída. */

import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import TituloAcento from '@/components/text/TituloAcento';
import TransitionLink from '@/components/transition/TransitionLink';
import type { Locale } from '@/i18n/config';
import { useAgora } from './relogio';
import { abrirSegredo } from './segredos/abrir';
import { Maca } from './icones';
import {
  AppEmail, AppExplorador, BateriaWin, Energia, Lixeira, LogoWindows, LupaWin, SomWin, WifiWin,
} from './icones-windows';
import type { TextoMesa } from './Mesa';
import './mesa-windows.css';

export type Atalho = {
  id: string;
  nome: string;
  href: string;
  titulo?: string;
  externo?: boolean;
  info?: string;
  icone: ReactNode;
};

type Abrir = (
  e: MouseEvent<HTMLElement>,
  alvo: { href?: string; titulo: string; externo?: boolean; modo: 'janela' | 'app'; icone?: ReactNode },
) => void;

const externo = (a: { externo?: boolean }) =>
  a.externo ? { target: '_blank', rel: 'noopener noreferrer' } : {};

const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- Menu Iniciar ---------- */

function Iniciar({
  fixados, recentes, projetos, foto, t, abrir, onFechar,
}: {
  fixados: Atalho[];
  recentes: Atalho[];
  projetos: Atalho[];
  foto: string;
  t: TextoMesa;
  abrir: Abrir;
  onFechar: () => void;
}) {
  const [busca, setBusca] = useState('');
  const primeiro = useRef<HTMLAnchorElement>(null);

  const achados = useMemo(() => {
    const q = semAcento(busca.trim());
    if (!q) return null;
    return [...fixados, ...projetos].filter((a) => semAcento(a.nome).includes(q)).slice(0, 7);
  }, [busca, fixados, projetos]);

  /* Quem digita "cmd" sabe o que está procurando. */
  const querTerminal = /^(cmd|term|power|bash)/.test(semAcento(busca.trim()));
  const abrirTerminal = () => { onFechar(); abrirSegredo('terminal'); };

  const clicar = (a: Atalho) => (e: MouseEvent<HTMLElement>) => {
    abrir(e, { ...a, titulo: a.titulo ?? a.nome, modo: 'janela' });
    onFechar();
  };

  return (
    <div className="iniciar" id="menu-iniciar" role="dialog" aria-label={t.iniciar}>
      <form
        className="iniciar__busca"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (querTerminal) abrirTerminal();
          else primeiro.current?.click();
        }}
      >
        <LupaWin />
        <input
          autoFocus
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder={t.pesquisar}
          aria-label={t.pesquisar}
        />
      </form>

      {achados ? (
        <ul className="iniciar__achados" aria-live="polite">
          {querTerminal && (
            <li>
              <button type="button" className="iniciar__linha" onClick={abrirTerminal}>
                <span className="iniciar__mini iniciar__cmd" aria-hidden="true">&gt;_</span>
                Terminal
              </button>
            </li>
          )}
          {achados.map((a, i) => (
            <li key={a.id}>
              <a ref={i === 0 ? primeiro : undefined} href={a.href} {...externo(a)} className="iniciar__linha" onClick={clicar(a)}>
                <span className="iniciar__mini" data-icone>{a.icone}</span>
                {a.nome}
              </a>
            </li>
          ))}
          {!achados.length && !querTerminal && <li className="iniciar__vazio">{t.semResultado}</li>}
        </ul>
      ) : (
        <>
          <h2 className="iniciar__secao">{t.fixados}</h2>
          <ul className="iniciar__fixados">
            {fixados.map((a) => (
              <li key={a.id}>
                <a href={a.href} {...externo(a)} onClick={clicar(a)}>
                  <span className="iniciar__icone" data-icone>{a.icone}</span>
                  <span>{a.nome}</span>
                </a>
              </li>
            ))}
          </ul>
          <h2 className="iniciar__secao">{t.recentes}</h2>
          <ul className="iniciar__recentes">
            {recentes.map((a) => (
              <li key={a.id}>
                <a href={a.href} {...externo(a)} className="iniciar__linha" onClick={clicar(a)}>
                  <span className="iniciar__mini" data-icone>{a.icone}</span>
                  {a.nome}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="iniciar__pe">
        <span className="iniciar__usuario">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt="" width={32} height={32} />
          Winiston Alle
        </span>
        {/* Reiniciar passa a abertura de novo, desde o loading. */}
        <button
          type="button"
          className="iniciar__energia"
          aria-label={t.reiniciar}
          title={t.reiniciar}
          onClick={() => {
            window.scrollTo(0, 0);
            window.location.reload();
          }}
        >
          <Energia />
        </button>
      </div>
    </div>
  );
}

/* ---------- Relógio da bandeja ---------- */

function RelogioWin({ locale }: { locale: Locale }) {
  const agora = useAgora();
  if (!agora) return <span className="tarefas__hora" />;
  const tag = locale === 'pt' ? 'pt-BR' : 'en-US';
  return (
    <span className="tarefas__hora">
      <span>{agora.toLocaleTimeString(tag, { hour: 'numeric', minute: '2-digit' })}</span>
      <span>{agora.toLocaleDateString(tag)}</span>
    </span>
  );
}

/* ---------- A mesa ---------- */

export default function MesaWindows({
  locale, title, t, foto, fotoWidget, producao, arquivos, marcas, projetos, rotas, nav, idioma, notif, pronta,
  abrir, descer, fecharNotif, onNotifFim, trocarSistema,
}: {
  locale: Locale;
  title: string;
  t: TextoMesa;
  foto: string;
  fotoWidget: ReactNode;
  producao: ReactNode;
  arquivos: Atalho[];
  marcas: Atalho[];
  projetos: Atalho[];
  rotas: { projetos: string; sobre: string; contato: string };
  nav: { about: string; projects: string; contact: string };
  idioma: { href: string; lang: Locale; rotulo: string };
  notif: 'fora' | 'dentro' | 'saindo';
  pronta: boolean;
  abrir: Abrir;
  descer: () => void;
  fecharNotif: () => void;
  onNotifFim: () => void;
  trocarSistema: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const botao = useRef<HTMLButtonElement>(null);

  /* Clicar fora ou apertar Esc fecha o Iniciar, como no Windows. */
  useEffect(() => {
    if (!menu) return;
    const fora = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('.iniciar, [data-abre-iniciar]')) setMenu(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenu(false);
      botao.current?.focus();
    };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', tecla);
    };
  }, [menu]);

  const apps: Atalho[] = [
    { id: 'projetos', nome: nav.projects, href: rotas.projetos, icone: <AppExplorador /> },
    { id: 'sobre', nome: nav.about, href: rotas.sobre, icone: <img src={foto} alt="" className="app-foto-win" /> },
    { id: 'contato', nome: nav.contact, href: rotas.contato, icone: <AppEmail /> },
    ...marcas,
  ];
  const curriculo = arquivos.find((a) => a.id === 'curriculo');

  return (
    <div className={`mesa-win${pronta ? ' mesa-win--pronta' : ''}`}>
      <div className="mesa__papel mesa__papel--win" aria-hidden="true" />

      <ul className="win-arquivos">
        {arquivos.map((a, i) => (
          <li key={a.id} style={{ '--i': i } as React.CSSProperties}>
            <a
              href={a.href}
              data-id={a.id}
              {...externo(a)}
              className={`win-arquivo${sel === a.id ? ' win-arquivo--sel' : ''}`}
              onClick={(e) => {
                setSel(a.id);
                abrir(e, { ...a, titulo: a.titulo ?? a.nome, modo: 'janela' });
              }}
            >
              <span className="win-arquivo__icone" data-icone>
                {a.icone}
              </span>
              <span className="win-arquivo__nome">{a.nome}</span>
            </a>
          </li>
        ))}
        <li style={{ '--i': arquivos.length } as React.CSSProperties}>
          <button type="button" className="win-arquivo" onClick={() => abrirSegredo('lixeira')}>
            <span className="win-arquivo__icone"><Lixeira /></span>
            <span className="win-arquivo__nome">{t.lixeira}</span>
          </button>
        </li>
      </ul>

      <div className="mesa-titulo win-titulo">
        <h1 className="mesa-titulo__texto">
          <TituloAcento texto={title} />
        </h1>
        <button type="button" className="win-rolar" onClick={descer}>
          <span className="hero-rolar" aria-hidden="true" />
          {t.rolar}
        </button>
      </div>

      <div className="win-widgets">
        {fotoWidget}
        {producao}
      </div>

      {notif !== 'fora' && (
        <div
          className={`win-aviso${notif === 'saindo' ? ' win-aviso--saindo' : ''}`}
          role="status"
          onAnimationEnd={() => notif === 'saindo' && onNotifFim()}
        >
          <span className="win-aviso__app">
            <LogoWindows size={14} /> {t.app}
            <button type="button" aria-label="OK" onClick={fecharNotif}>
              <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="m.5.5 9 9m0-9-9 9" /></svg>
            </button>
          </span>
          <strong>{t.notifTitulo}</strong>
          <span>{t.notifTexto}</span>
        </div>
      )}

      {menu && (
        <Iniciar
          fixados={apps}
          recentes={[...(curriculo ? [curriculo] : []), ...projetos.slice(0, 3)]}
          projetos={projetos}
          foto={foto}
          t={t}
          abrir={abrir}
          onFechar={() => setMenu(false)}
        />
      )}

      <nav className="tarefas" aria-label={t.barra}>
        <div className="tarefas__centro">
          <button
            ref={botao}
            type="button"
            data-abre-iniciar
            className={`tarefas__app${menu ? ' tarefas__app--ativo' : ''}`}
            aria-label={t.iniciar}
            aria-expanded={menu}
            aria-controls="menu-iniciar"
            onClick={() => setMenu((m) => !m)}
          >
            <span className="tarefas__icone"><LogoWindows /></span>
          </button>
          <button type="button" data-abre-iniciar className="tarefas__busca" onClick={() => setMenu(true)}>
            <LupaWin /> {t.pesquisar}
          </button>
          {apps.map((a) => (
            <a
              key={a.id}
              href={a.href}
              {...externo(a)}
              className="tarefas__app"
              aria-label={a.nome}
              onClick={(e) => abrir(e, { ...a, titulo: a.nome, modo: 'janela' })}
            >
              <span className="tarefas__icone" data-icone>{a.icone}</span>
              <span className="tarefas__dica" aria-hidden="true">{a.nome}</span>
            </a>
          ))}
        </div>
        <div className="tarefas__bandeja">
          <button type="button" className="tarefas__item" aria-label={t.verApple} onClick={trocarSistema}>
            <Maca />
            <span className="tarefas__dica" aria-hidden="true">{t.verApple}</span>
          </button>
          <TransitionLink href={idioma.href} hrefLang={idioma.lang} aria-label={idioma.rotulo} title={idioma.rotulo} className="tarefas__item tarefas__idioma">
            <span>{locale === 'pt' ? 'POR' : 'ENG'}</span>
            <span>{locale === 'pt' ? 'PTB2' : 'US'}</span>
          </TransitionLink>
          <span className="tarefas__item tarefas__estado" aria-hidden="true">
            <WifiWin /><SomWin /><BateriaWin />
          </span>
          <span className="tarefas__item"><RelogioWin locale={locale} /></span>
        </div>
      </nav>
    </div>
  );
}
