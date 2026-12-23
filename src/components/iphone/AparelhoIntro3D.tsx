'use client';

/* A abertura cujo aparelho tem a tela na PROPORÇÃO DA JANELA de quem olha: o
 * celular (iPhone ou Android) e o monitor do Windows. Gira enquanto a pessoa
 * rola, termina com a tela exatamente onde a mesa acende, e daí o portal dá o
 * zoom pra dentro dela. O MacBook é outra peça (MacbookIntro3D), porque a
 * tela dele tem proporção própria.
 *
 * Mesmo desenho de lá (ver os comentários): three.js puro, guiado pela
 * rolagem, só redesenha quando algo mudou, e avisa o portal por `onHandoff` o
 * quanto o conteúdo já deve estar aceso. */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { applyCamera, makeEnvironmentAsync } from '@/components/macbook/laptop-scene';
import { assinarNivel, nivelAtual } from '@/lib/nivel';
import type { Aparelho, CenaDeAparelho } from './aparelho';
import {
  colarNaTela, medirCaixa, opacidadeDeFrente, projetarCantos, soltarTela, type Caixa,
} from '@/components/macbook/tela-viva';
import { alturaVh } from '@/components/macbook/altura-estavel';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export type AparelhoIntroProps = {
  /** O MESMO valor passado ao portal: a fração da altura que a tela ocupa. */
  startScale: number;
  introVh: number;
  onHandoff?: (boot: number) => void;
  onReady?: () => void;
};

