// Junta y comprueba una traducción y escribe su diccionario para el juego (ver js/i18n.js).
//   node tools/i18n-build.js en           → lee tools/i18n/en*.json ({ "texto en español": "traducción" }, en uno o
//                                            varios trozos), lo comprueba contra tools/i18n-source.json y escribe
//                                            js/i18n/en.js
// Avisa de: textos de la lista sin traducir, textos que no están en la lista, traducciones vacías y huecos que no
// cuadran (cada {} del español tiene que estar en la traducción: {} en orden o {0}, {1}… en otro orden).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const lang = process.argv[2];
if (!/^(en|fr|pt|ja|ko|zh)$/.test(lang || '')) { console.error('uso: node tools/i18n-build.js <en|fr|pt|ja|ko|zh>'); process.exit(1); }
const NAMES = { en: 'inglés', fr: 'francés', pt: 'portugués', ja: 'japonés', ko: 'coreano', zh: 'chino simplificado' };
const source = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'i18n-source.json'), 'utf8'));
const dir = path.join(ROOT, 'tools', 'i18n');
const parts = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.startsWith(lang) && f.endsWith('.json')).sort() : [];
const all = {};
for (const f of parts) {
  let o; try { o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { console.error('JSON no válido en ' + f + ': ' + e.message); process.exit(1); }
  Object.assign(all, o);
}
const holes = (s) => (s.match(/\{\d*\}/g) || []).length;
const problems = [], missing = [], extra = [];
const known = new Set(source);
for (const k of source) {
  const v = all[k];
  if (v === undefined) { missing.push(k); continue; }
  if (typeof v !== 'string' || !v.trim()) { problems.push('vacía: ' + k); continue; }
  const a = (k.match(/\{\}/g) || []).length, b = holes(v);
  if (a !== b) problems.push('huecos (' + a + ' → ' + b + '): ' + k + '  ⇒  ' + v);
}
for (const k in all) if (!known.has(k)) extra.push(k);
const out = {};
for (const k of source) if (typeof all[k] === 'string' && all[k].trim() && (k.match(/\{\}/g) || []).length === holes(all[k])) out[k] = all[k];
const body = Object.entries(out).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
fs.mkdirSync(path.join(ROOT, 'js', 'i18n'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'js', 'i18n', lang + '.js'), `/* Anime Survivor — traducción al ${NAMES[lang]} (hecha con tools/i18n-build.js desde tools/i18n/${lang}*.json; ver js/i18n.js) */\nSS.I18N.add('${lang}', {\n${body}\n});\n`);
console.log(lang + ': ' + Object.keys(out).length + ' de ' + source.length + ' textos → js/i18n/' + lang + '.js');
// (node tools/i18n-build.js en --missing: además, todos los que faltan, como JSON { texto: "" } listo para traducir)
if (process.argv.includes('--missing')) { console.log(JSON.stringify(Object.fromEntries(missing.map((k) => [k, ''])), null, 1)); process.exit(0); }
if (missing.length) console.log('SIN TRADUCIR (' + missing.length + '):\n  ' + missing.slice(0, 40).join('\n  ') + (missing.length > 40 ? '\n  …' : ''));
if (problems.length) console.log('PROBLEMAS (' + problems.length + '):\n  ' + problems.slice(0, 40).join('\n  '));
if (extra.length) console.log('NO ESTÁN EN LA LISTA (' + extra.length + ', se ignoran):\n  ' + extra.slice(0, 15).join('\n  '));
