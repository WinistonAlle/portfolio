import { useSyncExternalStore } from 'react';

/* De que lado a mesa da home se veste. São dois lados, e a LARGURA escolhe a
 * forma: 'apple' é macOS no computador e iPhone no celular; 'windows' é
 * Windows no computador e Android no celular. Linux cai em 'windows'.
 *
 * Mora no <html data-so>, posto antes da primeira pintura pelo script do
 * layout, porque as quatro mesas estão no HTML e o CSS mostra uma: decidir
 * depois da hidratação faria um Windows ver um Mac piscar primeiro.
 *
 * Quem troca no botão fica com a escolha durante a visita (sessionStorage).
 * `?so=windows` no endereço força, para testar e para mandar link. */

export type Sistema = 'apple' | 'windows';
const inscritos = new Set<() => void>();

export const sistemaAtual = (): Sistema =>
  document.documentElement.dataset.so === 'windows' ? 'windows' : 'apple';

export function trocarSistema() {
  const novo: Sistema = sistemaAtual() === 'apple' ? 'windows' : 'apple';
  try {
    sessionStorage.setItem('so', novo);
  } catch {
    /* vale até recarregar */
  }
  document.documentElement.dataset.so = novo;
  for (const avisar of inscritos) avisar();
}

const assinar = (avisar: () => void) => {
  inscritos.add(avisar);
  return () => {
    inscritos.delete(avisar);
  };
};

/** `null` no servidor e na hidratação: ali valem as quatro mesas. */
export const useSistema = (): Sistema | null =>
  useSyncExternalStore<Sistema | null>(assinar, sistemaAtual, () => null);
