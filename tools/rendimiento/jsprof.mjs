// Qué funciones de JS se llevan el tiempo dentro de las tareas más largas del hilo principal de una traza de traza.mjs
// (muestras de V8 de 1 ms): tiempo propio y con lo que llaman (inclusivo)
// Uso: node tools/rendimiento/jsprof.mjs <traza.json> [tareas=1] [cuántas=25]
import { readFileSync } from 'node:fs';
const ev = JSON.parse(readFileSync(process.argv[2], 'utf8')), nT = +(process.argv[3] || 1), TOP = +(process.argv[4] || 25);
const names = {}; for (const e of ev) if (e.ph === 'M' && e.name === 'thread_name') names[e.pid + ':' + e.tid] = e.args.name;
const counts = {}; for (const e of ev) { const k = e.pid + ':' + e.tid; if (names[k] === 'CrRendererMain') counts[k] = (counts[k] || 0) + 1; }
const [mpid, mtid] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0].split(':').map(Number);
const mark = ev.find((e) => e.name === 'ACT_START');
const tasks = ev.filter((e) => e.ph === 'X' && e.pid === mpid && e.tid === mtid && e.name === 'ThreadControllerImpl::RunTask' && (!mark || e.ts >= mark.ts - 5000)).sort((a, b) => b.dur - a.dur).slice(0, nT);
const nodes = {}, samples = [], start = {};
for (const e of ev) {
  if (e.name === 'Profile' && e.pid === mpid) start[e.id] = e.args.data.startTime;
  if (e.name !== 'ProfileChunk' || e.pid !== mpid || start[e.id] === undefined) continue;
  const d = e.args.data, cp = d.cpuProfile || {}; for (const n of cp.nodes || []) nodes[n.id] = n;
  const s = cp.samples || [], dt = d.timeDeltas || [];
  for (let i = 0; i < s.length; i++) { start[e.id] += dt[i] || 0; samples.push([start[e.id], s[i]]); }
}
const key = (n) => { const c = n.callFrame; return (c.functionName || '(anónima)') + '@' + (c.url || '').split('/').pop() + ':' + (c.lineNumber + 1); };
for (const t of tasks) {
  const self = {}, incl = {}, inT = samples.filter(([ts]) => ts >= t.ts && ts <= t.ts + t.dur);
  for (const [, id] of inT) {
    let n = nodes[id]; if (!n) continue;
    self[key(n)] = (self[key(n)] || 0) + 1;
    const seen = new Set(); while (n) { const k = key(n); if (!seen.has(k)) { incl[k] = (incl[k] || 0) + 1; seen.add(k); } n = n.parent !== undefined ? nodes[n.parent] : null; }
  }
  console.log(`\n### tarea de ${(t.dur / 1000).toFixed(1)} ms: ${inT.length} muestras`);
  console.log('PROPIO: ' + Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, TOP).map(([k, v]) => v + ' ' + k).join(' | '));
  console.log('INCLUSIVO:\n  ' + Object.entries(incl).sort((a, b) => b[1] - a[1]).slice(0, TOP).map(([k, v]) => v + ' ' + k).join('\n  '));
}
