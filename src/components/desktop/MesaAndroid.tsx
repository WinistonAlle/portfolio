'use client';

/* Tela inicial do Android, irmã da do iPhone (Mesa.tsx): "num relance" com a
 * data, widgets de cantos generosos em tom da cor do papel, ícones redondos e
 * a barra comprida embaixo do dock, que no Android é a busca e aqui desce a
 * página. O tamanho é o da própria tela, como no iPhone. */

import type { ReactNode } from 'react';
import TituloAcento from '@/components/text/TituloAcento';
import type { Locale } from '@/i18n/config';
import { useAgora } from './relogio';
import type { TextoMesa } from './Mesa';
import './mesa-android.css';

export default function MesaAndroid({
  locale, title, t, fotoWidget, producao, apps, dock, descer,
}: {
  locale: Locale;
  title: string;
  t: TextoMesa;
  fotoWidget: ReactNode;
  producao: ReactNode;
  apps: ReactNode;
  dock: ReactNode;
  descer: () => void;
}) {
  const agora = useAgora();
  const data = agora?.toLocaleDateString(locale === 'pt' ? 'pt-BR' : 'en-US', {
    weekday: 'long', day: 'numeric', month: 'long',
  });
  return (
    <div className="mesa-android">
      <div className="mesa__papel mesa__papel--android" aria-hidden="true" />
      <p className="and-relance">{data ?? '\u00a0'}</p>
      <h1 className="and-titulo">
        <TituloAcento texto={title} />
      </h1>
      <div className="and-widgets">
        {fotoWidget}
        {producao}
      </div>
      <div className="and-grade">{apps}</div>
      <div className="and-pe">
        <nav className="and-dock" aria-label="Dock">{dock}</nav>
        <button type="button" className="and-barra" onClick={descer}>
          {t.rolar}
          <svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true">
            <path d="M2 4.5 6 8.5l4-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span className="and-gesto" aria-hidden="true" />
      </div>
    </div>
  );
}
