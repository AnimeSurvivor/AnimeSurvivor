// Árbol de eventos de las tareas más largas del hilo principal de una traza de traza.mjs: dónde se va cada ms
// (código, estilo, colocación, pintado…), como el panel Rendimiento de las herramientas de desarrollo
// Uso: node tools/rendimiento/arbol.mjs <traza.json> [msMínimo=2] [tareas=2] [profundidad=8]
import { readFileSync } from 'node:fs';
const ev = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const minMs = +(process.argv[3] || 2), nT = +(process.argv[4] || 2), maxDepth = +(process.argv[5] || 8);
const names = {}; for (const e of ev) if (e.ph === 'M' && e.name === 'thread_name') names[e.pid + ':' + e.tid] = e.args.name;
const counts = {}; for (const e of ev) { const k = e.pid + ':' + e.tid; if (names[k] === 'CrRendererMain') counts[k] = (counts[k] || 0) + 1; }
const main = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
const X = ev.filter((e) => e.ph === 'X' && e.dur !== undefined && e.pid + ':' + e.tid === main).sort((a, b) => a.ts - b.ts || b.dur - a.dur);
const mark = ev.find((e) => e.name === 'ACT_START');
const tops = X.filter((e) => e.name === 'ThreadControllerImpl::RunTask' && (!mark || e.ts >= mark.ts - 5000)).sort((a, b) => b.dur - a.dur).slice(0, nT).sort((a, b) => a.ts - b.ts);
const label = (e) => {
  const d = e.args && (e.args.data || e.args.beginData);
  if (e.name === 'FunctionCall' && d) return e.name + ' ' + (d.functionName || '?') + '@' + (d.url || '').split('/').pop() + ':' + d.lineNumber;
  if (e.name === 'Layout' && e.args.beginData) return e.name + ' (' + e.args.beginData.dirtyObjects + ' de ' + e.args.beginData.totalObjects + ' por colocar)';
  if (e.name === 'UpdateLayoutTree' && e.args.elementCount !== undefined) return e.name + ' (' + e.args.elementCount + ' elementos)';
  return e.name;
};
for (const t of tops) {
  console.log(`\n### tarea de ${(t.dur / 1000).toFixed(1)} ms a +${mark ? ((t.ts - mark.ts) / 1000).toFixed(0) : '?'} ms`);
  const stack = [], merged = [];
  for (const e of X.filter((e) => e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur)) {
    while (stack.length && e.ts >= stack[stack.length - 1].ts + stack[stack.length - 1].dur) stack.pop();
    const depth = stack.length; stack.push(e); if (depth > maxDepth) continue;
    const last = merged[merged.length - 1], key = depth + '|' + e.name;
    if (last && last.key === key && e.dur / 1000 < minMs) { last.sum += e.dur; last.n++; continue; }
    merged.push({ key, depth, e, sum: e.dur, n: 1 });
  }
  for (const m of merged) if (m.sum / 1000 >= minMs) console.log('  '.repeat(m.depth) + (m.sum / 1000).toFixed(1) + ' ms ' + (m.n > 1 ? '×' + m.n + ' ' + m.e.name : label(m.e)));
}
