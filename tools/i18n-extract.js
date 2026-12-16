// Saca del código los textos en español que se ven en el juego, para traducirlos (ver js/i18n.js).
//   node tools/i18n-extract.js            → escribe tools/i18n-source.json (lista ordenada de textos únicos)
// Lee js/**/*.js (menos js/i18n/ y js/lib/, el código de otros, y los de SIN) e index.html. Cada texto es lo que acabará siendo un nodo de texto de la página:
//  - las cadenas ('…', "…") y las plantillas (`…${…}…`), con lo que va dentro de ${…} como {} (un hueco que cambia);
//  - las cadenas encadenadas con + ('Derrota a ' + n + ' enemigos' → «Derrota a {} enemigos»);
//  - partidas por las etiquetas HTML (<b>, <div…>…: cada trozo, un texto) y por los huecos que ponen HTML (iconos:
//    ${ic(…)}, ${emblem(…)}…, o listas: ${….map(…)}).
// Se quedan los trozos con aspecto de texto para leer (palabras, no código, rutas, colores ni CSS).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const files = [];
// (archivos sin nada que se vea: js/data/jefes-fx.js solo tiene nombres de efectos de pixelfx, 15-12-2026)
const SIN = new Set(['jefes-fx.js']);
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== 'i18n' && f !== 'lib') walk(p); } else if (/\.js$/.test(f) && !SIN.has(f)) files.push(p); } })(path.join(ROOT, 'js'));

