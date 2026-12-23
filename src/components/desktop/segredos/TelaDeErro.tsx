'use client';

/* O que acontece ao abrir "nao-abra.exe". No Windows, a tela azul; no Mac, o
 * aviso cinza de reinício. A saída fica sempre escrita: ninguém pode achar
 * que o site quebrou de verdade. */

import { useEffect, useRef, useState } from 'react';
import { SOCIALS } from '@/data/socials';
import type { Locale } from '@/i18n/config';
import { useSistema } from '@/lib/sistema';
import { Energia } from '../icones-windows';
import { QR_LADO, QR_WHATSAPP } from './qr';
import './segredos.css';

const zap = SOCIALS.find((s) => s.id === 'whatsapp')!.href;

export default function TelaDeErro({ locale, onFechar }: { locale: Locale; onFechar: () => void }) {
  const pt = locale === 'pt';
  const windows = useSistema() === 'windows';
  const [n, setN] = useState(0);
  const voltar = useRef<HTMLButtonElement>(null);

  useEffect(() => { voltar.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (n >= 100) return;
    /* Anda aos trancos, como a de verdade, e empaca no 99. */
    const id = setTimeout(() => setN((v) => Math.min(v >= 99 ? 100 : 99, v + 3 + Math.floor(Math.random() * 14))), n >= 99 ? 2200 : 260 + Math.random() * 420);
    return () => clearTimeout(id);
  }, [n]);

  return (
    <div className={`seg-erro seg-erro--${windows ? 'win' : 'mac'}`} role="dialog" aria-modal="true" aria-label={pt ? 'Tela de erro de brincadeira' : 'Prank error screen'}>
      <div className="seg-erro__miolo">
        {windows ? <p className="seg-erro__cara" aria-hidden="true">:(</p> : <span className="seg-erro__energia" aria-hidden="true"><Energia /></span>}
        <h2>
          {pt
            ? 'Seu computador encontrou um desenvolvedor bom demais e precisa contratar.'
            : 'Your computer ran into a developer that is too good and needs to hire him.'}
        </h2>
        <p className="seg-erro__conta" aria-hidden="true">
          {n < 100
            ? pt ? `Estamos procurando defeitos. ${n}% concluído` : `Looking for flaws. ${n}% complete`
            : pt ? 'Nenhum defeito encontrado.' : 'No flaws found.'}
        </p>
        <div className="seg-erro__qr">
          <a href={zap} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <svg viewBox={`-2 -2 ${QR_LADO + 4} ${QR_LADO + 4}`} width="116" height="116" shapeRendering="crispEdges" aria-hidden="true">
              <rect x="-2" y="-2" width={QR_LADO + 4} height={QR_LADO + 4} fill="#fff" />
              <path d={QR_WHATSAPP} stroke="#0b1020" fill="none" />
            </svg>
          </a>
          <p>
            {pt ? 'Para resolver, aponte a câmera e fale comigo no WhatsApp.' : 'To fix it, point your camera here and message me on WhatsApp.'}
            <br />
            {pt ? 'Código do erro: DEV_BOM_DEMAIS' : 'Stop code: DEV_TOO_GOOD'}
          </p>
        </div>
        <button ref={voltar} type="button" onClick={onFechar}>
          {pt ? 'Era brincadeira. Voltar para o site' : 'Just kidding. Back to the site'}
        </button>
      </div>
    </div>
  );
}
