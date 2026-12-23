'use client';

import { useEffect, useRef } from 'react';
import { Renderer, Camera, Geometry, Program, Mesh } from 'ogl';

const defaultColors = ['#ffffff', '#ffffff', '#ffffff'];

const hexToRgb = (hex) => {
  hex = hex.replace(/^#/, '');
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const int = parseInt(hex.slice(0, 6), 16);
  const r = ((int >> 16) & 255) / 255;
  const g = ((int >> 8) & 255) / 255;
  const b = (int & 255) / 255;
  return [r, g, b];
};

const vertex = /* glsl */ `
  attribute vec3 position;
  attribute vec4 random;
  attribute vec3 color;

  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uTime;
  uniform float uSpread;
  uniform float uBaseSize;
  uniform float uSizeRandomness;

  varying vec4 vRandom;
  varying vec3 vColor;

  void main() {
    vRandom = random;
    vColor = color;

    vec3 pos = position * uSpread;
    pos.z *= 10.0;

    vec4 mPos = modelMatrix * vec4(pos, 1.0);
    float t = uTime;
    mPos.x += sin(t * random.z + 6.28 * random.w) * mix(0.1, 1.5, random.x);
    mPos.y += sin(t * random.y + 6.28 * random.x) * mix(0.1, 1.5, random.w);
    mPos.z += sin(t * random.w + 6.28 * random.y) * mix(0.1, 1.5, random.z);

    vec4 mvPos = viewMatrix * mPos;

    if (uSizeRandomness == 0.0) {
      gl_PointSize = uBaseSize;
    } else {
      gl_PointSize = (uBaseSize * (1.0 + uSizeRandomness * (random.x - 0.5))) / length(mvPos.xyz);
    }

    gl_Position = projectionMatrix * mvPos;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uAlphaParticles;
  uniform float uAltura;
  varying vec4 vRandom;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord.xy;
    float d = length(uv - vec2(0.5));

    if(uAlphaParticles < 0.5) {
      if(d > 0.5) {
        discard;
      }
      gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), 1.0);
    } else {
      float circle = smoothstep(0.5, 0.4, d) * 0.8;
      gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), circle);
    }
    /* O campo se apaga em direção ao pé da tela. Era um mask-image no CSS, que
       obrigava o navegador a recompor uma camada do tamanho da tela a cada
       quadro; aqui sai de graça. */
    gl_FragColor.a *= mix(0.25, 1.0, clamp(gl_FragCoord.y / uAltura / 0.45, 0.0, 1.0));
  }
`;

const Particles = ({
  particleCount = 200,
  particleSpread = 10,
  speed = 0.1,
  particleColors,
  moveParticlesOnHover = false,
  particleHoverFactor = 1,
  alphaParticles = false,
  particleBaseSize = 100,
  sizeRandomness = 1,
  cameraDistance = 20,
  disableRotation = false,
  /** 0 means "match the display", read after mount where window exists. */
  pixelRatio = 0,
  /** World units the field drifts per viewport scrolled. 0 disables parallax. */
  scrollParallax = 0,
  /**
   * Ceiling, in world units, for the total parallax drift. 0 leaves the drift
   * unbounded, which only works on a page a couple of viewports tall: past
   * that the field slides clean out of the camera and the background goes
   * empty. A cap keeps the drift honest near the top of the page and simply
   * stops it from ever leaving.
   */
  scrollParallaxCap = 0,
  /** Extra roll, in radians, applied across one viewport of scroll. */
  scrollRoll = 0,
  /** Pausado: o contexto e os shaders continuam vivos, mas nada é desenhado. */
  paused = false,
  /** Teto de quadros por segundo. 0 acompanha a tela. */
  fpsMax = 0,
  /** Desenha um quadro e para: o campo fica como imagem. */
  parado = false,
  className = '',
}) => {
  const containerRef = useRef(null);
  const pausedRef = useRef(paused);
  const fpsRef = useRef(fpsMax);
  const resumeRef = useRef(() => {});
  const mouseRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    /* DPR 1 por padrão: são pontos difusos com alfa, e o campo cobre a tela
       inteira em todas as páginas. Em Retina, DPR 2 desenhava quatro vezes
       mais pixels por quadro sem ganho visível. */
    const dpr = pixelRatio > 0 ? pixelRatio : 1;

    const renderer = new Renderer({ dpr, depth: false, alpha: true });
    const gl = renderer.gl;
    container.appendChild(gl.canvas);
    gl.clearColor(0, 0, 0, 0);

    const camera = new Camera(gl, { fov: 15 });
    camera.position.set(0, 0, cameraDistance);

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      renderer.setSize(width, height);
      camera.perspective({ aspect: gl.canvas.width / gl.canvas.height });
    };
    resize();

    // The field is a fixed, pointer-events:none layer, so the pointer never
    // reaches the container — track the mouse on window instead.
    const handleMouseMove = (e) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -((e.clientY / window.innerHeight) * 2 - 1),
      };
    };

    if (moveParticlesOnHover) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    // Scroll progress in viewports, read in the render loop so scrolling never
    // triggers a React render.
    const handleScroll = () => {
      scrollRef.current = window.scrollY / Math.max(window.innerHeight, 1);
    };
    const scrollDriven = scrollParallax !== 0 || scrollRoll !== 0;
    if (scrollDriven) {
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
    }

    const count = particleCount;
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
    const palette =
      particleColors && particleColors.length > 0
        ? particleColors
        : defaultColors;

    for (let i = 0; i < count; i++) {
      let x, y, z, len;
      do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
        z = Math.random() * 2 - 1;
        len = x * x + y * y + z * z;
      } while (len > 1 || len === 0);
      const r = Math.cbrt(Math.random());
      positions.set([x * r, y * r, z * r], i * 3);
      randoms.set(
        [Math.random(), Math.random(), Math.random(), Math.random()],
        i * 4,
      );
      const col = hexToRgb(palette[Math.floor(Math.random() * palette.length)]);
      colors.set(col, i * 3);
    }

    const geometry = new Geometry(gl, {
      position: { size: 3, data: positions },
      random: { size: 4, data: randoms },
      color: { size: 3, data: colors },
    });

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uAltura: { value: gl.canvas.height },
        uSpread: { value: particleSpread },
        uBaseSize: { value: particleBaseSize * dpr },
        uSizeRandomness: { value: sizeRandomness },
        uAlphaParticles: { value: alphaParticles ? 1 : 0 },
      },
      transparent: true,
      depthTest: false,
    });

    const particles = new Mesh(gl, { mode: gl.POINTS, geometry, program });

    const aoRedimensionar = () => {
      resize();
      program.uniforms.uAltura.value = gl.canvas.height;
      if (!animationFrameId) renderer.render({ scene: particles, camera });
    };
    let animationFrameId = 0;
    window.addEventListener('resize', aoRedimensionar, false);

    // Someone who asked for less motion still gets the field, just still.
    const stillQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (stillQuery.matches || parado) {
      renderer.render({ scene: particles, camera });
      return () => {
        window.removeEventListener('resize', aoRedimensionar);
        if (moveParticlesOnHover)
          window.removeEventListener('mousemove', handleMouseMove);
        if (scrollDriven) window.removeEventListener('scroll', handleScroll);
        if (container.contains(gl.canvas)) container.removeChild(gl.canvas);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    }

    let lastTime = performance.now();
    let elapsed = 0;
    // Eased so a flick of the wheel glides instead of snapping.
    let smoothedScroll = scrollRef.current;
    let spin = 0;

    const update = (t) => {
      /* Pausado, o laço simplesmente para; `resumeRef` religa sem o salto de
         tempo que o intervalo parado causaria. */
      if (pausedRef.current) {
        animationFrameId = 0;
        return;
      }
      animationFrameId = requestAnimationFrame(update);
      const delta = t - lastTime;
      if (fpsRef.current && delta < 1000 / fpsRef.current - 4) return;
      lastTime = t;
      elapsed += delta * speed;

      program.uniforms.uTime.value = elapsed * 0.001;

      smoothedScroll += (scrollRef.current - smoothedScroll) * 0.08;

      if (moveParticlesOnHover) {
        particles.position.x = -mouseRef.current.x * particleHoverFactor;
        particles.position.y = -mouseRef.current.y * particleHoverFactor;
      } else {
        particles.position.x = 0;
        particles.position.y = 0;
      }

      // Field drifts up as the page moves down, which reads as depth. tanh
      // keeps the slope of a plain multiply while the drift is small, so the
      // top of the page moves exactly as before, and bends it into the cap
      // after that instead of letting it run off screen.
      const drift = smoothedScroll * scrollParallax;
      particles.position.y +=
        scrollParallaxCap > 0
          ? scrollParallaxCap * Math.tanh(drift / scrollParallaxCap)
          : drift;

      if (!disableRotation) {
        particles.rotation.x = Math.sin(elapsed * 0.0002) * 0.1;
        particles.rotation.y = Math.cos(elapsed * 0.0005) * 0.15;
        spin += 0.01 * speed;
      }
      // The constant drift accumulates; the scroll contribution must not, or
      // holding any scroll position keeps adding roll every frame forever.
      particles.rotation.z = spin + smoothedScroll * scrollRoll;

      renderer.render({ scene: particles, camera });
    };

    resumeRef.current = () => {
      if (animationFrameId) return;
      lastTime = performance.now();
      animationFrameId = requestAnimationFrame(update);
    };
    if (!pausedRef.current) animationFrameId = requestAnimationFrame(update);

    return () => {
      resumeRef.current = () => {};
      window.removeEventListener('resize', aoRedimensionar);
      if (moveParticlesOnHover)
        window.removeEventListener('mousemove', handleMouseMove);
      if (scrollDriven) window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(gl.canvas)) container.removeChild(gl.canvas);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [
    particleCount,
    particleSpread,
    speed,
    particleColors,
    moveParticlesOnHover,
    particleHoverFactor,
    alphaParticles,
    particleBaseSize,
    sizeRandomness,
    cameraDistance,
    disableRotation,
    pixelRatio,
    scrollParallax,
    scrollParallaxCap,
    scrollRoll,
    parado,
  ]);

  useEffect(() => {
    fpsRef.current = fpsMax;
  }, [fpsMax]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) resumeRef.current();
  }, [paused]);

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`} />
  );
};

export default Particles;