// ---------- tokenizador de JavaScript (lo justo: comentarios, cadenas, plantillas, expresiones regulares) ----------
function tokenize(src) {
  const toks = []; let i = 0, last = '';
  const regexOk = () => !last || /[(,=:[!&|?{};+\-*%<>~^]$/.test(last) || /\b(return|typeof|case|in|of|new|delete|void|throw|else|do)$/.test(last);
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; continue; }
    if (c === '\'' || c === '"') { let j = i + 1, v = ''; while (j < src.length && src[j] !== c) { if (src[j] === '\\') { v += unesc(src[j + 1]); j += 2; } else v += src[j++]; } toks.push({ t: 'str', v }); i = j + 1; last = 'x'; continue; }
    if (c === '`') { const r = template(src, i); toks.push({ t: 'tpl', parts: r.parts }); i = r.end; last = 'x'; continue; }
    if (c === '/' && regexOk()) { let j = i + 1, cls = false; while (j < src.length && (src[j] !== '/' || cls) && src[j] !== '\n') { if (src[j] === '\\') j++; else if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; j++; } i = j + 1; while (/[a-z]/i.test(src[i] || '')) i++; last = 'x'; toks.push({ t: 'x', v: 're' }); continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (/[A-Za-z_$0-9]/.test(c)) { let j = i; while (j < src.length && /[A-Za-z_$0-9.]/.test(src[j])) j++; const w = src.slice(i, j); toks.push({ t: 'id', v: w }); last = w; i = j; continue; }
    toks.push({ t: 'p', v: c }); last = c; i++;
  }
  return toks;
}
function unesc(ch) { return { n: '\n', t: '\t', r: '', '\\': '\\', '\'': '\'', '"': '"', '`': '`' }[ch] ?? ch; }
// plantilla desde src[i] = '`': partes { s: texto } y { e: código de ${…} }
function template(src, i) {
  const parts = []; let j = i + 1, s = '';
  while (j < src.length && src[j] !== '`') {
    if (src[j] === '\\') { s += unesc(src[j + 1]); j += 2; continue; }
    if (src[j] === '$' && src[j + 1] === '{') {
      if (s) parts.push({ s }); s = '';
      let k = j + 2, depth = 1;
      while (k < src.length && depth) {
        const c = src[k];
        if (c === '\'' || c === '"') { const q = c; k++; while (k < src.length && src[k] !== q) { if (src[k] === '\\') k++; k++; } k++; continue; }
        if (c === '`') { k = template(src, k).end; continue; }
        if (c === '{') depth++; else if (c === '}') depth--;
        k++;
      }
      parts.push({ e: src.slice(j + 2, k - 1) }); j = k; continue;
    }
    s += src[j++];
  }
  if (s) parts.push({ s });
  return { parts, end: j + 1 };
}
// ¿lo de ${…} pone HTML (iconos, listas)? Entonces parte el texto en vez de ser un hueco
const HTMLY = /\b(ic|emblem|portrait|showArt|frameHtml|cardHtml|chipHtml|svgIcon|rkColsHtml|tabs?Html|setRow|setSeg|setYN|setSlider|kb)\(|\.map\(|\.join\(|<|Html\b|html\b|SVG_|\bmc\(|row\(/;
const out = new Set();
const SPLIT = '\u0000';
// un texto (con {} y SPLIT donde se parte) → sus trozos de texto de la página
function emit(s) {
  // (los atributos que se ven, también dentro del código: placeholder="Buscar personaje…", title="Rango {} de {}")
  for (const m of s.matchAll(/\b(?:placeholder|title|aria-label|alt)="([^"]+)"/g)) emit(m[1]);
  s = s.replace(/<!--[\s\S]*?-->/g, SPLIT).replace(/<[^>]*>/g, SPLIT).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
  for (let seg of s.split(SPLIT)) {
    seg = seg.replace(/\s+/g, ' ').trim();
    if (!seg || !isText(seg)) continue;
    // sin huecos sueltos en los bordes («{} enemigos» se queda; «{}» solo, no)
    out.add(seg);
  }
}
function tplText(parts) { return parts.map((p) => (p.s !== undefined ? p.s : HTMLY.test(p.e) ? SPLIT : '{}')).join(''); }
// ¿parece texto para leer?
function isText(s) {
  const bare = s.replace(/\{\}/g, ' ').trim();
  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñü]{2,}/.test(bare)) return false;
  if (/^(https?:|assets\/|js\/|css\/|data:|#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|var\(--|url\(|(repeating-)?(linear|radial|conic)-gradient\()/i.test(bare)) return false;
  if (/\.(png|webp|gif|jpe?g|json|js|css|svg|woff2?|mp3|ogg)\b/i.test(bare)) return false;
  // código (un «;» en un texto largo de palabras, como las Novedades, no)
  if (/=>|===|\(\)|\|\||&&|[{}]/.test(bare) || (/;/.test(bare) && !/[a-záéíóúñ]{2,} [a-záéíóúñ]{2,} [a-záéíóúñ]{2,}/i.test(bare))) return false;
  if (/^[.#\[]|^\([\w-]+\s*:|^\(\)|\[[\w-]+[=\]]|^[\w-]+\.[\w-]+/.test(bare)) return false; // selectores, consultas de medios (.clase, #id, [data-…], (pointer: …)); un texto entre paréntesis sí: «(cámbiala en el Entrenamiento)»
  if (/^[\w-]+:[\w\s#().,%-]+$/.test(bare) && !/\s[a-záéíóúñ]+\s/.test(bare)) return false; // CSS «prop: valor»
  // identificadores, clases y una palabra en minúsculas sin tildes: casi siempre código (junto a un hueco, separada por
  // un espacio, no: «{} personajes», «{} de {}», «{} min»)
  // (de 3 letras o más: «{} de {}» casaría con cualquier texto con « de », también con uno ya traducido)
  const word = /^\{\} [a-z]{3,}$|^[a-z]{3,} \{\}$/.test(s);
  if (/^[.#]?[a-z][\w-]*([.\s#][\w-]+)*$/.test(bare) && !/[áéíóúñ]/i.test(bare) && !/\s/.test(bare) && !word) return false;
  if (/^[a-z0-9_-]+$/.test(bare) && !word) return false;
  if (/^[\w-]+=["']/.test(bare) || /^(\d+ )?(\{\}|\d+)px\b/.test(s)) return false; // atributos (data-f="fav") y letras de lienzo («700 12px Galmuri11»)
  if (/^[A-Z0-9_]+$/.test(bare) && bare.length > 3) return false; // CONSTANTES
  if (/^\d/.test(bare) && !/[a-záéíóúñ]{3,}/i.test(bare)) return false;
  return true;
}
// una suma de operandos desde el token k: las cadenas, tal cual; lo demás, {} (o SPLIT si pone HTML). n: cuántos
function chainFrom(toks, k) {
  let s = '', n = 0;
  while (k < toks.length) {
    // el operando: hasta el siguiente + al mismo nivel o el final de la expresión
    let depth = 0; const op = [];
    while (k < toks.length) {
      const u = toks[k];
      if (u.t === 'p') { if ('([{'.includes(u.v)) depth++; else if (')]}'.includes(u.v)) { if (!depth) break; depth--; } else if (!depth && (u.v === '+' || ',;?:'.includes(u.v))) break; }
      op.push(u); k++;
    }
    if (!op.length) break;
    if (op.length === 1 && op[0].t === 'str') s += op[0].v; else if (op.length === 1 && op[0].t === 'tpl') s += tplText(op[0].parts);
    else { const code = op.map((u) => u.v || '').join(' '); s += HTMLY.test(code) ? SPLIT : '{}'; }
    n++;
    if (toks[k] && toks[k].t === 'p' && toks[k].v === '+') k++; else break;
  }
  return { s, n };
}
// dónde empieza la expresión que tiene un + en el token i (hacia atrás, hasta un ( , = : ? … al mismo nivel)
function exprStart(toks, i) {
  let j = i - 1, depth = 0;
  for (; j >= 0; j--) {
    const u = toks[j];
    if (u.t === 'p') {
      if (')]}'.includes(u.v)) depth++;
      else if ('([{'.includes(u.v)) { if (!depth) break; depth--; }
      else if (!depth && ',;=:?!&|<>'.includes(u.v)) break;
    } else if (!depth && u.t === 'id' && /^(return|case|of|in|typeof|else|const|let|var)$/.test(u.v)) break;
  }
  return j + 1;
}
function processFile(src) {
  const toks = tokenize(src), starts = new Set();
  const isPlus = (u) => u && u.t === 'p' && u.v === '+';
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    // (y las cadenas de dentro de sus ${…}: «${win ? '¡Has aguantado…' : 'Has caído en combate'}», plantillas dentro de
    // plantillas…; hasta el 30-11-2026 no se sacaban)
    if (t.t === 'tpl') { emit(tplText(t.parts)); for (const p of t.parts) if (p.e !== undefined) processFile(p.e); }
    else if (t.t === 'str') emit(t.v);
    if (t.t !== 'str' && t.t !== 'tpl') continue;
    // cadenas sumadas con +, enteras: desde el principio de la expresión, aunque empiece por algo que no es una cadena
    // («fmt(v) + ' por nivel'» → «{} por nivel»; hasta el 30-11-2026, solo desde una cadena). Y también desde una a
    // media suma si empieza una frase (mayúscula, ¡ o ¿): «(…) + 'Terreno ' + n + ' de ' + m»
    const before = isPlus(toks[i - 1]), after = isPlus(toks[i + 1]);
    if (!before && !after) continue;
    const st = before ? exprStart(toks, i - 1) : i;
    if (!starts.has(st)) { starts.add(st); const c = chainFrom(toks, st); if (c.n > 1) emit(c.s); }
    if (before && after && t.t === 'str' && /^[A-ZÁÉÍÓÚÑ¡¿]/.test(t.v) && !starts.has(i)) { starts.add(i); const c = chainFrom(toks, i); if (c.n > 1) emit(c.s); }
  }
}
for (const f of files) processFile(fs.readFileSync(f, 'utf8'));
// index.html: el texto entre etiquetas y los atributos que se ven
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
for (const m of html.matchAll(/\b(?:placeholder|title|aria-label|alt)="([^"]+)"/g)) emit(m[1]);
emit(html.replace(/<head>[\s\S]*?<\/head>/, ''));
const titleM = /<title>([^<]*)<\/title>/.exec(html); if (titleM) emit(titleM[1]);
// textos con contexto (data-ctx en la página: ver tr en js/i18n.js): iguales en español a otro que se traduce distinto.
// «serie|Naruto» es el anime (pestañas de la Colección y la Invocación, ficha), no el personaje
for (const k of ['serie|Naruto']) out.add(k);
const list = [...out].sort((a, b) => a.localeCompare(b, 'es'));
// (node tools/i18n-extract.js otro.json: la escribe en otro sitio, p. ej. para ver qué cambiaría)
const dest = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'tools', 'i18n-source.json');
fs.writeFileSync(dest, JSON.stringify(list, null, 0).replace(/","/g, '",\n"'));
console.log(list.length + ' textos → ' + path.relative(ROOT, dest) + ' (' + list.reduce((n, s) => n + s.length, 0) + ' caracteres)');
