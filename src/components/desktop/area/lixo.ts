/* O que a pessoa jogou na lixeira. Mora fora do React porque a mesa joga e a
 * janela da lixeira devolve. Só na memória: recarregou, a mesa volta. */

import { useSyncExternalStore } from 'react';

export type NoLixo = { id: string; nome: string };

let itens: NoLixo[] = [];
const VAZIO: NoLixo[] = [];
const ouvintes = new Set<() => void>();
const mudar = (novo: NoLixo[]) => { itens = novo; ouvintes.forEach((f) => f()); };

export const jogarNoLixo = (novos: NoLixo[]) =>
  mudar([...itens.filter((i) => !novos.some((n) => n.id === i.id)), ...novos]);
export const restaurar = (id: string) => mudar(itens.filter((i) => i.id !== id));
export const restaurarTudo = () => mudar([]);
export const desfazerLixo = () => mudar(itens.slice(0, -1));

export const useLixo = () =>
  useSyncExternalStore(
    (f) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; },
    () => itens,
    () => VAZIO,
  );
