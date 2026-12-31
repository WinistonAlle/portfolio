// Mídia de case a partir do site no ar: fotos 1800x1140, três celulares numa folha e o vídeo de passeio 1400x886.
// Uso: node scripts/case.mjs <url> <pasta> <roteiro.json> [fotos|celular|tour]
// roteiro: { ate?: máximo de quadros do vídeo (para regravar só o começo), sufixo?: '-v2' (mídia trocada precisa de nome novo, por causa do cache), inicio?: ms de espera ao abrir, capaVideo?: quadro do poster (160), fotos: d? = fração da altura da dobra a descer, fotos: [{ nome, sel, f?, clica?, espera?, url?: outra página, roda?: JS antes da foto }], celular: [[sel, f?, clica?, d?, página?]...] (múltiplos de 3), abertura?: ms, pular?: "chave do sessionStorage", css?: estilo extra só na gravação, ex.: "#resultados{display:none}" para paciente sem autorização }
import { createRequire } from 'module'; import fs from 'fs'; import { execFileSync } from 'child_process';
const { chromium } = createRequire(process.env.HOME + '/Desktop/projetos/pessoal/onboarding-clientes/')('playwright-core');
const [url, pasta, rot, so] = process.argv.slice(2); const R = JSON.parse(fs.readFileSync(rot, 'utf8')); const S = R.sufixo ?? ''; fs.mkdirSync(pasta, { recursive: true });
const tmp = fs.mkdtempSync((process.env.TMPDIR || '/tmp').replace(/\/$/, '') + '/case-');
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--hide-scrollbars'] });
const estilo = async (p) => { if (R.css) await p.route((u) => u.href === new URL(url).href, async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace('</head>', `<style>${R.css}</style></head>`) }); }); };
const abre = async (w, h, dpr, pula = true, toque = false) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: toque, isMobile: toque });
  await estilo(p); if (pula && R.pular) await p.addInitScript((k) => { try { sessionStorage.setItem(k, '1'); } catch {} }, R.pular);
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(R.inicio ?? 1500); return p; };
const vai = async (p, sel, f = 0, d = 0) => { await p.evaluate(([s, f, d]) => { const e = document.querySelector(s); if (!e) throw new Error('sem ' + s); const r = e.getBoundingClientRect(); const y = r.top + scrollY - innerHeight * f + r.height * d; window.__lenis?.scrollTo?.(y, { immediate: true }); scrollTo(0, y); }, [sel, f, d]); };
const fotos = async () => { const p = await abre(1440, 912, 1.25);
  for (const x of R.fotos) { if (x.url) { await p.goto(new URL(x.url, url).href, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); } if (x.roda) await p.evaluate(x.roda); await vai(p, x.sel, x.f, x.d); await p.waitForTimeout(1200); if (x.clica) { await p.dispatchEvent(x.clica, 'click'); } await p.mouse.move(720, 2); await p.waitForTimeout(x.espera ?? 2200);
    await p.screenshot({ path: `${tmp}/${x.nome}.png` }); execFileSync('cwebp', ['-quiet', '-q', '82', `${tmp}/${x.nome}.png`, '-o', `${pasta}/${x.nome}${S}.webp`]); console.log('foto', x.nome); }
  await p.close(); };
const celular = async () => { const p = await abre(390, 844, 2, true, true); const tiras = [];
  for (const [i, [sel, f, clica, d, pag]] of R.celular.entries()) { if (pag) { await p.goto(new URL(pag, url).href, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); } await vai(p, sel, f ?? 0, d ?? 0); await p.waitForTimeout(1300); if (clica) await p.click(clica); await p.waitForTimeout(1800); await p.screenshot({ path: `${tmp}/c${i}.png` }); tiras.push(`${tmp}/c${i}.png`); }
  await p.close();
  for (let g = 0; g < tiras.length / 3; g++) { const nome = g ? `celular-${g + 1}` : 'celular';
    execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
fundo = Image.new('RGB', (1800, 1140), tuple(int(sys.argv[1][i:i+2], 16) for i in (1, 3, 5)))
h = 1000; w = round(h * 390 / 844); gap = 70; x0 = (1800 - 3 * w - 2 * gap) // 2
for i, f in enumerate(sys.argv[2:5]):
    im = Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), 46, fill=255)
    sombra = Image.new('L', (w + 60, h + 60), 0); ImageDraw.Draw(sombra).rounded_rectangle((30, 40, w + 30, h + 40), 46, fill=60)
    from PIL import ImageFilter; sombra = sombra.filter(ImageFilter.GaussianBlur(22))
    x = x0 + i * (w + gap); fundo.paste((0, 0, 0), (x - 30, 70 - 30), sombra); fundo.paste(im, (x, 70), m)
fundo.save(sys.argv[5])`, R.fundo || '#eeeeee', ...tiras.slice(g * 3, g * 3 + 3), `${tmp}/${nome}.png`]);
    execFileSync('cwebp', ['-quiet', '-q', '84', `${tmp}/${nome}.png`, '-o', `${pasta}/${nome}${S}.webp`]); console.log('celular', nome); } };
const tour = async () => { const K = 0.35; const ctx = await b.newContext({ viewport: { width: 1400, height: 886 }, deviceScaleFactor: 1 }); const p = await ctx.newPage(); await estilo(p);
  await p.addInitScript((K) => { const pn = performance.now.bind(performance), t0 = pn(); performance.now = () => t0 + (pn() - t0) * K; const dn = Date.now, d0 = dn(); Date.now = () => d0 + (dn() - d0) * K;
    const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => raf(() => cb(performance.now()));
    const st = window.setTimeout.bind(window), si = window.setInterval.bind(window); window.setTimeout = (f, d = 0, ...a) => st(f, d / K, ...a); window.setInterval = (f, d = 0, ...a) => si(f, d / K, ...a);
    document.addEventListener('play', (e) => { e.target.playbackRate = K; }, true); }, K);
  const cdp = await ctx.newCDPSession(p); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: K });
  await p.goto(url, { waitUntil: 'networkidle' }); const fr = `${tmp}/tour`; fs.mkdirSync(fr); let n = 0;
  const quadro = async () => { await p.screenshot({ path: `${fr}/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 88 }); };
  for (let i = 0; i < (R.abertura ?? 4500) / 33; i++) await quadro();
  const alto = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); const passo = R.passo ?? 9; let y = 0, parado = 0;
  const paradas = await p.evaluate((ss) => ss.map((s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : -1; }), R.paradas ?? []);
  while (y < alto - 2 && n < (R.ate ?? 30 * 90)) { if (parado > 0) { parado--; } else { await p.mouse.move(700, 450); await p.mouse.wheel(0, passo); const ny = await p.evaluate(() => scrollY); if (paradas.some((q) => y < q && ny >= q)) parado = 50; y = ny; } await quadro(); }
  for (let i = 0; i < 45; i++) await quadro();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${fr}/%05d.jpg`, '-vf', 'crop=iw:ih-4:0:4,scale=1400:886', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-preset', 'slow', '-movflags', '+faststart', `${pasta}/tour${S}.mp4`]);
  execFileSync('cwebp', ['-quiet', '-q', '80', '-crop', '0', '4', '1400', '882', '-resize', '1400', '886', `${fr}/00${String(Math.min(n - 1, R.capaVideo ?? 160)).padStart(3, '0')}.jpg`, '-o', `${pasta}/poster${S}.webp`]); console.log('tour', n, 'quadros'); await ctx.close(); };
if (!so || so === 'fotos') await fotos(); if (!so || so === 'celular') await celular(); if (!so || so === 'tour') await tour();
await b.close();