export default function AparelhoIntro3D({
  cena,
  startScale,
  introVh,
  onHandoff,
  onReady,
}: AparelhoIntroProps & { cena: CenaDeAparelho }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cbRef = useRef({ onHandoff, onReady });
  useEffect(() => {
    cbRef.current = { onHandoff, onReady };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, alpha: true, powerPreference: 'high-performance',
    });
    const definicao = () =>
      Math.min(window.devicePixelRatio, { alto: cena.tetoDeDefinicao, medio: 1, leve: 0.75 }[nivelAtual()]);
    renderer.setPixelRatio(definicao());
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = cena.exposicao;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    renderer.debug.checkShaderErrors = false; // ver MacbookIntro3D
    let env: THREE.Texture | null = null;
    let disposed = false;
    let compilado = false;
    const camera = new THREE.PerspectiveCamera(cena.lerpFov(0), 1, 0.005, 12);

    const key = new THREE.DirectionalLight(0xdce6ff, 3); key.position.set(0.5, 1, 1.2);
    const rim = new THREE.DirectionalLight(0x5b9cff, 3); rim.position.set(-1.2, 0.4, -0.8);
    const hemi = new THREE.HemisphereLight(0x9fb6ff, 0x0a1020, 1.1);
    scene.add(key, rim, hemi);

    let model: Aparelho | null = null;
    /* O modelo anterior só sai depois de o novo ser desenhado: soltos juntos,
       os shaders seriam descartados e recompilados com a página parada. */
    let velho: Aparelho | null = null;
    /* A tela inicial vai colada na tela 3D desde que ela acende
       (tela-viva.ts), como no notebook. */
    const telaHtml = canvas.closest('.portal')?.querySelector<HTMLElement>('.portal__screen') ?? null;
    if (telaHtml) telaHtml.style.willChange = 'transform, opacity';
    let caixa: Caixa | null = null;
    let vw = 0, vh = 0, dirty = true, first = true, lastIntro = -1, lastBoot = -1;
    let final = { position: new THREE.Vector3(), target: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
    let hero = final;

    const descartar = (m: Aparelho) => {
      scene.remove(m.root);
      m.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) {
          (x as THREE.MeshStandardMaterial).map?.dispose();
          x.dispose();
        }
      });
    };

    /* O canvas mede 100svh (CSS), e é dele que sai tudo: a barra de endereço
       do Safari aparece e some durante a rolagem e mudaria innerHeight a cada
       vez, refazendo o modelo no meio do giro. Só largura nova refaz. */
    function resize() {
      const w = canvas!.clientWidth, h = canvas!.clientHeight;
      if (!w || !h) return;
      /* A caixa do portal muda quando ele descobre o aspecto da tela, que
         chega depois deste componente montar: mede sempre. */
      if (telaHtml) caixa = medirCaixa(telaHtml, canvas!.clientWidth, canvas!.clientHeight);
      if (w === vw && h === vh && model) return;
      vw = w; vh = h;
      renderer.setSize(vw, vh, false);
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      if (velho) descartar(velho);
      if (model) model.root.visible = false;
      velho = model;
      model = cena.montar(vh / vw);
      scene.add(model.root);
      final = cena.solveFinalPose(model, vh * startScale, vh);
      hero = cena.heroPose(final);
      dirty = true;
    }

    function tick() {
      if (!compilado) return;
      if (!model) { resize(); if (!model) return; }
      const travel = (introVh / 100) * alturaVh();
      const intro = travel > 0 ? clamp01(window.scrollY / travel) : 1;
      const boot = range(intro, ...cena.BOOT);
      if (boot !== lastBoot) cbRef.current.onHandoff?.(boot);
      if (!dirty && intro === lastIntro && boot === lastBoot) return;
      lastIntro = intro; lastBoot = boot; dirty = false;

      cena.posar(model, intro);
      const t = cena.cameraT(intro);
      camera.fov = cena.lerpFov(t);
      camera.updateProjectionMatrix();
      applyCamera(camera, hero, final, t >= 0.999 ? 1 : t);
      renderer.render(scene, camera);
      if (velho) { descartar(velho); velho = null; }

      if (telaHtml && caixa) {
        if (t >= 0.999) colarNaTela(telaHtml, caixa, null, 1);
        else {
          const brilho = cena.brilhoTela(intro) * opacidadeDeFrente(model.screen, camera);
          const cantos = brilho > 0
            ? projetarCantos(model.screen, model.screenW, model.screenH, camera, vw, vh)
            : null;
          colarNaTela(telaHtml, caixa, cantos, brilho);
        }
      }
      if (first) { first = false; cbRef.current.onReady?.(); }
    }

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      canvas.style.display = 'none';
      soltarTela(telaHtml);
      cbRef.current.onHandoff?.(1);
    };
    canvas.addEventListener('webglcontextlost', onLost);

    let raf = 0;
    function loop() { raf = requestAnimationFrame(loop); tick(); }
    const onScroll = () => { dirty = true; tick(); };
    const ro = new ResizeObserver(() => { resize(); tick(); });
    window.addEventListener('scroll', onScroll, { passive: true });
    ro.observe(canvas);
    /* Observador só da caixa do portal, separado do de cima: durante o zoom
       ela cresce a cada quadro, e isso não pode refazer a cena inteira. */
    const roCaixa = new ResizeObserver(() => {
      if (telaHtml) { caixa = medirCaixa(telaHtml, canvas.clientWidth, canvas.clientHeight); dirty = true; }
    });
    if (telaHtml) roCaixa.observe(telaHtml);
    const soltarNivel = assinarNivel(() => {
      renderer.setPixelRatio(definicao());
      if (vw && vh) renderer.setSize(vw, vh, false);
      dirty = true;
    });
    resize();
    /* Shaders e ambiente compilam em paralelo, sem travar (ver
       makeEnvironmentAsync): aqui caem os PCs com placa integrada. */
    void (async () => {
      const ambiente = await makeEnvironmentAsync(renderer);
      if (disposed) { ambiente.dispose(); return; }
      env = ambiente;
      scene.environment = ambiente;
      await renderer.compileAsync(scene, camera).catch(() => {});
      if (disposed) return;
      compilado = true;
      dirty = true;
      loop();
    })();

    return () => {
      disposed = true;
      soltarNivel();
      soltarTela(telaHtml);
      cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', onLost);
      window.removeEventListener('scroll', onScroll);
      ro.disconnect();
      roCaixa.disconnect();
      if (velho) descartar(velho);
      if (model) descartar(model);
      env?.dispose();
      renderer.dispose();
    };
  }, [startScale, introVh, cena]);

  return <canvas ref={canvasRef} aria-hidden className="portal__scene" />;
}
