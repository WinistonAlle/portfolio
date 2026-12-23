/* O fio entre a mesa e os segredos: quem dispara (lixeira, busca, lupa) só
 * conhece este nome, nunca o código que anima. */

export type Segredo = 'lixeira' | 'terminal' | 'azul' | 'constelacao' | 'gravidade' | 'petalas';
export const EVENTO_SEGREDO = 'mesa:segredo';

export const abrirSegredo = (nome: Segredo) =>
  window.dispatchEvent(new CustomEvent<Segredo>(EVENTO_SEGREDO, { detail: nome }));
