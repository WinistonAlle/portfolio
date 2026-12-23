/* Desenhos da mesa do Windows: barra de tarefas, pasta amarela e lixeira.
   SVG inline pelo mesmo motivo dos do Mac (icones.tsx). */

import { useId } from 'react';

const useIdSvg = () => useId().replace(/[^a-zA-Z0-9_-]/g, '');

export function LogoWindows({ size = 24 }: { size?: number }) {
  const u = useIdSvg();
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <linearGradient id={`${u}w`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8fe0ff" />
        <stop offset="1" stopColor="#1583e6" />
      </linearGradient>
      <path fill={`url(#${u}w)`} d="M2 3h9.4v8.4H2zM12.6 3H22v8.4h-9.4zM2 12.6h9.4V21H2zM12.6 12.6H22V21h-9.4z" />
    </svg>
  );
}

/* Versão de uma cor, para o botão "ver no Windows" da barra de menu do Mac. */
export function LogoWindowsLinha() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
      <path fill="currentColor" d="M2 2h9.4v9.4H2zM12.6 2H22v9.4h-9.4zM2 12.6h9.4V22H2zM12.6 12.6H22V22h-9.4z" />
    </svg>
  );
}

/* Pasta do Windows 11: aba atrás, frente mais clara e o filete de luz. */
export function PastaWin({ size = 56 }: { size?: number }) {
  const u = useIdSvg();
  return (
    <svg viewBox="0 0 64 52" width={size} height={size * (52 / 64)} aria-hidden="true">
      <defs>
        <linearGradient id={`${u}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0ac2b" />
          <stop offset="1" stopColor="#d98f14" />
        </linearGradient>
        <linearGradient id={`${u}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe391" />
          <stop offset="1" stopColor="#fbbe3c" />
        </linearGradient>
      </defs>
      <path d="M3 6.5A4.5 4.5 0 0 1 7.5 2h14c1.2 0 2.3.5 3.2 1.3l3.8 3.8c.8.8 2 1.3 3.2 1.3h24.8A4.5 4.5 0 0 1 61 12.9V44a4.5 4.5 0 0 1-4.5 4.5h-49A4.5 4.5 0 0 1 3 44Z" fill={`url(#${u}t)`} />
      <path d="M3 19.5A4.5 4.5 0 0 1 7.5 15h17.2c1.2 0 2.3-.4 3.2-1.2l1.6-1.5c.9-.8 2-1.3 3.2-1.3h23.8A4.5 4.5 0 0 1 61 15.5V45.5A4.5 4.5 0 0 1 56.5 50h-49A4.5 4.5 0 0 1 3 45.5Z" fill={`url(#${u}f)`} />
      <path d="M4 20a4 4 0 0 1 4-4h17c1.4 0 2.7-.5 3.7-1.4l1.6-1.5c.7-.7 1.6-1 2.6-1H56a4 4 0 0 1 4 4" fill="none" stroke="#fff" strokeOpacity=".65" />
    </svg>
  );
}

/* Explorador de Arquivos: a pasta com o suporte azul embaixo. */
export function AppExplorador() {
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <path d="M4 12a4 4 0 0 1 4-4h9.5a4 4 0 0 1 2.8 1.2L23 12h17a4 4 0 0 1 4 4v4H4Z" fill="#e39a17" />
      <rect x="4" y="15" width="40" height="26" rx="4" fill="#ffd25e" />
      <path d="M4 32h11a3 3 0 0 1 2.6 1.5l.8 1.5h11.2l.8-1.5A3 3 0 0 1 33 32h11v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="#1f8ff0" />
      <path d="M4 19a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4" fill="none" stroke="#fff" strokeOpacity=".6" />
    </svg>
  );
}

export function AppEmail() {
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <path d="M4 20 24 6l20 14v18a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="#0f59b8" />
      <path d="M10 12h28v18L24 38 10 30Z" fill="#f4f8ff" />
      <path d="M15 18h18M15 23h12" stroke="#8db7ea" strokeWidth="2" strokeLinecap="round" />
      <path d="M4 21l20 12 20-12v17a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="#3fa4ff" />
      <path d="M4 38 24 27l20 11a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="#1c7ce6" />
    </svg>
  );
}

export function Lixeira({ size = 52 }: { size?: number }) {
  const u = useIdSvg();
  return (
    <svg viewBox="0 0 52 58" width={size * (52 / 58)} height={size} aria-hidden="true">
      <linearGradient id={`${u}l`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#dbe9f8" stopOpacity=".9" />
        <stop offset=".5" stopColor="#fff" stopOpacity=".75" />
        <stop offset="1" stopColor="#a9c4e2" stopOpacity=".9" />
      </linearGradient>
      <path d="M6 9h40l-4.5 44a4 4 0 0 1-4 3.6h-23a4 4 0 0 1-4-3.6Z" fill={`url(#${u}l)`} />
      <path d="M4 7h44v5H4z" fill="#eef5fd" />
      <g fill="none" stroke="#1d7fe0" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="m21 32 5-8 5 8M34 36l3 6h-9M24 42h-9l3-6" />
      </g>
    </svg>
  );
}

/* ---------- Bandeja ---------- */

const linha = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const WifiWin = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path {...linha} d="M1.5 6.3a9.2 9.2 0 0 1 13 0M3.8 8.7a6 6 0 0 1 8.4 0M6 11a2.9 2.9 0 0 1 4 0" />
    <circle cx="8" cy="13" r="1" fill="currentColor" />
  </svg>
);

export const SomWin = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path {...linha} d="M2 6.2h2.3L7.8 3v10L4.3 9.8H2ZM10.3 6a3 3 0 0 1 0 4M12.3 4.2a5.6 5.6 0 0 1 0 7.6" />
  </svg>
);

export const BateriaWin = () => (
  <svg viewBox="0 0 18 16" width="18" height="16" aria-hidden="true">
    <rect {...linha} x="1.2" y="4.5" width="13" height="7" rx="1.8" />
    <rect x="3" y="6.3" width="8" height="3.4" rx=".6" fill="currentColor" />
    <path {...linha} d="M16.3 7v2" />
  </svg>
);

export const LupaWin = () => (
  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
    <circle {...linha} cx="7" cy="7" r="4.6" />
    <path {...linha} d="m10.5 10.5 3.7 3.7" />
  </svg>
);

export const Energia = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path {...linha} d="M8 1.8v6M11.6 4a5.7 5.7 0 1 1-7.2 0" />
  </svg>
);

/* Minimizar, maximizar e fechar, no traço fino do Windows 11. */
export const BotoesDaJanela = () => (
  <span className="janela-win__botoes">
    <svg viewBox="0 0 10 10"><path d="M0 5.5h10" /></svg>
    <svg viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" rx="1.5" /></svg>
    <svg viewBox="0 0 10 10"><path d="m.5.5 9 9m0-9-9 9" /></svg>
  </span>
);
