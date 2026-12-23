import { useSyncExternalStore } from 'react';

/* Quanto efeito esta máquina aguenta.
 *
 *  alto  - o site como foi desenhado.
 *  medio - a mesma cara, com menos pixels: 3D em resolução menor, anéis sem
 *          desfoque, partículas a 30 quadros, vidro opaco no header.
 *  leve  - sem 3D na abertura, partículas paradas e rolagem nativa.
 *
 * O nível nasce de um palpite (placa de vídeo, núcleos, memória) e depois é
 * corrigido pela fluidez REAL, medida em `vigiarFluidez`: nome de placa erra
 * para os dois lados, quadro perdido não. Só desce, nunca sobe na mesma
 * visita, senão a página ficaria indo e voltando de aparência.
 *
 * Mora no <html data-nivel> para o CSS ler sem JS no meio, e em sessionStorage
 * para o reload já começar certo. `?nivel=leve` força, para testar.
 *
 * Medido em 23/12/2026 (scripts/desempenho.mjs): o que mais pesava eram as
 * partículas, e não a cena 3D. */

export type Nivel = 'alto' | 'medio' | 'leve';
const ORDEM: Nivel[] = ['alto', 'medio', 'leve'];
const inscritos = new Set<() => void>();
let forcado = false;

const ehNivel = (v: unknown): v is Nivel => ORDEM.includes(v as Nivel);

export function nivelAtual(): Nivel {
  if (typeof document === 'undefined') return 'alto';
  const v = document.documentElement.dataset.nivel;
  return ehNivel(v) ? v : 'alto';
}

/** Desce para `novo` se ele for mais leve que o atual. */
export function descerPara(novo: Nivel) {
  if (forcado || ORDEM.indexOf(novo) <= ORDEM.indexOf(nivelAtual())) return;
  document.documentElement.dataset.nivel = novo;
  try {
    sessionStorage.setItem('nivel', novo);
  } catch {
    /* sem armazenamento, vale só para esta página */
  }
  for (const avisar of inscritos) avisar();
}

export function assinarNivel(avisar: () => void) {
  inscritos.add(avisar);
  return () => {
    inscritos.delete(avisar);
  };
}

export const useNivel = (): Nivel =>
  useSyncExternalStore(assinarNivel, nivelAtual, () => 'alto');

/* Placas integradas e de entrada: rodam a abertura, mas não em resolução
   cheia num monitor grande. */
const PLACA_FRACA =
  /Intel.*(HD|UHD) Graphics|Intel.*GMA|Mali-(4|T|G3|G5)|Adreno.*\b[1-5]\d\d\b|PowerVR|Radeon.*(R[2-5]\b|Vega 3)|GeForce (GT|MX|[2-9]\d\dM?)\b/i;

export function sugerirNivel(placa: string) {
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (PLACA_FRACA.test(placa) || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4) {
    descerPara('medio');
  }
}

/* Vigia a fluidez em janelas de 1s, pela MEDIANA do tempo entre quadros: um
 * engasgo solto (imagem decodificando, rota carregando) não muda a mediana, e
 * máquina que não dá conta muda. São precisas duas janelas ruins seguidas.
 *
 * De médio para leve o limite é 45ms, e não 24: com economia de bateria o
 * Chrome trava em 30 quadros (33ms), e isso não é máquina fraca. */
export function vigiarFluidez() {
  forcado = new URLSearchParams(location.search).has('nivel');
  if (forcado) return () => {};
  let raf = 0;
  let timer = 0;
  let ruins = 0;
  let boas = 0;

  const janela = () => {
    if (document.hidden || nivelAtual() === 'leve') {
      if (nivelAtual() !== 'leve') timer = window.setTimeout(janela, 2000);
      return;
    }
    const tempos: number[] = [];
    let inicio = 0;
    let anterior = 0;
    const quadro = (t: number) => {
      if (!inicio) inicio = t;
      else tempos.push(t - anterior);
      anterior = t;
      if (t - inicio < 1000 || tempos.length < 2) {
        raf = requestAnimationFrame(quadro);
        return;
      }
      if (document.hidden) {
        timer = window.setTimeout(janela, 2000);
        return;
      }
      tempos.sort((a, b) => a - b);
      const mediana = tempos[tempos.length >> 1];
      const medio = nivelAtual() === 'medio';
      if (mediana > (medio ? 45 : 24)) {
        ruins++;
        boas = 0;
        if (ruins >= 2 || mediana > 120) {
          ruins = 0;
          descerPara(medio || mediana > 70 ? 'leve' : 'medio');
        }
      } else {
        ruins = 0;
        boas++;
      }
      /* Depois de dez janelas boas basta espiar de vez em quando. */
      timer = window.setTimeout(janela, boas > 10 ? 4000 : 150);
    };
    raf = requestAnimationFrame(quadro);
  };

  /* Os primeiros instantes são hidratação e download, não fluidez. */
  timer = window.setTimeout(janela, 1200);
  return () => {
    window.clearTimeout(timer);
    cancelAnimationFrame(raf);
  };
}
