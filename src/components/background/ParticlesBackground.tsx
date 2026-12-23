'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Salvaguarda3D from '@/components/3d/Salvaguarda3D';
import { temWebGL } from '@/lib/tem-webgl';
import { useNivel, vigiarFluidez } from '@/lib/nivel';
import { aberturaAtiva, aoCenaPronta, assinarAbertura } from './abertura';

const Particles = dynamic(() => import('./Particles'), { ssr: false });

// Module constant: a fresh array each render would tear down and rebuild the
// whole WebGL context on every re-render.
const COLORS = ['#5b9cff', '#9dc0ff', '#f3f6ff'];

export default function ParticlesBackground() {
  /* Este é o componente MAIS PERIGOSO do site, e não parece.
   *
   * Ele vive no layout raiz, ou seja, em TODA página, e desenha com OGL. A
   * `Renderer` da OGL, quando o navegador recusa o contexto, faz isto:
   *
   *     this.gl || console.error("unable to create webgl context"),
   *     this.gl.renderer = this
   *
   * Ela avisa que falhou e escreve na variável nula na linha seguinte. O
   * `TypeError` sobe de dentro de um efeito, o React desmonta a árvore e a
   * pessoa recebe uma página em branco — em todas as rotas, não só nas que
   * têm 3D. Foi isso que o amigo do usuário viu no Windows, no Chrome e no
   * Opera: os dois são Chromium, e o que uma máquina tem em comum entre eles
   * é a lista de bloqueio de GPU.
   *
   * O fundo de partículas é enfeite. Sem ele o site é o mesmo site. */
  const [podeWebGL, setPodeWebGL] = useState(false);
  useEffect(() => {
    setPodeWebGL(temWebGL());
  }, []);

  /* Sai de cena enquanto a abertura do MacBook roda: lá o fundo são os anéis
     (`AneisDaAbertura`). Antes ele era DESMONTADO nesse período, e aí o fim da
     abertura (que acontece no meio de uma rolagem) recriava o contexto WebGL e
     compilava os shaders ali mesmo: um engasgo de ~200ms na hora errada.
     Agora ele nasce junto com a página, escondido e PAUSADO: contexto parado
     não custa nada por quadro, e no fim da abertura é só voltar a desenhar. */
  const [naAbertura, setNaAbertura] = useState(false);
  useEffect(() => {
    setNaAbertura(aberturaAtiva());
    return assinarAbertura(setNaAbertura);
  }, []);

  /* Na home, as partículas esperam a cena do notebook ficar pronta (mais um
     respiro), pra não disputar a compilação de shader com ela. Nas outras
     páginas não há abertura e elas nascem na hora. O teto de 7s é a rede de
     segurança pra quando a cena 3D não roda (celular sem 3D, GPU recusada). */
  const [liberado, setLiberado] = useState(false);
  useEffect(() => {
    if (!/^\/(pt|en)?\/?$/.test(window.location.pathname)) {
      setLiberado(true);
      return;
    }
    let prazo = window.setTimeout(() => setLiberado(true), 7000);
    const cancelar = aoCenaPronta(() => {
      window.clearTimeout(prazo);
      prazo = window.setTimeout(() => setLiberado(true), 1200);
    });
    return () => {
      window.clearTimeout(prazo);
      cancelar();
    };
  }, []);

  /* A mesa da home cobre a tela inteira com o papel de parede dela, e as
     partículas ficavam desenhando atrás, onde ninguém vê: num PC fraco era um
     terço dos quadros. Só acordam quando a mesa começa a sair. */
  const pathname = usePathname();
  const [coberto, setCoberto] = useState(false);
  useEffect(() => {
    const mesa = document.querySelector('.mesa');
    if (!mesa) {
      setCoberto(false);
      return;
    }
    const io = new IntersectionObserver((avisos) => setCoberto(avisos.at(-1)!.intersectionRatio > 0.97), {
      threshold: [0.9, 0.97, 1],
    });
    io.observe(mesa);
    return () => io.disconnect();
  }, [pathname]);

  const nivel = useNivel();
  useEffect(vigiarFluidez, []);

  if (!podeWebGL || !liberado) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      /* O apagar em direção ao pé da tela é feito no shader (Particles.jsx). */
      style={{ visibility: naAbertura ? 'hidden' : 'visible' }}
    >
      {/* scrollParallaxCap: uncapped, 2.4 units of drift per viewport walked
          the field clean out of frame within three screens, so the bottom of a
          long page scrolled over an empty background.

          The ceiling has to be read against what the camera sees, not against
          the size of the field: fov 15 at distance 22 is a band of only ±2.9
          world units at z=0, and the particles that carry the look are the
          near ones, inside that band. Measured on /sobre-mim, the field still
          renders normally at 3.6 units of drift and is completely gone by 4.2.
          2.6 keeps it inside the proven range with room to spare, and still
          slides the field by most of a half-screen, so the parallax reads. */}
      <Salvaguarda3D alternativa={null}>
        <Particles
          particleCount={260}
          particleSpread={13}
          speed={0.08}
          particleColors={COLORS}
          particleBaseSize={78}
          sizeRandomness={1}
          alphaParticles
          moveParticlesOnHover
          particleHoverFactor={0.5}
          cameraDistance={22}
          scrollParallax={2.4}
          scrollParallaxCap={2.6}
          scrollRoll={0.06}
          paused={naAbertura || coberto}
          fpsMax={nivel === 'medio' ? 30 : 0}
          parado={nivel === 'leve'}
        />
      </Salvaguarda3D>
    </div>
  );
}
