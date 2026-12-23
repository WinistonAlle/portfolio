/* O monitor da abertura no Windows: modelo, pose e câmera.
 *
 * A tela tem a proporção da janela de quem olha, então um ultrawide vê um
 * ultrawide e um notebook 16:9 vê um 16:9. Começa de costas, com o monograma,
 * o relevo de ventilação e a luz azul na parede de trás, e gira até a tela
 * ficar de frente. Mesma gramática do celular (phone-scene.ts).
 *
 * Unidades: metros, y para cima, tela virada para +z, centro da tela na
 * origem. */

import * as THREE from 'three';
import { desenharWA, type Pose } from '@/components/macbook/laptop-scene';
import type { Aparelho, CenaDeAparelho } from '@/components/iphone/aparelho';

const DEG = Math.PI / 180;
const TELA_H = 0.3;
const BORDA = 0.0052;
const QUEIXO = 0.0105;
const FUNDO = 0.011;   // espessura da chapa da tela

function ret(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function laje(w: number, h: number, d: number, r: number, bisel: number) {
  const g = new THREE.ExtrudeGeometry(ret(w - bisel * 2, h - bisel * 2, r), {
    depth: d - bisel * 2, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel,
    bevelSegments: 3, curveSegments: 12,
  });
  g.center();
  g.computeVertexNormals();
  return g;
}

function montar(aspecto: number): Aparelho {
  const root = new THREE.Group();
  const w = TELA_H / aspecto;
  const corpoW = w + BORDA * 2;
  const corpoH = TELA_H + BORDA + QUEIXO;
  const corpoY = (BORDA - QUEIXO) / 2;

  const grafite = new THREE.MeshStandardMaterial({ color: 0x8b94a5, metalness: 0.5, roughness: 0.42, envMapIntensity: 1.5 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xb2b7bf, metalness: 0.8, roughness: 0.28, envMapIntensity: 1.25 });
  const preto = new THREE.MeshStandardMaterial({ color: 0x07080b, metalness: 0.1, roughness: 0.42, envMapIntensity: 0.6 });
  const luz = new THREE.MeshStandardMaterial({ color: 0x10244d, emissive: 0x5b9cff, emissiveIntensity: 0.85, roughness: 0.5 });
  const vidro = new THREE.MeshStandardMaterial({
    color: 0x05070e, metalness: 0, roughness: 0.4, envMapIntensity: 0.35,
    emissive: new THREE.Color(0x0d1b3a), emissiveIntensity: 0,
  });

  const por = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const malha = new THREE.Mesh(g, m);
    malha.position.set(x, y, z);
    root.add(malha);
    return malha;
  };

  por(laje(corpoW, corpoH, FUNDO, 0.005, 0.0012), grafite, 0, corpoY, -FUNDO / 2);
  por(new THREE.ShapeGeometry(ret(corpoW - 0.0024, corpoH - 0.0024, 0.0045), 10), preto, 0, corpoY, 0.0002);
  const screen = por(new THREE.PlaneGeometry(w, TELA_H), vidro, 0, 0, 0.0006) as Aparelho['screen'];

  /* Costas: o volume da eletrônica, com as ripas de ventilação em cima, um fio
     de luz em volta e o monograma no meio. */
  const caixaW = Math.min(corpoW * 0.62, 0.42), caixaH = corpoH * 0.56, z0 = -FUNDO;
  por(laje(caixaW + 0.005, caixaH + 0.005, 0.004, 0.02, 0.0008), luz, 0, corpoY, z0 - 0.0012);
  por(laje(caixaW, caixaH, 0.024, 0.018, 0.004), grafite, 0, corpoY, z0 - 0.0112);
  const tras = z0 - 0.0233;
  const ripa = new THREE.BoxGeometry(0.0032, 0.019, 0.0012);
  const n = Math.floor((caixaW * 0.8) / 0.0085);
  const ripas = new THREE.InstancedMesh(ripa, preto, n);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    m4.makeTranslation((i - (n - 1) / 2) * 0.0085, corpoY + caixaH / 2 - 0.021, tras);
    ripas.setMatrixAt(i, m4);
  }
  root.add(ripas);

  const cv = document.createElement('canvas');
  cv.width = cv.height = 512;
  desenharWA(cv.getContext('2d')!, 256, 256, 440);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const wa = por(
    new THREE.PlaneGeometry(0.082, 0.082),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, metalness: 0.4, roughness: 0.3, envMapIntensity: 1.3 }),
    0, corpoY + 0.012, tras - 0.0012,
  );
  wa.rotation.y = Math.PI;
  wa.renderOrder = 1;

  /* Pé: haste de metal por trás, atravessando até a base, e a base chata. Os
     adesivos ficam por conta do MacBook. */
  const chao = -TELA_H / 2 - QUEIXO - 0.052;
  const topo = corpoY - 0.035;
  por(laje(0.052, topo - chao, 0.012, 0.004, 0.0015), metal, 0, (topo + chao) / 2, tras - 0.0072);
  por(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 40), metal, 0, topo - 0.014, tras - 0.006).rotation.x = Math.PI / 2;
  const base = por(laje(Math.min(0.24, corpoW * 0.5), 0.17, 0.006, 0.022, 0.0016), metal, 0, chao, tras + 0.03);
  base.rotation.x = -Math.PI / 2;

  /* LED de ligado no queixo. */
  por(new THREE.CircleGeometry(0.0012, 16), luz, corpoW / 2 - 0.016, -TELA_H / 2 - QUEIXO / 2, 0.0007);

  return { root, screen, screenW: w, screenH: TELA_H };
}

/* ------------------------------------------------------------- coreografia */
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const trecho = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const chega = (t: number) => 1 - Math.pow(1 - t, 3);

const FOV_INICIO = 32;
const FOV_FIM = 18;
const brilhoTela = (p: number) => chega(trecho(p, 0.34, 0.74));

export const cenaMonitor: CenaDeAparelho = {
  montar,
  posar(m, p) {
    const giro = 1 - suave(trecho(p, 0, 0.76));
    /* Só gira no próprio eixo e quase não inclina: monitor tem pé, e um
       monitor voando torto lê como erro. */
    m.root.rotation.y = -(180 + 28) * DEG * giro;
    m.root.rotation.x = 3 * DEG * giro;
    m.screen.material.emissiveIntensity = 1.15 * brilhoTela(p);
  },
  solveFinalPose(m, alvoH, vh): Pose {
    /* A tela está na origem, de frente: a distância é a que faz a altura dela
       ocupar exatamente `alvoH` dos `vh` pixels da janela. */
    const d = (m.screenH * (vh / alvoH)) / 2 / Math.tan((FOV_FIM * DEG) / 2) + m.screen.position.z;
    return {
      position: new THREE.Vector3(0, 0, d),
      target: new THREE.Vector3(0, 0, 0),
      up: new THREE.Vector3(0, 1, 0),
    };
  },
  heroPose(final) {
    const d = final.position.length();
    return {
      position: new THREE.Vector3(d * 0.12, d * 0.17, d * 0.7),
      target: new THREE.Vector3(0, -0.022, 0),
      up: new THREE.Vector3(0, 1, 0),
    };
  },
  lerpFov(t) {
    const a = Math.tan((FOV_INICIO * DEG) / 2), b = Math.tan((FOV_FIM * DEG) / 2);
    return (2 * Math.atan(a + (b - a) * t)) / DEG;
  },
  cameraT: (p) => suave(trecho(p, 0.05, 0.82)),
  brilhoTela,
  BOOT: [0.82, 0.98],
  exposicao: 1.4,
  tetoDeDefinicao: 1.75,
};
