#!/usr/bin/env node
// Anime Survivor — empaqueta pixelfx (node_modules/pixelfx, MIT: https://github.com/patch-gg/pixelfx) para el juego, que
// no tiene paso de compilación: un solo archivo clásico, js/lib/pixelfx.js, con lo que usa js/pfx.js (createFx,
// createFrame, clearFrame, composite) y los efectos de los aspectos de SS.JEFES_FX (js/data/jefes-fx.js), en
// PIXELFX.fx['categoría/nombre'] (ver abajo cómo va). Hay que volver a pasarlo al añadir o cambiar un efecto.
//
//   npm install                     (una vez: trae pixelfx y esbuild a node_modules/)
//   node tools/pack-pixelfx.mjs
//
// (15-12-2026, los ataques nuevos de los jefes)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PFX = join(RAIZ, 'node_modules', 'pixelfx');
if (!existsSync(join(PFX, 'src', 'core', 'index.js'))) { console.error('Falta node_modules/pixelfx: pasa antes «npm install»'); process.exit(1); }
const { build } = await import('esbuild');

// los efectos que se usan: los de los aspectos (se lee el archivo de datos tal cual, como lo lee el navegador)
const ctx = { window: { SS: {} } };
vm.runInNewContext(readFileSync(join(RAIZ, 'js', 'data', 'jefes-fx.js'), 'utf8'), ctx);
const ids = [...new Set(Object.values(ctx.window.SS.JEFES_FX.aspectos).map((a) => a.fx))].sort();
for (const id of ids) if (!existsSync(join(PFX, 'src', 'fx', id + '.js'))) { console.error('No existe el efecto ' + id); process.exit(1); }
// (los de Shenlong, los aspectos «shl-…», son solo suyos: ningún otro aspecto usa sus efectos; 16-12-2026, Sergio: «deben
// de ser EXCLUSIVOS suyos»)
const asp = ctx.window.SS.JEFES_FX.aspectos, suyos = new Set(Object.keys(asp).filter((k) => k.startsWith('shl-')).map((k) => asp[k].fx));
for (const k in asp) if (!k.startsWith('shl-') && suyos.has(asp[k].fx)) { console.error(`El aspecto ${k} usa ${asp[k].fx}, que es de Shenlong`); process.exit(1); }

const entrada = [
  "import { createFx, createFrame, clearFrame, composite } from 'pixelfx';",
  ...ids.map((id, i) => `import * as e${i} from 'pixelfx/fx/${id}';`),
  'self.PIXELFX = { createFx, createFrame, clearFrame, composite, fx: {',
  ...ids.map((id, i) => `  '${id}': e${i},`),
  '} };',
].join('\n');
const v = JSON.parse(readFileSync(join(PFX, 'package.json'), 'utf8')).version;
const r = await build({
  stdin: { contents: entrada, resolveDir: RAIZ, sourcefile: 'pixelfx-juego.mjs' },
  bundle: true, format: 'iife', minify: true, target: ['es2019'], write: false, legalComments: 'none',
  banner: { js: `/* pixelfx ${v} (https://github.com/patch-gg/pixelfx), empaquetado para Anime Survivor con tools/pack-pixelfx.mjs: ${ids.length} efectos.\n   MIT License. Copyright (c) 2026 Patch. Copyright (c) 2026 Hugo Duprez (Sprite Fusion, https://www.spritefusion.com/pixel-art-vfx).\n   src/core/act.js adapta Hollow Crown (https://github.com/rehan-remade/hollow-crown), Copyright (c) 2026 rehan-remade, MIT License.\n   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. */` },
});
// El archivo: la librería dentro de una función, window.PIXELFX_FN, que no se ejecuta al cargar: js/pfx.js la lleva a un
// hilo aparte (un Web Worker hecho con su código) para hornear allí sin parar la partida, o la ejecuta él mismo si no
// hay hilos (y entonces deja self.PIXELFX). Y window.PIXELFX_META: lo que hay que saber de cada efecto en este hilo (su
// tamaño, su origen, su duración, si se repite y sus opciones por defecto), sin la librería
const meta = {};
for (const id of ids) {
  const m = (await import(pathToFileURL(join(PFX, 'src', 'fx', id + '.js')).href)).meta;
  meta[id] = { size: m.size, origin: m.origin, duration: m.duration, loop: !!m.loop, options: m.options || {} };
}
const [banner, ...resto] = r.outputFiles[0].text.split('*/');
const texto = banner + '*/\nwindow.PIXELFX_FN = function () {\n' + resto.join('*/').trim() + '\n};\nwindow.PIXELFX_META = ' + JSON.stringify(meta) + ';\n';
const out = join(RAIZ, 'js', 'lib', 'pixelfx.js');
writeFileSync(out, texto);
console.log(`js/lib/pixelfx.js: ${ids.length} efectos, ${(texto.length / 1024).toFixed(0)} KB`);
