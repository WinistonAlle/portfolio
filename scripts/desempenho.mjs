/* Mede a fluidez da home imitando um PC fraco.
 *   node scripts/desempenho.mjs [url] [fraca|boa] [cpu]
 * `fraca`: WebGL por software (sem placa de vídeo) e a checagem do site é
 * enganada para achar que existe uma Intel integrada. É pior que qualquer PC
 * real: serve para comparar antes e depois, não como fps absoluto. */
import puppeteer from 'puppeteer-core';
const [url = 'http://localhost:3200/pt', gpu = 'fraca', cpu = '4'] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: [...(gpu === 'fraca'
    ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    : ['--use-angle=metal', '--ignore-gpu-blocklist']), '--window-size=1920,1080'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36');
await page.evaluateOnNewDocument((gpu) => {
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, o) {
    if (o?.failIfMajorPerformanceCaveat) o = { ...o, failIfMajorPerformanceCaveat: false };
    return orig.call(this, t, o);
  };
  if (gpu === 'fraca') for (const C of [WebGLRenderingContext, WebGL2RenderingContext]) {
    const g = C.prototype.getParameter;
    C.prototype.getParameter = function (p) {
      return p === 0x9246 ? 'ANGLE (Intel, Intel(R) HD Graphics 520 Direct3D11)' : g.call(this, p);
    };
  }
}, gpu);
const cdp = await page.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForFunction(() => !document.body.classList.contains('boot-intro-active') && !document.querySelector('.boot-intro'), { timeout: 90000 });
await new Promise((r) => setTimeout(r, 4000));

/* passo: px rolados por quadro de 16,7ms de relógio; 0 = página parada. */
const medir = (nome, ms, pxPorSeg) => page.evaluate(async (nome, ms, v) => {
  const lentos = []; const q = []; let ant = performance.now(); const t0 = ant;
  await new Promise((fim) => {
    const f = (t) => {
      q.push(t - ant);
      if (t - ant > 80) lentos.push(`${Math.round(t - ant)}@${Math.round(scrollY)}`);
      if (v) scrollBy({ top: (v * (t - ant)) / 1000, behavior: 'instant' });
      ant = t;
      t - t0 < ms ? requestAnimationFrame(f) : fim();
    };
    requestAnimationFrame(f);
  });
  q.shift(); q.sort((a, b) => a - b);
  return { nome, fps: +(1000 / (q.reduce((a, b) => a + b, 0) / q.length)).toFixed(1),
    p95: +q[Math.floor(q.length * 0.95)].toFixed(0), pior: +q.at(-1).toFixed(0),
    lentos: lentos.slice(0, 5).join(' '), nivel: document.documentElement.dataset.nivel ?? '-' };
}, nome, ms, pxPorSeg);
const r = [];
r.push(await medir('abertura parada', 2500, 0));
r.push(await medir('abertura rolando', 3500, 800));
await page.evaluate(() => { const i = setInterval(() => { if (document.querySelector('.portal--entered')) clearInterval(i); else scrollBy({ top: 400, behavior: 'instant' }); }, 60); });
await page.waitForSelector('.portal--entered', { timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));
r.push(await medir('mesa parada', 2500, 0));
r.push(await medir('página rolando', 6000, 700));
r.push(await medir('página parada', 2000, 0));
console.table(r);
if (erros.length) console.log('ERROS', erros.slice(0, 4));
await browser.close();
