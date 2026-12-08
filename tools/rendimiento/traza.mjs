// Anime Survivor — trazas de rendimiento de cada acción (04-12-2026; ver «Fluidez sin cortes» en README.md)
// Abre Microsoft Edge sin ventana (o con --ventana), con un perfil aparte (no toca el tuyo), a 1920 × 1080, entra con una
// cuenta de prueba («Perfilado», solo en ese perfil) y, por cada acción de acciones.mjs, graba una traza como la del
// panel Rendimiento de las herramientas de desarrollo (por el protocolo de DevTools) y dice:
//  - sync: lo que tarda el código de la acción;
//  - peor tarea: la tarea más larga del hilo principal en sus primeros 400 ms (lo que se nota como corte);
//  - reposo: lo que cuesta cada fotograma de 700 ms en adelante.
// Sin --breve, además, cada tarea de más de 6 ms desglosada (js, estilo, colocación, pintado…), el trabajo de la
// tarjeta gráfica y las funciones de JS que más tiempo se llevan (muestras de 1 ms).
// Uso (con el servidor en marcha: serve.ps1):  node tools/rendimiento/traza.mjs tools/rendimiento/acciones.mjs [--breve]
// Las trazas se guardan en <temporal>/anime-survivor-rendimiento/trazas/<acción>.json (para arbol.mjs y jsprof.mjs).
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const EDGES = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'];
const EDGE = EDGES.find((p) => existsSync(p));
if (!EDGE) { console.error('No encuentro Microsoft Edge'); process.exit(1); }
const PORT = 9333, URL0 = 'http://localhost:8123/', W = 1920, H = 1080;
const spec = await import(pathToFileURL(resolve(process.argv[2] || 'tools/rendimiento/acciones.mjs')).href);
const breve = process.argv.includes('--breve'), ventana = process.argv.includes('--ventana');
const BASE = join(tmpdir(), 'anime-survivor-rendimiento'), udd = join(BASE, 'perfil-edge'), outDir = join(BASE, 'trazas');
mkdirSync(udd, { recursive: true }); mkdirSync(outDir, { recursive: true });
const args = [`--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, `--window-size=${W},${H}`, '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--ignore-gpu-blocklist', '--enable-gpu-rasterization', 'about:blank'];
if (!ventana) args.unshift('--headless=new');
const edge = spawn(EDGE, args, { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl = null;
for (let i = 0; i < 60 && !wsUrl; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find((t) => t.type === 'page'); if (p) wsUrl = p.webSocketDebuggerUrl; } catch (e) { /* aún no */ } if (!wsUrl) await sleep(250); }
if (!wsUrl) { console.error('Edge no responde'); edge.kill(); process.exit(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1; const pending = new Map(), listeners = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result); }
  else for (const l of listeners) l(msg);
};
const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const evalJs = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('JS: ' + JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: URL0 });
await sleep(5000);
console.log('tarjeta gráfica:', await evalJs(`(() => { const c = document.createElement('canvas').getContext('webgl'); const e = c && c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'sin webgl'; })()`));
if (spec.setup) console.log('preparación:', JSON.stringify(await evalJs(spec.setup)));
await sleep(3000);

const CATS = ['toplevel', 'devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'blink', 'cc', 'gpu', 'viz',
  'v8.execute', 'disabled-by-default-v8.cpu_profiler', 'blink.user_timing', 'loading', 'benchmark', 'rail'];
async function trace(fn) {
  const events = []; let done; const finished = new Promise((r) => (done = r));
  const l = (msg) => { if (msg.method === 'Tracing.dataCollected') events.push(...msg.params.value); if (msg.method === 'Tracing.tracingComplete') done(); };
  listeners.push(l);
  await send('Tracing.start', { traceConfig: { includedCategories: CATS, recordMode: 'recordAsMuchAsPossible' }, transferMode: 'ReportEvents' });
  await sleep(300);
  const r = await fn();
  await send('Tracing.end'); await finished;
  listeners.splice(listeners.indexOf(l), 1);
  return { events, r };
}

const KIND = { FunctionCall: 'js', EvaluateScript: 'js', TimerFire: 'js', FireAnimationFrame: 'js', EventDispatch: 'js', UpdateLayoutTree: 'estilo', Layout: 'colocación',
  PrePaint: 'prepintado', Paint: 'pintado', Layerize: 'capas', Commit: 'commit', ParseHTML: 'html', 'Decode Image': 'descodificar', ImageDecodeTask: 'descodificar' };
function analyze(events, t0, t1) {
  const names = {}; for (const e of events) if (e.ph === 'M' && e.name === 'thread_name') names[e.pid + ':' + e.tid] = e.args.name;
  const counts = {}; for (const e of events) { const k = e.pid + ':' + e.tid; if (names[k] === 'CrRendererMain') counts[k] = (counts[k] || 0) + 1; }
  const main = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  const X = events.filter((e) => e.ph === 'X' && e.dur !== undefined && e.ts >= t0 && e.ts <= t1);
  const mainX = X.filter((e) => e.pid + ':' + e.tid === main).sort((a, b) => a.ts - b.ts || b.dur - a.dur);
  const long = mainX.filter((e) => e.name === 'ThreadControllerImpl::RunTask' && e.dur > 6000).map((t) => {
    const inner = mainX.filter((e) => e !== t && e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur), by = {}, end = {};
    for (const e of inner) { const c = KIND[e.name]; if (!c || (end[c] && e.ts < end[c])) continue; end[c] = e.ts + e.dur; by[c] = (by[c] || 0) + e.dur / 1000; }
    const fns = inner.filter((e) => e.name === 'FunctionCall' && e.args && e.args.data).map((e) => (e.args.data.functionName || '?') + '@' + (e.args.data.url || '').split('/').pop() + ':' + e.args.data.lineNumber + ' ' + (e.dur / 1000).toFixed(1));
    return { at: (t.ts - t0) / 1000, ms: t.dur / 1000, by, fns: fns.slice(0, 5) };
  });
  const late = mainX.filter((e) => e.name === 'ProxyMain::BeginMainFrame' && e.ts >= t0 + 700000);
  const idle = late.length ? { n: late.length, avg: late.reduce((a, e) => a + e.dur, 0) / late.length / 1000, max: Math.max(...late.map((e) => e.dur)) / 1000 } : null;
  const first = Math.max(0, ...long.filter((t) => t.at < 400).map((t) => t.ms));
  const nodes = {}, prof = {}, self = {};
  for (const e of events) {
    if (e.name === 'Profile') prof[e.id] = e.args.data.startTime;
    if (e.name !== 'ProfileChunk' || prof[e.id] === undefined) continue;
    const d = e.args.data, cp = d.cpuProfile || {}; for (const n of cp.nodes || []) nodes[n.id] = n;
    const s = cp.samples || [], dt = d.timeDeltas || [];
    for (let i = 0; i < s.length; i++) { prof[e.id] += dt[i] || 0; if (prof[e.id] < t0 || prof[e.id] > t1 || !nodes[s[i]]) continue; const c = nodes[s[i]].callFrame, k = (c.functionName || '(anónima)') + '@' + (c.url || '').split('/').pop() + ':' + (c.lineNumber + 1); self[k] = (self[k] || 0) + 1; }
  }
  const jsTop = Object.entries(self).filter(([k]) => !/^\((idle|program|garbage|root)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => k + ' ' + v);
  return { first, idle, long, jsTop };
}

for (const a of spec.actions) {
  if (a.pre) { await evalJs(a.pre); await sleep(a.preWait || 1200); }
  const { events, r } = await trace(async () => { const res = await evalJs(a.act); await sleep(a.wait || 1500); return res; });
  const mark = events.find((e) => e.name === 'ACT_START');
  const t0 = mark ? mark.ts - 2000 : Math.min(...events.filter((e) => e.ts).map((e) => e.ts)), t1 = t0 + (a.wait || 1500) * 1000;
  const res = analyze(events, t0, t1);
  writeFileSync(join(outDir, a.name.replace(/[^\w-]+/g, '_') + '.json'), JSON.stringify(events));
  const f1 = (v) => v.toFixed(1);
  console.log(`\n=== ${a.name} | sync ${r !== undefined ? r : '-'} ms | peor tarea ${f1(res.first)} ms | reposo ${res.idle ? f1(res.idle.avg) + ' ms/fotograma (máx ' + f1(res.idle.max) + ')' : '-'}`);
  if (!breve) {
    for (const t of res.long) console.log(`  tarea de ${f1(t.ms)} ms a +${Math.round(t.at)} ms: ` + Object.entries(t.by).filter(([, v]) => v >= 1).map(([k, v]) => k + ' ' + f1(v)).join(', ') + (t.fns.length ? ' [' + t.fns.join('; ') + ']' : ''));
    console.log('  JS (muestras de 1 ms): ' + res.jsTop.join(' | '));
  }
  if (a.post) { await evalJs(a.post); await sleep(a.postWait || 600); }
}
console.log('\nTrazas en ' + outDir);
ws.close(); edge.kill(); process.exit(0);
