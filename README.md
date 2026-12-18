# Anime Survivor

Survivor roguelite de navegador con personajes de anime. Proyecto fan sin ánimo de lucro.

**Estado actual: rehaciendo los personajes desde cero, por colecciones, con los diseños nuevos** (pixel art de PixelLab
animado en las 8 direcciones). De momento hay **ciento ochenta personajes**, treinta por colección (desde el 14-12-2026,
cuando llegaron diez más de cada anime: ver **Los 60 nuevos de la Colección (14-12-2026)**). Hasta entonces eran ciento
veinte, veinte por colección (desde el 03-12-2026,
cuando llegaron diez más de Dragon Ball, diez más de Jujutsu Kaisen y los veinte primeros de Black Clover y de Hunter x
Hunter: ver **Nuevos de la Colección de Dragon Ball**, **Nuevos de la Colección de Jujutsu Kaisen**, **Personajes de
PixelLab (Colección de Black Clover)** y **Personajes de PixelLab (Colección de Hunter x Hunter)**). Hasta entonces
eran sesenta: veinte de Naruto, **Naruto** (el personaje inicial
de todas las cuentas), **Sakura**, **Sasuke**, **Jiraiya**, **Tsunade**, **Pain**, **Itachi**, **Minato**, **Hashirama**
y **Madara** (ver **Personajes de PixelLab**) y, desde el 28-11-2026, **Shikamaru**, **Chōji**, **Ino**, **Kiba**,
**Shino**, **Hinata**, **Sai**, **Yamato**, **Hiruzen** y **Orochimaru** (ver **Nuevos de la Colección de Naruto**); veinte de One Piece, **Zoro**, **Usopp**, **Sanji**, **Robin**, **Nami**,
**Luffy**, **Jimbei**, **Franky**, **Brook** y **Chopper** (ver **Personajes de PixelLab (Colección de One Piece)**) y,
desde el 28-11-2026, **Buggy**, **Crocodile**, **Kid**, **Law**, **Hancock**, **Mihawk**, **Sabo**, **Katakuri**,
**Roger** y **Shanks** (ver **Nuevos de la Colección de One Piece**); diez de Dragon Ball, **Yamcha**, **Chaoz**, **Krilin**, **Ten Shin Han**, **Roshi**, **Piccolo**, **Gohan**,
**Trunks**, **Goku** y **Vegeta** (ver **Personajes de PixelLab (Colección de Dragon Ball)**), y diez de Jujutsu
Kaisen, **Panda**, **Nobara**, **Megumi**, **Nanami**, **Toji**, **Geto**, **Yuta**, **Yuji**, **Sukuna** y **Gojo**
(ver **Personajes de PixelLab (Colección de Jujutsu Kaisen)**); y veinte jefes de las grietas: **Kurama** y, desde el
28-11-2026, los otros nueve bijū de Naruto y diez bestias de One Piece (ver **Nuevos jefes de las grietas**, junto a
Kurama en **Jefes de las grietas**). Los 70 anteriores (con sus
ilustraciones en alta resolución) se retiraron el 16-11-2026: sus hojas, sus ilustraciones originales, sus retratos,
sus fichas y sus secciones de este README están en `_retirado/personajes-anteriores-a-pixellab/` (con cómo recuperar
uno en su `README-personajes.md`); los que vuelven con diseño nuevo conservan los datos de su ficha de antes (nombre,
rareza, estadísticas y descripción; su clan, hasta el 02-12-2026). En este documento aún se citan algunos retirados
como ejemplo de cómo funcionaba algo: están en esa carpeta.
Los personajes se consiguen abriendo las **cajas de su anime en la Tienda** (desde el 01-12-2026; antes, en el banner
de Invocación de su anime: ver **Tienda**). Hoy tienen personajes las de Naruto, One Piece, Dragon Ball y Jujutsu Kaisen;
las de Black Clover y Hunter x Hunter salen como «Próximamente». De momento, los
enemigos son esos mismos personajes (todos menos el que se juega: ver **Enemigos**, en **La partida**).
Las técnicas (del jugador y de los enemigos) tienen ya su mecánica, a la espera de sus diseños (ver **Perfiles de
ataque**). Aún no hay jefes (salvo el jefe final y los de las grietas). La partida va por tiempo: ver **La partida**, más abajo.
Lo retirado está guardado en `_retirado/`: el primer reinicio (código, sprites, ilustraciones y hojas de poses) en
`antes-de-reiniciar-personajes/`, y las dos versiones de Naruto que se probaron después en `naruto-hoja-1/` y `naruto-hoja-2/`
(su hoja, su ficha y el código con sus efectos de polvo y Rasengan), y la siguiente, con las mismas hojas por animación
que el resto, en `naruto-antes-de-8-direcciones/`, la de ChatGPT con vistas en 8 direcciones, en `naruto-vistas-chatgpt/`,
y la primera exportación de PixelLab (con levitar), en `naruto-pixellab-levitar/`. Los otros 70 personajes, en
`personajes-anteriores-a-pixellab/`.
El Naruto actual es pixel art de PixelLab animado en las 8 direcciones (ver **Naruto**); desde el 04-12-2026, con el
diseño arreglado que llegó ese día junto a los de otros doce personajes (ver **Diseños arreglados (04-12-2026)**; sus
diseños anteriores, en `disenos-anteriores-2026-12-04/`). La versión de la partida por rondas (con el mapa de territorios y la pantalla de jutsus
iniciales) está en `antes-de-partida-por-tiempo/`. Los terrenos también se rehacen desde cero: los anteriores (el campo
de entrenamiento y el claro del bosque, con sus imágenes y recortes, y los escenarios de pixel art de los territorios y
las grietas) están en `terrenos/`, y el terreno de cada escenario hecho a partir de su ilustración (con
`js/data/terrain.js` y `tools/pack-terrain.ps1`), de antes de que todos los mapas tuvieran el mismo terreno generado
(02-12-2026), en `terreno-antes-de-mapas-procedurales/`; y el primer dibujo de ese terreno generado (dos materiales de 4
tonos, mesetas de roca, charcos dibujados por código y sus brillos), cambiado ese mismo día por el de las referencias
del usuario, en `terreno-procedural-antes-de-referencias/`; y ese terreno con formas curvas (mesetas de borde de
ruido, charcos ovalados, caminos ondulados, la arena redonda), de antes de que el mundo fuera cuadrado, en
`terreno-curvo/`; y las 6 manchas planas redondeadas de Namek, en `manchas-planas-namek/`.
Lo que se quitó en la **limpieza del 02-12-2026** (mecánicas, opciones, sonidos, iconos y estilos que ya no se usaban, la
aldea de Konoha, el clima…) está en `limpieza-2026-12-02/`: una copia de todo tal como estaba antes (código, `index.html`,
herramientas, este README, las hojas de los personajes, iconos de pickups…).

## Tienda: cajas y llaves

Desde el 01-12-2026 **los personajes salen de cajas**, al estilo de las de Counter-Strike. La Invocación (un banner por
anime que se pagaba con tickets, con su sobre, sus placas de rareza y su altar) y los tickets **se quitaron del juego**
a petición del usuario: su código, sus estilos, sus imágenes y sus herramientas están en `_retirado/invocacion/` (con un
`LEEME.txt`). Lo que este README cuenta más abajo de la Invocación y de los tickets es cómo era hasta entonces.

- **Datos** (`js/data/shop.js`):
  - **Cajas** (`SS.BOXES`): cuatro por anime, una de cada categoría, con la probabilidad de cada rareza (Común, Raro,
    Épico, Legendario, Único):

    | Caja | Se abre con | Común | Raro | Épico | Legendario | Único |
    |---|---|---|---|---|---|---|
    | Caja común | Llave normal | 39 % | 30 % | 25 % | 5 % | 1 % |
    | Caja rara | Llave rara | 20 % | 39 % | 30 % | 10 % | 1 % |
    | Caja legendaria | Llave legendaria | 10 % | 20 % | 30 % | 39 % | 1 % |
    | Caja única | Llave única | — | — | — | — | 100 % |

    Cada caja da siempre un personaje **de su anime**: primero se sortea la rareza y luego, entre los de esa rareza, uno
    cualquiera, todos con la misma probabilidad (`SS.boxRoll`). **Si un anime no tiene personajes de alguna rareza**
    (hasta el 18-12-2026 One Piece no tenía Comunes ni Raros; desde entonces todos los animes tienen de todas, ver
    **Rarezas repartidas**), lo de esa rareza pasa a la más cercana que sí tenga: la de debajo o, si no
    hay, la de encima (`SS.boxOdds`). Así una caja nunca da más Legendarios o Únicos de lo que dice, salvo que no haya
    nada por debajo.
    **Rarezas repartidas** (18-12-2026, Sergio: «las categorías de los personajes tienen que estar más o menos repartidas
    en todas las categorías y debe haber menos únicos que de todas las demás»): 40 Comunes, 40 Raros, 40 Épicos,
    40 Legendarios y 20 Únicos (Naruto 6/7/6/7/4, One Piece 6/6/8/7/3, Dragon Ball 8/6/6/6/4, Jujutsu Kaisen 6/7/7/7/3,
    Black Clover 7/7/6/7/3, Hunter x Hunter 7/7/7/6/3). Elegido por Claude quién baja: de Único a Legendario, Pain,
    Itachi, Minato, Hashirama, Cell, Akainu y Yami; de Legendario a Épico, Tsunade, Hiruzen, Orochimaru, Kakashi, Guy,
    Jinbe, Crocodile, Kid, Law, Hancock, Sabo, Kuma, Doflamingo, Androide 17, Uraume y Razor; de Épico a Raro, Yamato,
    Neji, Rock Lee, Franky, Robin, Pica, Trebol, Diamante, Roshi, Gakuganji, Mei Mei, Charlotte, Knov, Machi y Nobunaga;
    de Épico a Común, Usopp, Nami, Chopper, Brook y Buggy; de Raro a Común, Tenten, Kiba, Choji, Ino, Perona, Zarbon,
    Recoome, Nappa, Mechamaru, Mai, Henry, Leopold, Shalnark, Shizuku y Knuckle. Su vida pasa al tramo de su nueva
    rareza (en la mitad de arriba) y su Ataque y su Ataque Mágico, en proporción a la media de la nueva. La Tienda, la ventana de contenido y la ficha de cada personaje enseñan siempre estas
    probabilidades de verdad. (La común fue 39 / 30 / 20 / 10 / 1 hasta que el usuario la cambió el mismo 01-12-2026.)
  - **Repetidos**: un personaje que ya se tenía se convierte en ShuriKoins (`SS.DUPE_RYO`, los mismos que en la
    Invocación): Común 300, Raro 700, Épico 1.500, Legendario 4.000 y Único 10.000.
  - **Llaves** (`SS.KEYS`): **normal** (esmeralda), **rara** (cristal azul), **legendaria** (trébol dorado) y **única**
    (energía carmesí). Cada caja se abre con la suya y **la llave se gasta al abrirla**. Las cajas no se guardan ni se
    compran: están **siempre en la Tienda**, listas para abrirse mientras se tenga su llave. **Las llaves no se venden**
    (unas horas del 01-12-2026 se compraron con ShuriKoins: normal 800, rara 2.000, legendaria 5.000; el usuario lo
    quitó). Se consiguen:
    - **Cayendo en la partida** (`SS.KEY_DROPS` y `SS.keyDrop` en `js/data/shop.js`; `rollKey`, `dropKey` y el caso
      `key` de `collect` en `js/game.js`). Cada fuente hace **una tirada** (como mucho una llave), mirando de la más
      valiosa a la menos:

      | Fuente | Normal | Rara | Legendaria | Única | Por partida de 30 min |
      |---|---|---|---|---|---|
      | Jefe de grieta, al caer | — | **siempre** | 2 % | 0,15 % | ~11 |
      | Jefe del mapa, al caer | 15 % | 4 % | 1 % | 0,05 % | ~9 |
      | Cofre maldito, al abrirse | 40 % | 15 % | 4 % | 0,3 % | ~3 |
      | Cofre normal, al romperse | 3 % | 0,8 % | 0,1 % | — | ~20 |
      | Enemigo élite, al caer | 1 % | 0,2 % | — | — | ~60 |

      De media, una partida entera de 30 minutos da **~6,5 normales, ~2 raras, ~0,45 legendarias y ~0,03 únicas** (una
      cada ~33 partidas enteras) y una de 10 minutos, ~2 normales, ~0,6 raras y ~0,13 legendarias. Los enemigos normales
      no sueltan llaves. Son una recomendación de Claude (el usuario pidió un porcentaje «muy pequeño» para la única y
      que le recomendara el resto): se cambian en `SS.KEY_DROPS`.
      **Los jefes de las grietas sueltan siempre una llave rara** (16-12-2026, Sergio: «que los bosses de grieta den
      siempre una llave rara»; `SS.KEY_SIEMPRE`, que `rollKey` tira antes de su tirada): además, a veces, una legendaria
      o una única, como antes, y ya no sueltan normales (antes: normal 25 %, rara 8 %). Así, una partida entera da unas
      ~4 normales y ~12 raras; las medias de arriba son de antes.
      La llave cae como los demás objetos, con su icono a 20 px del juego, un halo de su color que late y un destello
      (`KEY_ART`, `keyHalo`, `drawPick`); la atrae el personaje desde un 60 % más lejos que el resto, y mientras no viene
      hacia él, una flecha de su color en el borde de la pantalla la señala. Al cogerla: «+1 Llave …» a la derecha
      (`UI.keyFlash`), un anillo de su color y el sonido `keyGet`. El recuadro del botín del HUD lleva cada llave
      ganada en la partida con cuántas, y el resultado, una píldora por tipo. Se guardan al terminar (`stats.keys`,
      `res.keys`, `Save.applyRun`).
    - **Llegando al minuto 30 de una partida**: siempre **una llave única** (`summonFinal` en `js/game.js`, que la suma
      a `stats.keys`; ver **La partida**).
    - **En las misiones y los logros** (desde el 17-12-2026, `SS.MIS_RANGOS` en `js/data/misiones.js`; ver **Misiones
      y logros**): misiones diarias y semanales de rango C, 1 normal; B, 2 normales; A, 1 rara; S, 1 legendaria; logros
      A, 1 rara, y S, 1 legendaria; más los premios de las rachas, los hitos de la semana y la misión especial.
    - Toda cuenta nueva empieza con **3 llaves normales** (antes, 5 tickets).
    - Qué llaves da cada misión y cada logro y la llave inicial son decisiones de diseño de Claude (el usuario pidió
      que las misiones y los logros dieran llaves; siguen dando también sus ShuriKoins): se cambian en
      `js/data/misiones.js` y `fresh` en `js/save.js`.
- **Guardado** (`js/save.js`): `d.keys` (`{ normal, rara, legendaria, unica }`). `Save.openBox(anime,
  caja)` (gasta la llave, sortea, marca el personaje como conseguido o suma los ShuriKoins del repetido, cuenta la caja
  en `stats.pulls` y en las misiones «Abre N cajas en la Tienda») y `Save.addKeys({ llave: n })`. **Cuentas de antes**
  (`migrate`): los tickets que tenían pasan a ser **llaves normales, una por ticket** (un ticket era una tirada y una
  llave normal es una caja: nadie pierde tiradas); se quitan `tickets` y `stats.ticketsFound`, las misiones «Encuentra
  N tickets» se retiran, las de invocaciones pasan a ser de cajas y el premio en tickets de las ofertas del día pasa a
  ser el de llaves de su rango.
- **La pantalla** (`SCREENS.shop` en `js/ui.js`; estilos en «TIENDA» al final de `css/style.css`), con el aspecto del
  resto de la web (recuadros de pixel art translúcidos, esquinas en escalón, letra Galmuri):
  - **Tus llaves**: las cuatro, cada una con su dibujo, su nombre y cuántas tienes. (Unas horas llevaron el botón
    Comprar con su precio, y la única, «Llega al minuto 30 de una partida»: el usuario quitó las dos cosas.)
  - **Filtros**: por **anime** (las pestañas de la Colección, con cuántos personajes tienes de cada uno; «Todos» por
    defecto) y por **categoría** (chips: Todas, Común, Rara, Legendaria, Única). Se recuerdan mientras el juego está
    abierto.
  - **Las cajas, ordenadas por anime y categoría**: una sección por anime (su emblema, su nombre y «Tienes X de Y») con
    sus cuatro cajas en fila (dos por fila en paneles estrechos y en móvil). Cada caja es una tarjeta con el marco, la
    luz y la franja de abajo del color de su categoría: su dibujo, que **flota** (cada categoría a su ritmo) y sube un
    poco con el ratón encima; su nombre; una **barra con la probabilidad de cada rareza** (un tramo de su color) con
    sus cifras debajo; la llave que la abre y cuántas tienes; y los botones **Contenido** y **Abrir** (sin la llave,
    «**Sin llave**», apagado: al tocarlo avisa «Necesitas una [llave]»). **Abrir varias** (desde la noche del
    02-12-2026): con 10 llaves o más de esa caja, en vez de «Abrir» salen **x1**, **x10** y, con 100 o más, **x100**
    (en la ventana de Contenido, «Abrir x1», «Abrir x10», «Abrir x100»), que abren tantas de golpe (`Save.openBoxes`,
    que se guarda una sola vez). En la ventana de Contenido son **botones normales, del tamaño de «Cerrar»** (la
    llave a 16 px), en su misma fila a la derecha; en móvil (fila de menos de 470 px) dicen solo «x1», «x10» y
    «x100» con la llave, para que quepan los cuatro en una fila (a 320 px, «Cerrar» va en una y los tres en otra).
    La misma noche fueron antes grandes (como el «Abrir» suelto): primero en un grupo que **se salía de la ventana** y
    luego en su propia fila a todo el ancho, **demasiado grandes**.
    **Los botones de abrir** (tarjetas, ventana de Contenido y final de la apertura: «Abrir», «x1», «x10», «x100»,
    «Abrir otra») tienen **diseño propio** desde el 02-12-2026: verde esmeralda más oscuro en dos tonos (la mitad de
    arriba más clara), luz arriba y sombra abajo por dentro, borde y sombra verde casi negro y **letras blancas** con
    sombra dura (2 px en los grandes, 1 en los normales); antes, el verde claro de `.btn.green` con letras verde oscuro.
    **Su llave, sin brillo** (esa noche llevó un rato un halo claro, marcado y luego difuminado: no gustó) y **centrada
    con el texto por su contorno** (desde el 03-12-2026; ver **Texto centrado en los botones**, en Tipografía): a la
    altura de las letras y a **6 px** de ellas (12 en los grandes; `.bx-open img, .co-btns .btn img` le quitan su píxel
    transparente de cada lado). Antes se bajaba 2-3 px para centrar su centro de masa y quedaba colgando por debajo del
    texto. **Tarjetas estrechas** (fila de botones de menos de 200 px, `@container bxb`): «x1» y «x10» arriba y «x100»
    debajo a todo el ancho, cada uno con la llave al lado del texto; hasta el 03-12-2026, la llave bajaba encima del
    texto en el que no cabía (a veces solo en uno de los tres) y «x100» tocaba los bordes.
    Black Clover y Hunter x Hunter, aún sin personajes, enseñan sus cajas en gris con «Próximamente».
  - **Contenido** (también al tocar la caja): una ventana con la caja, la llave que la abre y cuántas tienes, y cada
    rareza que puede salir (su probabilidad y la de cada personaje) con sus personajes (su foto, en gris los que aún no
    tienes y con ✓ los que sí), lo que dan los repetidos y el botón de abrir.
  - Se llega desde el menú principal (**Tienda**, que dice cuántas llaves tienes; su icono, `assets/ui/menu/shop.png`,
    es la caja legendaria de Naruto), desde la **píldora de llaves** de la barra superior (con cada tipo de llave que
    tienes y cuántas), y desde la ficha de un personaje que falta en la Colección («Consíguelo en las cajas de X en la
    Tienda», con su probabilidad en cada caja, e «Ir a la Tienda»; en su tarjeta, el botón «Conseguir»), que abre la
    Tienda filtrada por su anime.
- **La apertura** (`js/tienda.js`, `SS.Cajas.play`; `#case-anim` en `index.html`), siguiendo el vídeo de referencia
  del usuario (una ruleta de objetos que frena bajo una marca y luego el objeto en grande), **épica, luminosa y
  sencilla**, a pantalla completa sobre un velo morado de pixel art:
  1. **La caja** (1,65 s): aparece grande en el centro con un halo y rayos que giran del color de su categoría; **su
     llave entra** desde abajo hasta la cerradura, **gira**, la caja **tiembla** cada vez más y **estalla en un
     destello blanco**.
  2. **La ruleta** (4,8 s; 5,6 hasta la noche del 02-12-2026, se veía algo lenta): una ventana de pixel art con una tira de 54 personajes de ese anime (sorteados con las
     probabilidades de la caja, con el que ha tocado ya colocado), cada uno en su recuadro con la franja y la luz de su
     rareza, que pasa **a toda velocidad** por debajo de la **marca dorada** del centro (con un triángulo de píxeles
     arriba y abajo, y un foco detrás) y **frena poco a poco** hasta pararse en el que ha tocado, en un punto al azar de
     su recuadro. Suena un clic cada vez que un personaje cruza la marca. Al pararse, el suyo sube y brilla con su color
     y los demás se apagan; en Legendario y Único, además, la pantalla tiembla.
  3. **El premio**: el personaje en grande en el centro, en reposo (hasta el 02-12-2026 lo celebraba con su animación
     de celebración, que se quitó) sobre un círculo de luz, con una columna de luz, rayos que giran y destellos del
     color de su rareza; a la izquierda,
     su anime, **su nombre**, su rareza y «¡Nuevo ninja!» (pirata, guerrero, hechicero…) o «Repetido · +N ShuriKoins»;
     a la derecha, un recuadro con la caja, **la probabilidad que tenía de salir él** y su rareza y las llaves que te
     quedan; debajo, **Abrir otra** (si te queda otra llave de esa caja; con 10 o más, **Abrir x1**, **Abrir x10** y,
     con 100, **Abrir x100**) y **Volver a la Tienda**. En móvil, todo en una columna.
  - **Varias a la vez** (x10, x100): la misma apertura, con «x10» o «x100» en el título; la ruleta frena en **el mejor
    personaje que ha salido** (el de más rareza; entre iguales, uno nuevo) y el final es otro: el anime, la caja con
    cuántas, cuántos han salido de cada rareza, cuántos son nuevos, los ShuriKoins de los repetidos y las llaves que
    quedan, y una **cuadrícula** con lo que ha salido: **todos, uno a uno, aunque se repitan** (con x100, 100 tarjetas,
    con barra para bajar), y **los repetidos de cada personaje, siempre seguidos**, salieran cuando salieran en la tirada
    (el nuevo, el primero de los suyos); los personajes, de más a menos rareza, los nuevos primero y luego los que más
    han salido. Con **Ajustes → Gráficos → «Agrupar repetidos en la invocación»** (`settings.groupDupes`, apagado de
    serie), en el mismo orden, cada personaje sale una sola vez con las veces que ha salido («x5»). (Hasta la noche del 08-12-2026 no había ajuste: con 10, uno a uno;
    con 100, siempre agrupados.) «Nuevo» en los nuevos; van apareciendo uno tras otro. Debajo, los mismos botones.
  - Tocar la pantalla (o Espacio, Intro, Esc) salta a la parte siguiente; Esc, en el premio, cierra. El sorteo se hace
    antes de empezar (`Save.openBoxes`): saltar no cambia nada.
  - **Fluidez** (noche del 02-12-2026): la tira la mueve el compositor del navegador (Web Animations, con la frenada
    como curva de Bézier), así que va a la frecuencia de la pantalla aunque el hilo principal esté ocupado; antes se
    movía cada fotograma con una variable CSS que obligaba a recalcular el estilo de los 54 personajes. Los dibujos de
    la ruleta se preparan mientras se abre la caja (seis por fotograma, como mucho), nada se anima con filtros (la caja
    al estallar, los personajes que se apagan al pararse, el premio al salir), los rayos de detrás son una capa tres
    veces más pequeña, no se dibujan los personajes animados que quedan tapados y la Tienda de debajo se rehace al
    cerrar, no al empezar (daba un tirón de más de 100 ms al abrir). Medido: ningún fotograma de más de 50 ms en toda
    la apertura y, en el peor, unos 8 ms de JavaScript.
  - Sonidos nuevos en `js/audio.js`: `tick` (cada personaje que cruza la marca), `unlock` (la llave gira), `burst` (la
    caja estalla) y `keyGet` (conseguir llaves: el arpegio que era el de coger un ticket).
  - Mientras está abierta, el fondo animado del menú se queda quieto (`UI.holdBg`).
- **Dibujos** (`assets/tienda/`, hechos con `tools/pack-tienda.ps1` a partir de los del usuario, en
  `Desktop\ANIME SURVIVOR\INVOCACIÓN\ANIMACIÓN CAJAS\`: `Cajas\<anime>\` y `Llaves\`): cada dibujo se recorta a lo que se
  ve y se reduce con suavizado de calidad. `cajas/<anime>-<comun|rara|legendaria|unica>.png` (480 px de lado mayor,
  para la apertura), `cajas/mini/…` (240 px, para las tarjetas), `llaves/<normal|rara|legendaria|unica>.png` (360 px) y
  sus iconos de 128 px (`-icono.png`, los `k_<llave>` de `SS.Icons`), y el icono del menú, `assets/ui/menu/shop.png`.
  Para cambiar un dibujo, se pone el nuevo en esa carpeta y se vuelve a ejecutar
  `powershell -NoProfile -ExecutionPolicy Bypass -File tools\pack-tienda.ps1`.
- **Traducciones**: todos los textos nuevos, en los seis idiomas (`tools/i18n/<idioma>.part101.json`): Shop, Boutique,
  Loja, ショップ, 상점, 商店; cajas: Box, Caisse, Caixa, ボックス, 박스, 箱 (distintas de los cofres de la partida); llaves:
  Key, Clé, Chave, キー, 열쇠, 钥匙.

## Habilidad pasiva de cada personaje

Desde el 09-12-2026 **cada personaje tiene una habilidad pasiva única** (la lista del usuario: nombre, descripción corta y
números), en `js/data/pasivas.js` (`SS.PASIVAS[id] = { name, desc, fx }`). Funciona sola desde el principio de la
partida: sin botón, sin efectos visuales, sin niveles y sin ocupar sitio entre las técnicas ni entre las pasivas de subir
de nivel. Se ve en la ficha de la Colección (bajo sus tipos) y en la pausa («Pasiva del personaje»).

- Cada efecto (`fx`) dice qué mejora (`k`: daño, daño crítico, crítico, velocidad de lanzamiento, área, alcance,
  duración, atracción, velocidad, vida, experiencia, imán, curación, regeneración, esquiva, menos daño recibido, menos
  retroceso, menos duración de lo malo, volver a la vida una vez, ShuriKoins, suerte) y cuándo (filtros: tipo del ataque,
  tipo de ataque, daño continuo, control, vida del personaje, segundos sin recibir daño, cómo está el enemigo, su tipo…).
  El formato completo, al principio del archivo.
- Los aplica `js/game.js` (sección HABILIDAD PASIVA DEL PERSONAJE): lo fijo en `recalc`; el daño al golpear (`pasDmg`,
  `pasCritDmg`); la velocidad de lanzamiento, el área, el alcance (`PAS_RANGE`: qué distancia es el alcance de cada tipo
  de ataque) y la duración al lanzar cada técnica (`pasCast`, desde `SS.Weapons` en `js/attacks.js`); lo demás en
  `hurtPlayer`, `heal`, `burnPlayer`, `killEnemy`, `rollKey` y `endRun`. Todos los % multiplican: +25 % de daño = ×1,25.
- «Cercanos» y «lejanos»: `SS.PAS_NEAR` (90 px) y `SS.PAS_FAR` (150 px). Ninguna usa el retroceso: ningún ataque empuja
  desde el 02-12-2026 (las de Zora, Nobara, Pain, Hisoka y Yuki, que no hacían nada, se cambiaron el mismo día).

## Voluntades y Sellos de Voluntad

Desde el 09-12-2026 (el sistema que propuso el usuario, con sus valores y sus reglas) **cada personaje tiene una
voluntad**: su mentalidad y su forma de combatir, que **sube una estadística y baja otra**. Datos en
`js/data/voluntades.js`.

- **42 voluntades y una neutra (Equilibrio)**, válidas para cualquier personaje (`SS.VOLUNTADES`): desde las
  **Voluntades 2.0** (11-12-2026, a petición, al llegar el Ataque Mágico), todas las combinaciones de las siete
  estadísticas, seis que suben cada una y seis que la bajan (`SS.willFind(sube, baja)`: la tabla de combinaciones del
  usuario). Hasta entonces eran 18 y la neutra, con el Daño; las 19 conservan su id y las que movían el Daño ahora mueven
  el Ataque. Cuánto (`SS.WILL_STATS`): vida, Ataque y Ataque Mágico ±10 %, velocidad ±5 puntos, armadura ±1,
  regeneración ±20 %, crítico ±3 puntos.
- **Voluntad innata** de cada personaje (`SS.WILL_INNATE`): desde el 11-12-2026, la de la tabla del usuario, que tiene en
  cuenta si es más físico o más mágico (antes las había elegido Claude). Secre Swallowtail, en su tabla, es Nero.
- **Innata, adquirida y activa** (Voluntades 2.0): la innata no se pierde nunca; la **adquirida** es la última despertada
  con un sello (`d.chars[id].will`, `SS.willAdq`); la **activa**, la única que mueve sus estadísticas, es la adquirida
  salvo que haya vuelto a la innata (`d.chars[id].willInn`, `SS.willOf`). Entre la innata y la adquirida se cambia
  **gratis** (`Save.useWill`); despertar otra gasta un sello, sustituye a la adquirida y pasa a ser la activa
  (`Save.setWill`). Las dos, solo fuera de las partidas. Las cuentas de antes: la que despertaron con un sello pasa a ser
  su adquirida, y sigue activa.
- Va sobre sus **estadísticas permanentes con el rango** (`SS.willBase`), y lo demás de la partida (Entrenamiento,
  pasivas, habilidad pasiva, técnicas pasivas como Frenesí o Concentración) encima: `recalc` en `js/game.js`. El crítico
  no pasa del 100 % y nada baja de 0. No se puede elegir una cuya penalización no haría nada (`SS.willBlocked`: hoy, las
  seis que quitan armadura a los 8 personajes sin armadura).
- **Sello de Voluntad**: un consumible universal (`d.sellos`) que cambia una vez la voluntad de un personaje por la que se
  elija, sin azar. Se vende en la **Tienda**, debajo de «Tus llaves» (`SS.SELLOS`: suelto, 1.200 ShuriKoins; pack de
  tres, 3.000). Precios orientativos.
- Se ve y se cambia en la **ficha de la Colección** (bajo el rango): la activa, y debajo la innata y la adquirida, que
  se activan con un toque, y «✦ Cambiar voluntad», con una ventana que agrupa las 43 por la estadística que suben y
  enseña cómo quedan sus estadísticas antes de confirmar (en verde la que sube, en rojo la que baja; `willDialog` en
  `js/ui.js`). No se cambia en partida; en la pausa se ve la que lleva.
- Dibujos del usuario en `assets/tienda/voluntad/`: `voluntad.png` (el emblema), `sello.png` (el sello) y
  `sellos-x3.png` (el pack), con sus iconos `*-icono.png` (`v_voluntad`, `v_sello`, `v_pack` en `js/sprites/icons.js`).

## Pergaminos de Técnicas

Desde el 10-12-2026 (el sistema que propuso el usuario, inspirado en las MT de Pokémon) un personaje puede **aprender para
siempre una técnica que no es de su tipo** con un Pergamino de Técnicas, sin cambiar sus tipos, estadísticas, pasiva ni
resistencias. Datos en `js/data/pergaminos.js`.

- **Cada pergamino** (`SS.PERGAMINOS`): id (`PT-001`…), la técnica que enseña (id de `SS.JUTSU`) y sus personajes
  compatibles. El nombre, el tipo, el dibujo y el precio salen solos (los de la técnica, el del tipo y `SS.PERG_PRECIO`)
  y se pueden cambiar en su línea. Para añadir uno basta una línea; la lógica no cambia.
- **70 pergaminos**: los 15 primeros (`PT-001`…`PT-015`, técnicas que los personajes usan en su anime) y 55 más
  (`PT-016`…`PT-070`, 5 por tipo, de la segunda lista del usuario: técnicas que se parecen a sus poderes, armas,
  personalidad o forma de pelear aunque no las usen en su anime). La segunda lista también amplió los compatibles de
  los 15 primeros.
- **Precio**: todos 3.600 ShuriKoins (`SS.PERG_PRECIO`). Sin rarezas (las hubo unas horas, a petición se quitaron).
- **Tienda de 24 horas** (`SS.pergHoy`): cada día vende `SS.PERG_DIARIOS` (8) pergaminos al azar, con la fecha como
  semilla: son los mismos todo el día y cambian a medianoche (hora del dispositivo, como las misiones diarias), con una
  cuenta atrás en la Tienda. Solo se compran los del día (`Save.buyPerg`); los que ya tienes se usan cuando quieras.
- **La técnica no cambia**: su tipo, sus efectividades, sus estadísticas, su diseño y sus 5 niveles son los suyos.
- **Regla** (`SS.jutsuFits` en `js/data/tipos.js`): un personaje puede usar una técnica si es de uno de sus tipos
  (`SS.jutsuFitsTipo`) o si la ha aprendido con un pergamino (`d.chars[id].tecnicas`, que lee `SS.learnedOf` de
  `js/save.js`). Así sale en las cartas al subir de nivel, en el Movimiento Inicial, en el Segundo movimiento, en el
  Fūinjutsu y en «Habilidades disponibles». Los compatibles que ya la usan por su tipo no lo necesitan (`SS.pergChars`).
- **Tienda → «Técnicas»**: vistas Tienda (los del día) e Inventario, la ventana de cada pergamino
  (`pergInfo`) y la de usarlo (`pergUse`: se elige a quién y se confirma). Se guardan en la cuenta (`d.pergaminos`).
- **Usar uno** (`Save.usePerg`): solo fuera de las partidas, con uno en el inventario, en un personaje tuyo, compatible y
  que aún no la use. Gasta uno y la añade a `d.chars[id].tecnicas`.
- **Ficha de la Colección**: «Técnicas de pergamino» (`colPergHtml`), con las aprendidas y las que faltan (usar o ir a la
  Tienda); en «Habilidades disponibles», las aprendidas llevan un pergamino pequeño en la esquina.
- Dibujos del usuario, uno por tipo, en `assets/tienda/pergaminos/<tipo>.png` (192 px). El marco de la tarjeta es del
  color del tipo.

## Desafío semanal

Desde el 10-12-2026 (a petición del usuario, con la ventana de otro juego como ejemplo) hay un **Desafío semanal**:
todos juegan la misma partida durante la semana. Datos en `js/data/desafio.js`.

- **Qué se juega** (`SS.desafioSemana()`): un personaje prestado, sin mejoras (sin entrenamiento, sin pasivas compradas,
  sin objetos y solo con su técnica de inicio; conserva su pasiva única y su voluntad, que son suyas), un mapa que no
  cambia en toda la partida, un clima y una regla. Sale de la semana (lunes a las 00:00, hora del dispositivo), así que
  es la misma para todos sin servidor: el personaje, por sorteo con la semana como semilla (nunca el de la semana
  anterior); el mapa, el clima y la regla, rotando.
- **Climas** (`SS.CLIMAS`): Tormenta de arena (Tierra, Normal), Ola de calor (Fuego, Luz), Tormenta eléctrica
  (Eléctrico, Viento), Diluvio (Agua, Natural) y Eclipse (Oscuro, Fantasmal, Psíquico). Los golpes de esos tipos, los
  del jugador y los de los enemigos, hacen un 30 % más de daño, y los demás, un 20 % menos (`SS.CLIMA_MUL`,
  `SS.climaMul`).
- **Reglas** (`SS.REGLAS`): Sin objetos (los jefes de las grietas dan una bolsa de ShuriKoins en vez de una habilidad
  especial), Horda (+50 % de enemigos), Noche cerrada (mapa a oscuras), Sin curación, Enemigos veloces (+25 % de
  velocidad), Cañón de cristal (+50 % de daño, mitad de vida) y Élites (el triple de élites).
- **Premio** (`SS.DESAFIO`): aguantar 10 minutos (`meta`, 600 s) da **10 llaves legendarias** (`premio`), una vez por
  semana (`Save.desafioPremio`). La partida sigue después de la meta.
- **Un intento por semana**: se gasta al empezar (`Save.desafioEmpezar`), aunque se abandone la partida o se cierre el
  juego. Se guarda en la cuenta (`d.desafio`: semana, intento, premio y resultado).
- **Dónde**: el botón del calendario de la barra de arriba (`#tb-reto`, con un punto mientras no se ha jugado) abre la
  ventana del desafío (`retoDialog` en `js/ui.js`); su ranking es el periodo «Desafío semanal» de Récords (solo las
  partidas del desafío de esta semana, que no cuentan en los demás periodos). Los rankings son de este dispositivo.
- **Icono** (`i_reto`): un calendario con una casilla marcada entre laureles dorados, diseño del usuario (original en
  `assets/ui/src/icons/i_reto.png`, a 128 px en `assets/ui/icons/i_reto.png`). Sale en el botón, la ventana, Récords,
  los resultados y Novedades.

## Dificultades y Maestría

Desde el 10-12-2026 (a petición del usuario, con capturas de otro juego como ejemplo) hay **tres dificultades** y la
**Maestría** de cada personaje.

- **Dificultades** (`js/data/dificultad.js`, `SS.DIFICULTADES`): Normal, Difícil (×1,5) y Pesadilla (×2). Se eligen en
  el desplegable de la barra de arriba (`#tb-dif`, `toggleDif` en `js/ui.js`) y se guardan en la cuenta (`d.dif`,
  `Save.dif`/`Save.setDif`). El multiplicador se aplica a la vida de los enemigos y de los jefes (`hp`, en `spawnFoe` y
  `spawnBoss`), al daño que hacen (`dmg`, en `hurtPlayer`; no a los golpes que matan de un toque) y a lo que se gana
  (`premio`: ShuriKoins al final, con su línea en el resumen, y puntos de maestría). Multiplica sobre los valores base
  de `js/data/` sin cambiarlos. El Desafío semanal se juega siempre en Normal. La partida lleva la dificultad en el
  HUD, en los resultados y en el historial (`dif` en cada partida que no es Normal).
- **Candado** (14-12-2026, a petición: «para conseguir el nivel difícil tendrás que llegar al minuto 30 en una partida
  normal; para conseguir el modo pesadilla deberás llegar al minuto 30 en una partida difícil»): `abre` en
  `SS.DIFICULTADES` (la dificultad y el minuto que piden). Lo desbloqueado, en la cuenta (`d.difOk`; `Save.difOk`). Se
  abre en `Save.applyRun` al acabar una partida que llegó a ese minuto en la anterior (no el Desafío semanal ni las
  partidas de prueba, `res.prueba`: `?bolas` y la del jefe final), con la línea «¡Has desbloqueado la dificultad …!» en
  los resultados. Cerrada, en el desplegable sale apagada con el candado y su texto dice cómo se abre; no se puede
  elegir. Las cuentas de antes tienen abiertas las que ya ganaron en partidas que siguen en Récords (`difOkDe`; una en
  una dificultad más alta abre también las de debajo), y si tenían elegida una cerrada, pasan a la más alta abierta.
- **Maestría** (`js/data/maestria.js`, `SS.MAESTRIA`, `SS.maePts`): cada personaje sube la suya al jugar con él, un
  punto por cada 6 enemigos derrotados y 25 por cada minuto aguantado, por la dificultad. El Desafío semanal no cuenta.
  Se guarda en `d.maestria[id]` (puntos, partidas, tiempo, derrotados y llegadas al jefe final); al cargar una cuenta
  vieja se calcula con su historial, en Normal.
- **Recompensas** (`SS.MAE_TIERS`): 10.000 Foto de maestría (su cara como foto de la cuenta en la barra de arriba,
  `d.foto`, `Save.setFoto`), 25.000 Título de maestro («Maestro» bajo su nombre en el inicio y en su ficha), 50.000
  Marco de maestría (marco dorado en su tarjeta de la Colección, su ficha y el inicio) y 100.000 Aura de maestro (aura
  dorada en el inicio y en la partida, `drawMaeAura` en `js/game.js`).
- **Dónde**: el botón de la medalla de la barra de arriba (`#tb-mae`) abre la pantalla «Maestría» (`SCREENS.maestria`,
  rehecha el 11-12-2026 a petición del usuario, con el diseño a criterio de Claude): una cabecera («El camino del
  maestro», cómo se ganan los puntos y el total de la cuenta), el camino de las recompensas (una línea con las cuatro
  como hitos, rellena hasta donde va el personaje en uso), el buscador con el orden en un desplegable (Maestría,
  Partidas, Tiempo, Derrotados, Llegadas al jefe final y Nombre) y una tarjeta por personaje jugado: su cara en un
  anillo que se llena hasta la siguiente recompensa, su puesto, sus puntos, lo que le falta, sus recompensas y sus
  números. La ficha de la Colección tiene su bloque de Maestría (`colMaeHtml`) y los resultados de la partida, los
  puntos ganados.
- Iconos en `js/sprites/icons.js`: `i_maestria`, `m_foto`, `m_titulo`, `m_marco` y `m_aura`.

## Misiones y logros

17-12-2026, Sergio: «vamos a usar esto para el sistema de misiones y logros», con un diseño completo de misiones
diarias, semanales, especial semanal, rachas y logros por categorías, adaptado a lo que hay en el juego. Datos en
`js/data/misiones.js` (cada adaptación, explicada en su cabecera), lógica en `js/save.js` («Misiones y logros»), lo que
cuenta la partida en `js/game.js` (`misResumen`, `misTick`) y la pantalla en `js/ui.js` (`SCREENS.missions`, tres
pestañas; estilos en «MISIONES Y LOGROS» al final de `css/pixelglass.css`).

- **Diarias** (`SS.MIS_DIARIAS`, 72 plantillas en 8 categorías × rangos D a S): 5 cada día (hora del dispositivo), una de
  cada rango y de categorías distintas, sin repetir las de ayer si se puede. Se generan con semilla (fecha + nombre).
  No se aceptan: avanzan solas al terminar cada partida (`Save.misAplicar(R)`, con `R` = `misResumen()` de la partida),
  y las de cajas y compras al abrir cajas y comprar (`misEvento`). Durante la partida, cada segundo, `misTick` avisa
  («¡Misión cumplida!») de las que ya se cumplirían. Premios D 400 SK, C 800 + 1 normal, B 1500 + 2 normales, A 3000 +
  1 rara, S 5000 + 1 legendaria. Cambiar una sin terminar: la primera del día gratis, luego 300 SK más cada vez.
- **Con quién** (17-12-2026, Sergio: «solo le saldrá la misión de jugar con un personaje en concreto a quienes tengan a
  ese personaje; si no, … jugar con un personaje de un tipo en concreto o de una categoría en concreto»): las misiones
  de un personaje (`K.quien`) piden uno de los tuyos (40 %), uno de un tipo que tiene alguno de los tuyos (30 %) o uno
  de una rareza de las tuyas (30 %); su clave, `c:id`, `t:tipo` o `r:rareza` (las de antes, sin prefijo: el personaje).
- **Reliquias** (17-12-2026, «misiones de tener que jugar con objetos, pero que no sea uno en específico, el que sea»):
  jugar, sobrevivir, eliminar enemigos o derrotar a un jefe con cualquier reliquia puesta (la del principio o una del
  mapa; `stats.tRel` y `stats.killsRel` de la partida). Solo salen si tienes alguna reliquia o empiezas con una.
- **Semanales** (`SS.MIS_SEMANALES`): 10 a la semana (lunes, la semana del Desafío semanal: 1 C, 2 B, 4 A, 3 S; premios
  1500/2500/4000/6000 SK + llaves) y la **especial** (`SS.MIS_ESPECIALES`, por turnos, una de 6, con su premio
  exclusivo: «caja épica» = 1 llave legendaria, «caja legendaria» = 2, «pergamino especial» = un pergamino de técnica,
  «objeto exclusivo» = una reliquia al azar). **Hitos** (`SS.MIS_SEM_HITOS`): 5 cobradas, 3000 SK + 1 rara; 10, 2
  legendarias; las 10 y la especial, 1 única.
- **Racha** (`SS.MIS_RACHAS`): misiones diarias cobradas (se van sumando día a día), con premios a las 3 (500 SK), 10 (1500 SK), 20 (1 rara) y 30
  (1 legendaria); con las cuatro cobradas vuelve a empezar.
- Lo terminado sin cobrar al cambiar el día o la semana pasa a «De otro día» (`d.mis.pend`) y se puede cobrar después.
- **Logros** (`SS.LOGROS`, 113 en 13 categorías, `SS.LOGRO_CATS`): permanentes, se cobran una vez (premios por rango: D
  300, C 600, B 1200, A 2500 + 1 rara, S 5000 + 1 legendaria). Los secretos salen como «???» hasta conseguirlos. Leen
  `d.stats` y lo demás de la cuenta (`SS.logroCtx`); se suman al terminar la partida (`Save.statsRun`). Completar una
  categoría da su **título** en el Perfil (Secretos, el marco **Enigma**; Prestigio, el fondo **Renacimiento**).
- **Reclamar todo** (17-12-2026, Sergio: «en logros añade un boton para poder recogerlo todo»): en la pestaña Logros,
  si hay logros cumplidos sin cobrar (de cualquier categoría), sale una fila con cuántos son, la recompensa sumada y el
  botón; `Save.logroCobrarTodo()` los cobra todos y repite mientras salgan más (los ShuriKoins cobrados pueden completar
  los de Economía en el momento).
- **Niveles** (desde el 17-12-2026, al subir de nivel más caro cada 10 niveles: ver `XP_DECENA` en **Niveles**): los
  logros de «Alcanza el nivel X en una partida» piden 10, 20, 35, 50, 65, 85 y 100, y el secreto «Más allá del
  límite», 120 (antes, 10, 20, 40, 60, 80, 120, 160 y 250); las misiones diarias de nivel, D 10, C 20, B 35, A 60 y S 85
  (antes, 40, 75 y 120 las B, A y S). Cada nivel llega en las partidas simuladas más o menos al mismo minuto que el de
  antes.
- **Guardado**: `d.mis` (`{ dia, sem, racha, pend }`), `d.ach` (ids cobrados) y los contadores nuevos de `d.stats`.
  Cuentas de antes (`misMigrar`): lo que se puede sacar de `d.runs` y la maestría, una vez (`d.misV`); los logros de
  antes cobrados que equivalen a uno nuevo (`SS.LOGROS_ANTES`), cobrados; las misiones de antes terminadas sin cobrar,
  a «De otro día» con su premio de entonces.

## Prestigio: Voluntad legendaria

Desde el 16-12-2026 (a petición del usuario, con su propuesta escrita y dos capturas del Entrenamiento de otro juego de
supervivientes: «añade esto tal y como lo ves, cámbialo un poco, pero déjalo todo tal y como lo tengo puesto») cada
personaje tiene su **Prestigio**, hasta **50 prestigios** con cada uno. (La propuesta decía 100, con +0,2 % cada uno;
el mismo día el usuario lo cambió: «que se suba 0,4 y sea máximo 50 niveles de prestigio». Y unas horas después, que
fuese de cada personaje: «que las mejoras no sean para todos, solo para uno, el que se está desbloqueando, y las
primeras 3 misiones que se tengan que hacer solo con Asta y la cuarta sí debe ser con otro personaje». El de toda la
cuenta de esas primeras horas, `d.prest`, se borra al cargar la partida guardada y no pasa a ningún personaje.)

- **Qué da** (`js/data/prestigio.js`, `SS.PRESTIGIO`, `SS.prestBonus`): +0,4 % por prestigio, acumulado (+20 % con los
  50), a las seis estadísticas **de ese personaje, solo de él**: vida máxima, velocidad, daño (Ataque y Ataque
  Mágico), armadura y regeneración, multiplicando, y el crítico, +0,4 puntos (como Puntos Vitales, que también suma
  puntos). Lo aplica `recalc` en `js/game.js`, encima de todo lo demás; no en el Desafío semanal (el personaje va
  prestado y sin mejoras).
- **Misiones** (`SS.PREST_MIS`), cuatro para cada prestigio: 1. Dominio absoluto, **todas sus mejoras del
  Entrenamiento al máximo** (las 21, 78 niveles, unas 162.740 ShuriKoins; se mira en el momento); 2. Cazador de jefes,
  derrota jefes (del mapa y de las grietas) **con él**; 3. Exterminador, derrota enemigos **con él**; 4. Superviviente,
  llega a un minuto de una partida **con otro personaje**, uno al azar de los demás que tienes (`SS.prestOtro`; con un
  solo personaje, con él mismo), que cambia en cada prestigio (si se puede, por otro distinto). Jefes y enemigos se
  acumulan entre partidas; el minuto, en una sola. Las metas suben cada 5 prestigios del personaje
  (`SS.PREST_TRAMOS`: los diez tramos de la propuesta, que eran de 10 en 10: de 3 a 12 jefes, de 1.000 a 5.500
  enemigos y del minuto 6 al 15). Lo de cada partida se suma al acabarla (`Save.prestRun` desde `Save.applyRun`): los
  jefes y los enemigos, al personaje de la partida; el minuto, a los que lo piden con él. Salvo en el Desafío semanal
  y en las partidas de prueba.
- **Prestigiar** (`Save.prestigiar(id)`, tras una ventana de confirmación, `prestConfirm`): su Entrenamiento vuelve a 0
  (lo elegido en él, como el Movimiento Inicial o los sellos, se recuerda para cuando lo vuelva a comprar), +1
  prestigio y las misiones del siguiente. Se conserva todo lo demás: personajes, ShuriKoins, reliquias, llaves,
  cosméticos, rangos, maestría y el Entrenamiento y los prestigios de los demás. Todo se guarda de una vez.
- **Guardado**: `d.chars[id].prest = { n, at, jefes, kills, min: { id, ok } }` en `js/save.js` (`Save.prest(id)` lo pone
  la primera vez que hace falta, al verlo en el Entrenamiento o al jugar con él, y lo guarda ya). La bonificación sale
  de `n`: nada que se pueda cobrar dos veces.
- **Dónde**: arriba del todo del Entrenamiento, el del personaje escogido en él (`prestHtml(id)` en `js/ui.js`), como
  en la captura de referencia: a la izquierda, el emblema (`pr_emb`, una estrella tallada de píxel, morada con su
  número; apagada sin ninguno, `pr_emb0`), con halo y chispas moradas; en medio, las cuatro misiones con su icono (los
  del juego: `i_pasivas`, `i_kurama`, `i_skull`, `i_clock`), la cara y el nombre del personaje, su barra y su contador;
  a la derecha, el siguiente prestigio (`pr_next` / `pr_next_on`), las misiones hechas, la bonificación permanente y
  el botón («Prestigio bloqueado» hasta tener las cuatro). Se adapta al ancho de la pantalla con `@container`
  (`.prest-c`). En los resultados de la partida, las misiones que han avanzado, una caja por personaje
  (`resPrestHtml`). Estilos: «PRESTIGIO» en `css/glass.css` y en `css/pixelglass.css`. Novedades: «¡Llega el
  Prestigio: Voluntad legendaria!». Traducciones: `tools/i18n/<idioma>.part204.json` y `part206.json`.

## Ataque, Ataque Mágico y técnicas pasivas

Desde el 11-12-2026 (el sistema que propuso el usuario, con sus tablas y su lista) el Daño de cada personaje se divide en
**Ataque** y **Ataque Mágico**, cada técnica tiene una **categoría** y hay **cuatro técnicas pasivas** en las subidas de
nivel. Datos en `js/data/categorias.js` y `js/data/jutsus.js`.

- **7 estadísticas** (`SS.STATS` en `js/data/voluntades.js`): Vida, Velocidad, Ataque, Ataque Mágico, Armadura,
  Regeneración y Crítico. No hay defensa física ni mágica: la Armadura y el Crítico sirven para todo.
- **Ataque y Ataque Mágico de cada personaje** (`stats.atk` y `stats.matk` en `js/data/characters.js`): su Daño de antes
  por los porcentajes de su especialización, de las tablas del usuario (`SS.REPARTOS`: de Físico puro, 130 % / 70 %, a
  Mágico puro, 70 % / 130 %, pasando por Híbrido, 100 % / 100 %). La ficha lo enseña como «Estilo de combate»
  (`SS.repartoOf`). Un personaje nuevo solo necesita sus dos números.
- **Categoría de cada técnica** (`SS.ATTACK_CATS`, la lista final del usuario; Kunai Gigante y Oni Giri, que no estaban,
  Físicas): **Física** usa el Ataque, **Mágica** el Ataque Mágico y **Pasiva** no hace daño (`SS.CATS`). No depende del
  tipo: un ataque de Fuego puede ser Físico o Mágico. Sus tipos, efectividades, animaciones y niveles no cambian. Daño de
  un golpe: daño de la técnica × el ataque de su categoría (`SS.catMul` en `SS.Weapons.stats`, `js/attacks.js`) × la
  efectividad, y luego críticos, armadura y lo demás, como antes.
  - **Las técnicas iniciales usan el mejor ataque del personaje** (15-12-2026, Sergio eligió «Que use su mejor ataque»):
    34 personajes empezaban con una técnica de la categoría de su ataque flojo (Zarzas o Cadena de Juicio, Físicas, en
    personajes mágicos como Yamato o Grey), y con una sola técnica hasta ganar la 1.ª grieta se quedaban muy cortos. Ahora
    las técnicas de `SS.CHARS[id].start` del personaje con el que se juega usan el mayor de sus dos ataques (`G.catDe` en
    `js/game.js`). Las demás técnicas, y esas mismas en otro personaje, siguen con su categoría; `SS.ATTACK_CATS` y
    `SS.REPARTOS` no cambian.
- **Bonus de daño de antes** (rangos +7 %, Entrenamiento, pasivas, habilidad pasiva, objetos…): suben los dos (`recalc`
  en `js/game.js`: `S.atk` y `S.matk`). Las voluntades, desde las Voluntades 2.0, mueven uno u otro (ver **Voluntades y
  Sellos de Voluntad**). Lo que no es de una técnica con categoría (los especiales de
  los jefes de grieta, como Rika, Nero o Zeus) usa `S.dmg`, la media de los dos con los mismos bonus.
- **Técnicas pasivas** (`SS.TEC_PASIVAS`): **Impulso** (+5 % de velocidad por nivel), **Robustez** (−4 % de daño
  recibido por nivel desde el 18-12-2026, a petición: «que la robustez dé menos defensa»; antes, −7 %, después de la armadura y los tipos, en `S.dmgIn`), **Concentración** (+8 % de Ataque Mágico por
  nivel) y **Frenesí** (+8 % de Ataque por nivel): como mucho +40 %, al nivel 5 (18-12-2026, a petición de Sergio:
  «haz que hagan máximo un 40 % más de daño»; del 17 al 18-12, +13 % por nivel, y antes, +7 %). Salen al azar al subir de nivel para cualquier personaje, ocupan un
  hueco del Nexo Dimensional como una técnica (`P.attacks`, sin tipo, sin enfriamiento ni animación; solo valen mientras
  están activas, ver **Nexo Dimensional**), suben hasta el nivel 5
  (`SS.TEC_PASIVA_MAX`), dejan de salir al máximo, se suman (no se multiplican) con los demás bonus y se pierden al
  acabar la partida. No cuentan para las Pruebas de Dominio de técnicas al máximo. Iconos `j_impulso`, `j_robustez`,
  `j_concentracion` y `j_frenesi`.
- **Dónde se ve**: la ficha de la Colección y la ventana de la voluntad (las 7 estadísticas), la pausa («Estadísticas»
  de la partida y «Técnicas pasivas»), y el icono de la categoría junto al del tipo en las cartas de subida de nivel, la
  tarjeta flotante de las técnicas, los pergaminos (Tienda, su ventana y la ficha) y la lista de técnicas de la pausa
  (`catHtml` en `js/ui.js`).

## Nexo Dimensional

Desde el 11-12-2026 (a petición: «Nueva mecánica: Nexo Dimensional», con sus nombres y textos), `js/data/nexo.js`:

- **Adquiridas y activas**: en la partida, `P.owned` son todas las técnicas conseguidas (hasta 12, ver **Subir de
  nivel**) y `P.attacks`, las activas (las del Nexo que usa o la técnica de fuera que usa, ver **Un Nexo o una técnica
  de fuera**). Solo las activas se lanzan (`SS.Weapons.update`), cuentan para la
  habilidad pasiva del personaje y para los clones del Kage Bunshin, y las técnicas pasivas solo suben su estadística
  mientras están activas (`recalc`). Las de la reserva conservan su nivel y también se mejoran al subir de nivel.
- **Capacidad** (`P.nexo`, de 1 a `SS.MAX_SLOTS` = 4; las técnicas del Nexo, `G.nexoCap()`: 0 y luego 2 a 4): al
  empezar, una sola activa (la suelta) y sin Nexo todavía (la del Segundo
  movimiento inicial o la de Mil Técnicas empiezan en reserva); luego **Nexo II — Conexión**, **III — Resonancia** y
  **IV — Trascendencia**. Cada jefe de grieta derrotado da un **Fragmento de Nexo** (`G.nexoFrag`, en `riftWon`), además
  de su habilidad especial, 3 por Nexo (`SS.NEXO.maxFrag`). La partida de prueba del jefe final empieza con un
  Nexo entero.
- **Elegir las técnicas** (desde el 11-12-2026, a petición: antes se cambiaban tocándolas en la barra): tras la animación
  del fragmento, una ventana (`UI.nexoPick`; `G.nexoChoose`, `G.nexoJoin`) pide, con el primero, las **2 técnicas que
  forman el Nexo** entre todas las suyas (la inicial también; si no la elige, se queda en la reserva), y con cada uno de
  los siguientes, **1 más** de la reserva, hasta 4. Las técnicas pasivas también se eligen. Las que entran **ya no se
  pueden cambiar**. Si no tiene más técnicas de las que caben, entran solas, y los huecos que sobran los llena la próxima
  técnica nueva.
- **Un Nexo o una técnica de fuera, nunca juntos** (desde el 11-12-2026 a las 22:02 UTC, a petición: «no es imperativo
  usarlo, también se puede cambiar y seguir usando otras habilidades aunque no estén dentro del Nexo, pero no se podrán
  usar juntas habilidades que estén dentro del Nexo y fuera de este»; antes, de la petición «un hueco suelto aparte del
  Nexo», siempre había una suelta además del Nexo): `P.nxA` es el Nexo que usa, o -1 si usa una técnica de fuera de los
  Nexos (`P.suelta`; al empezar, la inicial). `P.attacks` = las de ese Nexo, o solo esa técnica (`G.nexoSync`). Cambia
  cuando quiera tocando un Nexo o una técnica de fuera en la barra o con su tecla (`G.nexoSwitch`, `G.nexoSwap`, los dos
  con `G.nexoApply`; `nexoTap` en `js/ui.js`; 3 s entre cambios, `SS.NEXO.swapCd`). El primer Nexo, al formarse, pasa a
  ser el que usa; los siguientes no. Si la de fuera que usaba entra en un Nexo, la cambia por la de fuera de más nivel
  (`G.nexoFillSuelta`). La recarga de una técnica no corre en la reserva; la que nunca ha estado activa espera su recarga entera
  al entrar (`SS.Weapons.cdOf`). Si la inicial se queda fuera, lo suyo que dura en el campo (invocaciones, trampas, armas
  orbitales, torretas y minas, círculos a distancia y proyectiles teledirigidos) se deshace (`G.nexoOff`).
- **Varios Nexos** (desde el 11-12-2026, a petición: «cuando ya acabes uno te podrás seguir creando otro con otras
  cuatro habilidades, y también podrás ir cambiando de Nexos»): `P.nexos` = `[{ t, cap }]`, en el orden en que se
  empezaron. Con el último ya en Nexo IV, el siguiente fragmento empieza otro (con 2, luego 1 más hasta 4), hasta
  `SS.NEXO.maxNexos` = 3 por partida (`G.nexoNext`). Un fragmento solo llega si hay técnicas fuera de los Nexos para él
  (2 para empezar uno, 1 para ampliarlo; `G.nexoFree`): si no, esa grieta da solo su habilidad especial. Solo un Nexo
  está activo (`P.nxA`; `P.nx` y `P.nexo` son los suyos, de `G.nexoSync`): los otros salen en la barra recogidos en un
  cuadro del tamaño de una técnica con sus iconos de 2 en 2 (`.nx-alt`), y al tocar uno pasa a ser el activo con todas
  sus técnicas (`G.nexoSwitch`; la misma espera que para cambiar de técnica). Lo del que se va que dura en el campo se deshace
  (`G.nexoOff`); las recargas se quedan como estaban. Las técnicas de un Nexo que no es el activo no se lanzan y sus
  técnicas pasivas pierden cargas, como en la reserva.
- **Subir de nivel**: como mucho **12 técnicas por partida**, las pasivas incluidas (`SS.NEXO.maxTec`; desde el
  11-12-2026, a petición: «añade un tope de ataques que se pueden conseguir, pon el límite en 12»): con 12, ya no salen
  técnicas nuevas ni técnicas pasivas nuevas, solo mejoras (`G.choices`). Con 5 adquiridas o más (4 más por cada Nexo completo, hasta
  `maxNexos`), las nuevas salen la mitad de a menudo (`NEXO_NEW_W`) y las de la reserva y de los otros Nexos se ofrecen
  a mejorar algo menos que las activas.
  **Como mucho 4 en la barra de abajo** (18-12-2026, Sergio: «EL JUGADOR SOLO PODRÁ TENER 4 HABILIDADES ELEGIBLES EN LA
  PARTE INFERIOR DE LA PANTALLA; CUANDO SE CREE UN NEXO ESTE CONTARÁ COMO UNA HABILIDAD… SI EL NEXO TIENE TRES
  HABILIDADES JUNTAS PODRÁN HABER OTRAS TRES HABILIDADES FUERA»; `SS.NEXO.activas`): lo que hay en la barra
  (`G.nexoItems`: cada Nexo, empezado o completo, uno; cada técnica de fuera, una, las pasivas también) suma como mucho
  4; con 4, no salen técnicas nuevas, solo mejoras. Al formar el primer Nexo con 2 técnicas, la barra baja a 3 y ya
  puede salir otra. (Del 17 al 18-12-2026, PR #131: 4 ataques fuera de los Nexos completos, sin contar las pasivas.)
- **Barra de abajo** (desde el 11-12-2026, a petición: «olvídate el término reserva, que salgan todas las habilidades,
  y las que se junten que salgan en un cuadro dividido en parcelas de 1/4»): al empezar, solo las técnicas; desde el
  primer fragmento, cada Nexo es un cuadro morado partido en 4 (`.nx-q`: una técnica en cada cuarto, los huecos libres
  apenas marcados y los que aún no tiene casi invisibles), con su nivel encima («Nexo II»; con varios, su número). El
  activo, encendido; los otros, apagados, se tocan para cambiar a ellos. Detrás, todas las demás técnicas, del tamaño de
  siempre y en el orden en que las consiguió (`.nx-all`): la que usa si no usa ningún Nexo, encendida, y las otras,
  apagadas, se tocan para usarlas. Cada cosa de la barra lleva su **tecla**, 1 a 9 y 0, en el orden de la barra (los
  Nexos primero; `G.nexoItems`, `G.nexoPick_`, en `G.onKey`; desde el 11-12-2026, a petición: «elegir la habilidad que tú
  quieras pulsando los números 1, 2, 3…»): una teclita clara arriba a la izquierda de cada técnica y abajo a la izquierda
  de cada Nexo (`.nx-key`; no en pantallas táctiles). Una tecla que ya ha usado una ventana (elegir una carta al subir
  de nivel, una habilidad especial o las técnicas del Nexo con su número) no cuenta (`e.defaultPrevented`): hasta el
  14-12-2026, al elegir una carta con su número, la ventana se cerraba y quitaba la pausa antes de que la pulsación
  llegara a la partida, y también cambiaba a lo que hubiera en ese sitio de la barra (a petición de Sergio, arreglado).
  La barra va 24 px por encima del borde de abajo (antes, 10 px; «sube
  un poco los cuadros»). En los textos ya no se dice «reserva» (las cartas: «Sin usar», «Quedará sin usar», «En otro Nexo»). Al ganar un fragmento, su dibujo (el del usuario, `assets/ui/nexo/fragmento.png`; icono `i_nexo`) sale en
  grande con el nivel nuevo (`UI.nexoFrag`), y las que entran se abren con un destello (`UI.nexoJoined`). La pausa
  ya no enseña nada del Nexo (hasta el 11-12-2026, un bloque «Nexo Dimensional» con su nivel, los fragmentos, cada Nexo
  con sus técnicas y las que no usa; a petición, «quita este cuadro, no hace falta esa información»).
- **Pruebas de Dominio**: «técnicas al máximo» cuenta todas las adquiridas. Los resultados guardan todas, con `on`.

## Tabla de tipos

Desde el 03-12-2026 (la «V3» del usuario) **cada técnica tiene un tipo, y cada personaje y cada jefe, uno o dos**, y el
daño depende de ellos. Todo está en `js/data/tipos.js` (se carga después de las fichas de personajes y jefes y antes de
`js/attacks.js`).

- **Los 11 tipos** (`SS.TIPOS`, con su color oficial y lo que representan): **Fuego** `#DC4428` (llamas, calor y
  explosiones), **Eléctrico** `#EAB308`, **Agua** `#22B8E8` (agua, hielo y nieve), **Tierra** `#98612D`, **Oscuro**
  `#522482` (sombras, vacío y antimagia), **Fantasmal** `#9747CF` (espíritus, almas y maldiciones), **Natural** `#329844`,
  **Luz** `#FBBF24`, **Normal** `#707985` (fuerza, golpes y cortes), **Viento** `#179B89` y **Psíquico** `#CA408C`. Sin
  inmunidades y sin tipos exclusivos de ningún anime.
- **Normal se llamaba Físico** hasta el 11-12-2026 (a petición, cambiado en todos los textos y en los seis idiomas). Su id
  sigue siendo `fisico` (en `SS.TIPOS`, las tablas de tipos, los datos y la imagen `assets/ui/tipos/fisico.png`), para no
  tocar las partidas guardadas ni los archivos.
- **Multiplicadores**: eficaz **×1,5**, neutro ×1, poco eficaz **×0,75** y resistencia extrema **×0,25**. Cada tipo
  guarda su fila de la tabla del usuario: contra qué es eficaz (`eff`), contra qué es poco eficaz (`weak`) y qué tipos de
  ataque resiste muchísimo (`ext`: la Tierra, el Eléctrico; el Oscuro, el Psíquico; el Fantasmal, el Normal). «Débil
  contra» sale sola (`SS.tipoWeakTo`). `SS.tipoMul(ataque, defensor)` y `SS.tipoMulVs(ataque, [tipos])`.

  | Tipo | Eficaz (×1,5) | Poco eficaz (×0,75) | Débil contra | Resiste muchísimo (×0,25) |
  |---|---|---|---|---|
  | Fuego | Natural | Agua, Tierra, Viento | Agua, Tierra, Viento | — |
  | Eléctrico | Agua, Viento | Natural, Eléctrico | Tierra, Viento | — |
  | Agua | Fuego, Tierra, Viento | Eléctrico, Natural, Agua | Eléctrico, Natural, Normal | — |
  | Tierra | Eléctrico, Fuego, Luz | Agua, Natural | Agua, Natural | Eléctrico |
  | Oscuro | Luz, Psíquico | Fantasmal, Oscuro | Fantasmal, Luz | Psíquico |
  | Fantasmal | Normal, Psíquico, Oscuro | Luz, Fantasmal | Luz, Psíquico | Normal |
  | Natural | Agua, Tierra | Fuego, Viento | Fuego, Viento | — |
  | Luz | Oscuro, Fantasmal | Tierra, Agua | Tierra, Oscuro | — |
  | Normal | Agua, Psíquico | Tierra, Normal | Fantasmal, Psíquico | — |
  | Viento | Fuego, Natural, Eléctrico | Agua, Viento, Psíquico | Eléctrico, Agua | — |
  | Psíquico | Normal, Fantasmal | Luz, Psíquico | Oscuro, Fantasmal, Normal | — |

- **Doble tipo: la media** de los dos multiplicadores (no su producto, como recomendaba el documento del usuario): Naruto
  (Viento / Oscuro) recibe de un ataque Eléctrico (1,5 + 1) / 2 = ×1,25 (100 → 125).
- **En los dos sentidos** (`js/game.js`):
  - **Tus técnicas contra los enemigos y los jefes** (`hitEnemy`): el tipo del golpe (`o.tipo`, que llevan los proyectiles
    y efectos de cada técnica desde `tag` en `js/attacks.js`, también los de los clones del Kage Bunshin; si no, el de la
    técnica `o.src`) contra los `tipos` del enemigo (`spawnFoe`) o del jefe (`spawnBoss`). Antes del crítico.
  - **Los enemigos y los jefes contra ti** (`hurtPlayer`): sus golpes, su Tirador, sus proyectiles y sus patrones (abanico,
    anillo, espiral, serpientes, golpes en el suelo, meteoritos, empujón, rayo y contacto) son de **su tipo principal** (el
    primero), contra los tipos del personaje que juegas (`P.tipos`). Antes de la armadura.
  - Lo que no tiene tipo hace siempre ×1: el Sello explosivo gigante, Nero, la lava y el jefe final (Shenlong, que no
    tiene tipo: no se le puede hacer daño, su contacto mata y sus ataques hacen una parte fija de la vida máxima).
- **Tipos de los ataques** (`SS.ATTACK_TIPOS`; en cada técnica, `SS.JUTSU[id].tipo`): los 53 del juego, los de la lista
  del usuario. **Kunai Gigante y Oni Giri no estaban en ella: Normal**, elegido por Claude (un kunai y un tajo de espada;
  el Oni Giri se retiró del juego el 05-12-2026 y volvió esa noche con otro diseño, de Viento, a petición). El Destello
  Negro, Normal en su lista, es Oscuro desde el 05-12-2026 por la noche, a petición.
  De la lista aún no están en el juego (cuando lleguen, su tipo va ahí): Botas de Rayo (Eléctrico), Ataúd de Arena
  (Tierra), Gomu Gomu no Gatling, Bungee Gum: Campo Elástico, Desmantelar y Room (Normal).
  Quedan: Fuego 7, Eléctrico 5, Agua 3, Tierra 3, Oscuro 8, Fantasmal 6, Natural 1, Luz 10, Normal 7, Viento 3.
  **Los tres de Proyectil teledirigido** (04-12-2026), elegidos por Claude: el Misil de Tiburón de Agua, Agua; el
  Thunder Shark Tempo, Eléctrico, y el Death Meteor, **Psíquico** (rocas movidas con la mente; el primer ataque de ese
  tipo; desde el 05-12-2026, a petición, Tierra: ver abajo). Esos nombres son del 05-12-2026, a petición (antes, Tiburón de Agua, Tiburón Relámpago y Rocas Psíquicas).
  Con ellos, 56: Eléctrico 6, Agua 4 y Psíquico 1.
  **Los cinco de Trampa sobre enemigo** (04-12-2026), elegidos por Claude: el Amaterasu, Fuego; los Brotes Malditos y
  el Enjambre de Insectos, Natural; la Costura de Sombras, Oscuro, y la Ilusión Demoníaca: Atadura del Árbol,
  **Psíquico** (su daño es mental; con su nombre provisional, Árbol Espectral, era Fantasmal). Con ellos, 61: Fuego 8,
  Natural 3, Oscuro 9 y Psíquico 2.
  **Los dos de Invocaciones** (04-12-2026), elegidos por Claude: el Death Swarm, Agua, y la Manipulación de
  Espíritus Malditos, Fantasmal (nombres del 05-12-2026, a petición; antes, Banco de Agua y Criaturas de Sombra).
  Con ellos, 63: Agua 5 y Fantasmal 7. (Hasta la tarde del mismo día eran una sola técnica, sin tipo propio:
  cada criatura atacaba con el de su diseño, un `tipo` en su `art`, y la técnica enseñaba los dos, `tipos`; `jTipos`, en
  `js/ui.js`, aún sabría enseñar los de una técnica con varios.)
  **El primero de Armas orbitales** (05-12-2026), elegido por Claude: los Puños Relámpago, Eléctrico. Con él, 64:
  Eléctrico 7.
  **Los dos de Torretas estáticas / Minas en el terreno** (05-12-2026), elegidos por Claude: la Magic Cannon Flower,
  Natural (rayos de energía vegetal), y el Muro de Tierra, Tierra. Con ellos, 66: Natural 4 y Tierra 4.
  **Los seis de Barrido horizontal** (05-12-2026, por la noche), elegidos por Claude a partir de la descripción del
  usuario: la Onda Cortante de Agua, Agua; el Tsunami de Arena, Tierra; el Corte Dimensional, Oscuro; el Thunderbolt,
  Eléctrico («daño eléctrico»); Soul Parade, Fantasmal («daño fantasmal»), y el Kiai, Viento (una onda de presión del
  aire). Con ellos, 72: Agua 6, Tierra 5, Oscuro 10, Eléctrico 8, Fantasmal 8 y Viento 4.
  **El de Ataque frontal con evolución radial** (esa misma noche, con su mecánica nueva), elegido por Claude: Calidus
  Brachium, Fuego (sus puños de fuego que queman). Con él, 73: Fuego 9. (Ese mismo día ya había estado, con el Ataque
  frontal de antes, y se quitó con él, a petición.)
  **El Death Meteor pasa a Tierra** (05-12-2026, por la noche, a petición; era Psíquico, elegido por Claude). Siguen
  siendo 73: Tierra 6 y Psíquico 1 (la Atadura del Árbol).
  **Los tres de Ataque de teletransporte encadenado** (05-12-2026): las Botas de Rayo, Eléctrico (de la lista del
  usuario, que lo tenía pendiente); el Hiraishin Asalto Relámpago, Normal (a petición, el mismo día: Claude le había
  puesto Luz, por el destello amarillo), y, elegido por Claude, el Shishi Sonson, Normal (un tajo de espada, como el Oni
  Giri). Con ellos, 76: Eléctrico 9, Luz 10 y Normal 9.
- **Tipos de los personajes** (`SS.CHAR_TIPOS`, por anime; en cada ficha, `SS.CHARS[id].tipos`): los 120 de la tabla del
  usuario (90 con un tipo y 30 con dos), con sus mismos recuentos (Normal 34 + 1, Fantasmal 15 + 5, Oscuro 13 + 5, Luz
  14 + 3, Natural 11 + 3, Psíquico 8 + 5, Fuego 10 + 2, Eléctrico 5 + 1, Tierra 2 + 4, Viento 4 + 1, Agua 4 + 0).
- **Tipos de los jefes** (`SS.BOSS_TIPOS`; en cada ficha de `SS.BOSSES`, `tipos`): no venían en la tabla del usuario y
  **los eligió Claude** según cada bestia: Kurama Fuego / Oscuro, Shukaku Tierra, Matatabi Fuego / Fantasmal, Isobu Agua,
  Son Gokū Fuego / Tierra, Kokuō Agua / Fuego, Saiken Natural / Agua, Chōmei Viento / Natural, Gyūki Agua / Normal, Jūbi
  Oscuro / Natural; Laboon, Momoo, Megalo y Mottled Agua, Señor de la Costa y Wadatsumi Agua / Normal, Zunesha Tierra /
  Natural, Devorador de Islas Agua / Oscuro, Birdy Viento y Pulpo Globo Viento / Agua. Los diablos de Black Clover
  (14-12-2026): Lucifero Oscuro / Normal (gravedad y fuerza bruta), Adramelech Oscuro / Eléctrico (su ataque suelta
  rayos), Megicula Fantasmal / Oscuro (maldiciones), Zagred Psíquico / Oscuro (magia de palabras), Lilith Agua / Oscuro
  (hielo), Naamah Fuego / Oscuro y los Demonios Gemelos Fuego / Agua.
- **Cómo se ve**:
  - **Números de daño** (`TIPO_NUM` en `js/game.js`): a un enemigo, **naranjas y grandes** si el golpe es eficaz,
    **amarillos y grandes** si es crítico (manda sobre los demás), **blancos** si es normal y **morado oscuro grisáceo**
    si es poco eficaz (11-12-2026, a petición; antes, gris, y los golpes normales de algunos objetos especiales salían de
    su color: ahora todos blancos); el que se queda entero en el escudo de un enemigo, azul claro; los que recibes,
    **rojo vivo y grandes** si son eficaces contra ti y rosa apagado si no.
  - **Junto a la barra de vida de cada enemigo** (cuando ya ha recibido daño), a su izquierda, **un cuadradito del color de
    cada uno de sus tipos**, el principal primero (`FOE.bar.tipo`: 3 px del juego de lado; 0, sin ellos). El Oscuro,
    algo más claro para que se vea sobre el fondo oscuro (`dot` de cada tipo).
  - **Iconos de los tipos** (desde la noche del 08-12-2026, los del usuario, en pixel art: un cuadrado redondeado de su
    color con su símbolo): `assets/ui/tipos/<id>.png` (128 px), de los originales de 1254 px de `assets/ui/src/tipos/`
    con `tools/pack-icons.ps1` (grupo `tipos`). Van **delante del nombre en todas las etiquetas de tipo** (`.tpill`,
    `tipoHtml`/`tipoIcon` en `js/ui.js`): todos los sitios de esta lista salvo los cuadraditos de la partida (3 px del
    juego: no se distinguiría el dibujo). En la tabla, en las filas, delante del nombre (todas las etiquetas igual de
    anchas, el icono a la misma distancia del borde por la izquierda que por arriba y abajo y el nombre centrado en lo
    que queda; el mismo hueco a los dos lados de la etiqueta, y «Eficacia» en su propia casilla, centrado sobre esa
    columna: espaciados arreglados esa misma noche, a petición; y «Tipo del ataque», que iba pegado al borde izquierdo
    del cuadro y se montaba encima de él, con el mismo hueco a los dos lados en su columna, de ancho fijo: 28 + 6 + 6 px,
    o 22 + 4 + 4 en estrecho, justo donde empiezan las casillas que se quedan fijas al deslizar la tabla en móvil); y
    **en las columnas (el tipo del
    que recibe el golpe), solo el icono**, sin el nombre (esa misma noche, a petición): el nombre y lo que representa, al
    pasar el ratón y en la barra del detalle de la casilla; 28 px (24 en huecos estrechos y en móvil).
  - **Barra del jefe**: sus tipos junto a su nombre.
  - **Ficha de la Colección**: sus tipos (etiquetas de su color con su icono, `.tpill`), el botón **Tabla de tipos** (abre la tabla en
    una ventana) y de qué tipos **recibe más daño** y **menos daño**, con el multiplicador de cada uno; y el tipo de su
    técnica inicial y de sus favoritas.
  - **Subida de nivel**: la etiqueta del tipo de cada técnica junto a «Activa · Proyectil».
  - **Entrenamiento**: en la pestaña Habilidades (desde el 05-12-2026), sus tipos arriba, las técnicas agrupadas por tipo
    y el tipo de cada una en su ficha; y la pestaña **Tabla de tipos**: la tabla entera, con los tipos del personaje (a
    petición del usuario). (Hasta el 05-12-2026, el tipo de la técnica inicial elegida y, en el desplegable, un
    cuadradito de su color arriba a la derecha de cada técnica; la tabla, al final de la pantalla.)
  - **Pausa**: en «Partida», el tipo de cada técnica; y una pestaña nueva, **Tipos**, con los tipos de tu personaje (de
    cuáles recibes más y menos daño), la tabla entera y cómo funciona. Su icono, desde el 05-12-2026 (a petición), el de
    la tabla de tipos (`i_tipos`, el mismo que en el Entrenamiento); antes, el rayo (`i_bolt`).
  - **La tabla** (`tiposTableHtml` en `js/ui.js`: la ventana de la ficha, la pestaña de la pausa y el Entrenamiento) es
    un **cuadro de doble entrada**, ordenado como la tabla de tipos de Pokémon que dio el usuario como referencia de
    organización (no de aspecto: el aspecto es el del juego, en pixel art): en cada **fila**, el tipo del ataque (con
    «Tipo del ataque» en vertical a la izquierda); en cada **columna**, el del que recibe el golpe (solo su icono desde la
    noche del 08-12-2026; hasta entonces, sus etiquetas en vertical, de abajo arriba; en japonés, coreano y chino, de
    arriba abajo); en la esquina, «Eficacia»; y en cada
    casilla, su multiplicador. Con los tipos del personaje (pausa y Entrenamiento), **sus columnas resaltadas** en
    amarillo (lo que le hace cada tipo de ataque) y, arriba, de cuáles recibe más y menos daño. Si no cabe (móvil), se
    desliza de lado y la columna de los tipos de ataque se queda fija. Al pasar el ratón por la etiqueta de un tipo, lo
    que representa.
    **Pulida la noche del 03-12-2026**, a petición («demasiado comprimido y muy cargante»): el cuadro va en su propio
    marco, con casillas de 30 px de alto, líneas finas entre ellas, filas alternas algo más claras y una línea más
    marcada bajo las columnas y junto a los tipos de ataque; los encabezados («Eficacia», «Tipo del que recibe el
    golpe» con una flecha a cada lado y «Tipo del ataque» en vertical), en recuadros; cada multiplicador, un **recuadro
    suave** (borde y letras de su color sobre un velo: **1,5** verde, **0,75** naranja, **0,25** rojo sobre casi negro)
    en vez de un bloque macizo, y el neutro, un puntito. **Al señalar una casilla** (o tocarla), su fila y su columna se
    aclaran, ella lleva un borde amarillo y debajo del cuadro sale su detalle: «[Agua] contra [Fuego] = ×1,5 Eficaz»
    (`tipoCellOn`, que escucha en todo el documento: vale para las tres tablas). Debajo, la leyenda espaciada y
    **«Cómo funciona»** en cuatro puntos cortos (antes, dos párrafos seguidos). En un hueco de menos de 560 px (el
    Entrenamiento en una pantalla de 1280 px), las casillas y los recuadros se estrechan algo para que quepa sin
    deslizarse (`@container`). (Las primeras horas fue una tarjeta por tipo, con «Eficaz contra», «Poco eficaz
    contra», «Débil contra» y «Resiste muchísimo»; luego, unas horas, el cuadro con bloques macizos y casillas de 22 px.)
  - **Novedades**: «¡Llega la tabla de tipos!».
- **Para añadir** un ataque, un personaje o un jefe: su id y su tipo en `ATTACK_TIPOS`, `CHAR_TIPOS` o `BOSS_TIPOS`; sin
  tipo, es neutro (×1). Un tipo nuevo: su entrada en `SS.TIPOS` (la tabla, la ficha y la pausa lo leen de ahí).
- **Traducciones**: los textos nuevos, en los seis idiomas (`tools/i18n/<idioma>.part105.json`). Los tipos: Fire, Electric,
  Water, Earth, Dark, Ghost, Nature, Light, Normal, Wind, Psychic; en japonés, 火, 雷, 水, 地, 闇, 霊, 自然, 光, ノーマル, 風,
  超能力; en chino, «属性».
- **Equilibrio**: de media, contra un tipo al azar cada tipo de ataque hace entre ×0,98 y ×1,09, así que la partida no se
  vuelve ni más fácil ni más difícil en conjunto (no se volvió a simular); lo que cambia es que unas técnicas rinden más
  contra unos enemigos y menos contra otros.

### Cada personaje, solo con las técnicas de su tipo (05-12-2026)

A petición del usuario: **un personaje solo puede usar las técnicas de su tipo** (con dos tipos, las de cualquiera de los
dos). Hasta entonces todas las técnicas valían para todos (desde el 18-11-2026).

- **La regla**: `SS.jutsuFits(ch, j)` y `SS.charJutsus(id)` (las de su tipo que salen en partida, en el orden de
  `SS.GENERIC_JUTSU`), al final de `js/data/tipos.js`. Una técnica sin tipo no la usa nadie; un personaje sin tipos
  (ninguno ahora), todas.
- **Subida de nivel** (`choices` en `js/game.js`): solo se ofrecen las técnicas de su tipo (sus favoritas, `pool`, siguen
  saliendo más a menudo, si son de su tipo). Al empezar la partida (`initPlayer`), la técnica inicial también tiene que
  ser de su tipo; si no, la gratis de su ficha.
- **Bolsa de ShuriKoins** (14-12-2026, a petición: «una categoría nueva de objeto para conseguir, una bolsa de
  shurikoins que va a dar +100 […] no se recoge por el suelo sino que se consigue al subir de nivel, en una de las
  opciones lo puedes elegir»): una carta más al subir de nivel (`kind: 'bolsa'`; todo en `BOLSA`, al principio de
  `js/game.js`). Si se elige, **+100 ShuriKoins** al botín de la partida (los que se cobran al acabar, `stats.ryo`; se
  cuentan en `stats.bolsas`), con «+100 ShuriKoins» en dorado sobre el personaje. Sale siempre entre las opciones
  posibles con peso 1 (una técnica nueva de su tipo, 1,3, o 2,6 si es de sus favoritas; mejorar una pasiva, 2,2):
  en partidas simuladas, en una de cada 7 u 8 subidas (14-19 de 113-120 en 30 minutos), y siempre, con el ramen, cuando
  ya no queda ninguna.
  Su carta lleva el dibujo del usuario (`i_bolsa`: un saco marrón con cordón rojo lleno de shurikens dorados; ver
  **Entrenamiento**). Hasta ese día, una «Bolsa de ShuriKoins» de +50 (la carta `ryo`) solo salía, con el ramen, cuando
  ya no quedaba ninguna mejora. El peso, elección de Claude.
- **Lo conseguido en la partida, «Habilidades pasivas»** (14-12-2026, a petición: «en las estadísticas finales aparezcan
  así todas las mejoras que hayas cogido al subir de nivel y que cuando le des pausa a la partida también aparezca»;
  «ponlo ordenado y más pequeño y en recuadritos»; y esa noche, «este apartado [el de las pasivas de la pausa] quítalo y
  el de mejoras de la partida cámbiale el nombre por habilidades pasivas, y que no salga nada que se tenga de antes de
  la partida, solo lo que consigas en la misma»): cada carta elegida al subir de nivel se apunta en `stats.mejoras`
  (`applyChoice` en `js/game.js`; `{ clave: veces }`: `j:<id>` una técnica, nueva o mejorada; `p:<id>` una pasiva;
  `ramen` y `bolsa`). `Game.mejorasPartida()` las ordena: técnicas, pasivas, y el ramen y la bolsa, cada grupo de más a
  menos. `mejorasHtml` (`js/ui.js`) pone cada una en un recuadro pequeño, «icono Nombre ×N» (`.jchip.mj`, como los del
  daño de los resultados), en filas centradas, con el título «Habilidades pasivas»: en la **pausa**, pestaña Partida,
  bajo las estadísticas (sin ninguna, «Sube de nivel para elegir tu primera mejora»; el apartado de antes con ese
  nombre, con el nivel de cada pasiva contando el Entrenamiento, se quitó); en los **resultados** (`res.mejoras`), bajo
  los números (hasta cuatro filas; si son más, se desplaza; sin ninguna, no sale). Lo comprado en el Entrenamiento no
  sale (unas horas de ese día, sí).
- **Técnica gratis** (`Save.freeStart` en `js/save.js`): siempre de su tipo. La de su ficha (`start`: Naruto, el Rasen
  Shuriken) o, si no tiene, la primera de sus favoritas que sea de su tipo o, si tampoco, **la primera de su tipo
  principal** en el orden de `SS.GENERIC_JUTSU` (Goku, la Ráfaga de Ki; Luffy, el Kunai Gigante; Sasuke, el Chidori;
  Ino, la Atadura del Árbol). Elegida así por Claude: para darle a alguien otra, ponerla en su `start`. (Antes, sin
  `start`, la Bijudama, `SS.START_JUTSU`, que ahora solo queda de último recurso.)
- **Cuentas de antes** (`migrate` en `js/save.js`): las técnicas compradas que el personaje ya no puede usar, o que ahora
  le salen gratis, se le quitan y **se devuelven sus ShuriKoins** (1.000 cada una, `SS.START_COST`); si llevaba de inicio
  una que ya no es suya, empieza con la gratis. Las misiones de daño con una técnica que ninguno de sus personajes puede
  usar se quitan, y las nuevas solo eligen técnicas que alguno puede usar (`genOffers`). Las técnicas **retiradas del
  juego** (`RETIRED` en `migrate`; unas horas del 05-12-2026 estuvieron ahí Kirin y el Oni Giri, que volvieron esa noche con
  un diseño nuevo y el mismo id; hoy no hay ninguna) que se habían comprado también se devuelven (1.000 cada
  una), y si se llevaba de inicio, se empieza con la gratis. Si al cargar la cuenta se devuelve algo, se guarda en el
  momento (`Save.load`; antes no, y la devolución podía repetirse en cada carga hasta que algo guardara la cuenta).
- **Entrenamiento**: la pestaña **Habilidades** enseña las técnicas de su tipo (ver **El Entrenamiento es de cada
  personaje**, abajo).
- **Cuántas tiene cada tipo** (las 76 que salían en partida al ponerse la regla): Luz 10, Oscuro 10, Eléctrico 9, Normal
  9, Fuego 9, Fantasmal 8, Agua 6, Tierra 6, Natural 4, Viento 4 y **Psíquico 1** (la Atadura del Árbol): los personajes
  solo Psíquico (Ino, Chaoz, Ginyu, Illumi y Finral) tenían **una sola técnica** en toda la partida. Esa misma noche
  llegaron cinco ataques en línea con tipo (ver **Perfiles de ataque**): 81, con Fuego 10, Tierra 7, Natural 5, Viento
  5 y **Psíquico 2** (más la Transferencia Mental). Y luego seis de Ataque en círculo a distancia: **87**, con Normal 11,
  Tierra 8, Viento 6 y **Psíquico 4** (más la Atadura Psíquica y los Lazos del Destino). Y cuatro de Ataque en círculo
  bajo el jugador: **91**, con Agua 7, Viento 7 y **Psíquico 6** (más el Spiritual Message y el Tsukuyomi). Y el Gomu
  Gomu no Gatling: **92**, con Normal 12. Y cuatro de Estallido de proyectiles: **96**, con **Natural 8** y Viento 8. Y
  nueve de Meteoritos: **105**, con Eléctrico 10, Agua 8, Fantasmal 10, Natural 10, Tierra 10 y Psíquico 7. Y siete de
  Proyectil recto: **112**, con **Psíquico 10**, Agua 10 y Viento 10. Y se retiró Kirin (05-12-2026, a petición): **111**,
  con Eléctrico 9. Y esa noche volvió Kirin con un diseño nuevo y se retiró el Oni Giri: **111**, con Eléctrico 10 y
  Normal 11. Y volvió el Oni Giri, de Viento, y el Destello Negro pasó de Normal a Oscuro: **112**, con Viento 11,
  Oscuro 11 y Normal 10.
- **Favoritas de otro tipo**: 20 personajes tienen en su `pool` una técnica que no es de su tipo y que ya no les sale:
  Chōji (Onda Explosiva), Ino (Flor de Cerezo), Kiba y Crocodile (Black Hurricane), Sai (Fantasmas Kamikaze), Itachi
  (Amaterasu), Minato (Hiraishin), Zoro (Shishi Sonson), Buggy
  (Cartas de Póker), Law (Barrera Androide), Hancock y Choso (Rayo de Ira), Mihawk (Tajo Antimagia), Ten Shin Han
  (Kiai), Yuki (Júpiter), Illumi (Resonancia), Zeno (Puño del Dragón), Gon (Ráfaga de Ki) y, desde que el Destello Negro es Oscuro (05-12-2026, por la noche),
  Roger y Shanks, que son Normal y era su técnica gratis (ahora empiezan con el Kunai Gigante: el usuario decidió
  dejárselo así). Siguen en su `pool` (no
  hacen nada) hasta que el usuario decida si se cambia el tipo de la técnica, el del personaje o la favorita.
- **Novedades**: «Cada personaje, con las técnicas de su tipo». **Traducciones**: `tools/i18n/<idioma>.part128.json`.

## La partida

- **Jugar entra directamente en partida**, sin pantallas intermedias, con el personaje elegido en la Colección y **la
  técnica inicial que tiene elegida en su Entrenamiento** (ver abajo; antes, las primeras de su `pool`).
- **Sin territorios** (29-11-2026): toda partida es igual, con la dificultad del primero (×1), su música (la pista
  `partida` de `js/audio.js`) y 1200 ShuriKoins por llegar al minuto 30. Hasta entonces se jugaba en el último territorio
  desbloqueado (`SS.LEVELS`: Aldea Oculta de la Hoja ×1, País de las Olas ×1,6, Aldea Oculta de la Arena ×2,5, Valle del
  Fin ×3,7, Aldea Oculta de la Lluvia ×4,8 y Cuarta Gran Guerra Ninja ×6,4), que ponía su dificultad (`mul`), su música,
  sus jefes por minuto y el premio de llegar al final, y aguantar 30 minutos desbloqueaba el siguiente. Todo lo suyo
  (datos, músicas, logros, jefes por minuto y la pantalla de Récords de entonces) está en `_retirado/territorios/`. Al
  abrir una cuenta de antes, el récord de cada territorio pasa a ser el récord de tiempo de la cuenta y sus misiones
  («… en <territorio>») se quedan sin territorio (`migrate` en `js/save.js`).
- **El Entrenamiento es de cada personaje** (18-11-2026): es el del personaje elegido (el de la caja de la pantalla de
  inicio, que se ve a su lado) y todo lo que se compra en él se guarda en su ficha de la cuenta (`d.chars[id]`) y solo
  cuenta en sus partidas. **Va en tres pestañas** (`SCREENS.train` en `js/ui.js`; desde el 05-12-2026, a petición del
  usuario; las mismas pestañas que Ajustes, `.set-tabs .atab`, y se recuerda la abierta mientras el juego está abierto):
  **Habilidades** (la primera, con cuántas tiene, «3/14»), **Pasivas** y **Tabla de tipos**. Sus iconos son siempre los
  mismos, con cualquier personaje (`TR_ICON`, a petición del usuario): desde la noche del 08-12-2026, los diseños del
  usuario para cada pestaña, **`i_habilidades`** (una estrella dorada en un remolino azul y lila, en un círculo morado)
  e **`i_pasivas`** (un escudo dorado con una estrella, un anillo de luz y una doble flecha verde hacia arriba, en un
  círculo morado), con sus originales en `assets/ui/src/icons/` y sus iconos de 128 px en `assets/ui/icons/`
  (`tools/pack-icons.ps1`; antes, el Rasen Shuriken y el de Regeneración; esa misma noche, unos minutos, los mismos
  dibujos en un cuadrado: en `_retirado/iconos-pestanas-entrenamiento-cuadrados/`), y el de la **tabla de tipos** (`i_tipos`, un diseño del usuario: desde la noche del 05-12-2026, un círculo de borde
  dorado con cuatro rombos y los símbolos de los 11 tipos alrededor de un orbe rosa con una estrella dorada; original en
  `assets/ui/src/icons/i_tipos.webp`, icono de 128 px en `assets/ui/icons/i_tipos.png`, con el mismo recorte que
  `tools/pack-icons.ps1`, pero solo ese: `tools\pack-attack-icon.ps1 -Sheet assets\ui\src\icons\i_tipos.webp -Cols 1
  -Rows 1 -Frame 1 -Out assets\ui\icons\i_tipos.png`; también en la pestaña «Tipos» de la pausa. El primero, un
  medallón dorado parecido, de esa misma tarde, está en `_retirado/icono-tabla-de-tipos-anterior/`). (Unas horas del 05-12-2026: el de su técnica
  gratis, el de Potencia y el rayo, `i_bolt`.) En el menú, su línea pasa a «Habilidades y mejoras de tu personaje». (Del 23-11 al 05-12-2026 era todo
  seguido: arriba las habilidades pasivas, debajo la técnica inicial y al final la tabla de tipos; antes del 23-11-2026,
  la técnica inicial arriba. El texto de entrada, «El entrenamiento de <personaje>: todo lo que compres aquí es solo
  suyo…», y la explicación bajo «Técnica inicial» se quitaron el 23-11-2026.)
  - **Habilidades** (05-12-2026): las técnicas que puede usar el personaje, **solo las de su tipo** (`SS.charJutsus`; ver
    **Cada personaje, solo con las técnicas de su tipo**). Arriba, un recuadro con sus tipos, cuántas tiene («Tienes 3 de
    14») y qué significa («Naruto solo puede usar las técnicas de sus dos tipos: son las únicas que le saldrán al subir
    de nivel en la partida. Compra las que quieras para poder elegirlas como técnica inicial…»). Debajo, las técnicas
    como **pequeñas tarjetas igual que las de los personajes de la Colección** (`.ccard.tk`: el icono del ataque y su
    nombre; todas grises), **agrupadas por tipo** (un grupo por cada tipo del personaje, con su etiqueta, cuántas tiene
    y una línea de puntos de su color; dentro, por clase, `TECH_ORDER`), con «EN USO» en la elegida y un candado (y el
    icono más apagado) en las que aún no tiene; y a su lado, **la ficha de la que se está viendo** (`tkDetail`): su icono
    en un recuadro del color de su clase (el de la subida de nivel), su nombre, su tipo y «Activa · <clase>», qué hace,
    su botón con lo que es para el personaje («En uso», «Elegir» o «Comprar · 1000»; debajo, «Es su técnica inicial…»,
    «Gratis: es su técnica de serie», «Comprada…» o «Cómprala para poder elegirla como técnica inicial») y **qué da cada
    nivel en la partida** (sus 5 niveles, `J.t`, numerados; el 5, el máximo, en rosa). Al abrir, se ve la que está en
    uso. Tocar una tarjeta muestra su ficha (sin redibujar las tarjetas); al pasar el ratón por una (o en la tocada, en
    pantallas táctiles) sale su botón, como el «Seleccionar» de los personajes: «Elegir», o su precio para comprarla.
    Elegir o comprar rehace solo las tarjetas que cambian, la ficha y los contadores (`trBindHab`).
    Con el panel ancho (`@container scr`, 600 px o más), la ficha va a la derecha (230-320 px) y se queda a la vista al
    deslizar, bajo la cabecera (`--hb-st`); estrecho (el panel a 1024 px, el móvil), va encima de las tarjetas, como la
    ficha de la Colección, y al tocar una tarjeta la pantalla sube hasta ella.
    **Técnica inicial**: la habilidad activa con la que empieza cada partida, de su tipo. La gratis es la suya de serie
    (`Save.freeStart`: ver arriba); las demás se compran **una vez** por **1.000 ShuriKoins** cada una (`SS.START_COST`,
    en `js/data/progression.js`) y quedan elegidas; luego se cambia entre las que tiene sin pagar («Elegir»). Se guardan
    en `techs` (las compradas) y `loadout` (la elegida, `[id]`); `Save.freeStart`, `Save.startTechs` y `Save.startTech`
    (en `js/save.js`) dicen cuál es la gratis, cuáles tiene y con cuál empieza (si la elegida ya no sale en partida o no
    es de su tipo, la gratis).
    (Del 20-11 al 05-12-2026 se elegía en un **desplegable** al final de la pantalla, con todas las técnicas del juego
    agrupadas por clase en una caja que se deslizaba; unas horas del 20-11-2026 fue un `<select>`, y antes, una tarjeta
    grande por técnica.)
  - **Pasivas** (20-11-2026; hasta el 05-12-2026, «Habilidades pasivas», arriba del todo): se sube el **nivel base** de las 8 habilidades pasivas de la partida
    (`SS.PASSIVES`): cada nivel comprado es un nivel con el que esa pasiva **ya empieza cada partida** (`initPlayer` en
    `js/game.js` la pone en `P.passives`: sale en el HUD desde el principio, cuenta para sus estadísticas y al subir de
    nivel se ofrece como mejora, desde ese nivel hasta su máximo de siempre). Su nombre, su icono y lo que da cada nivel
    son los de la pasiva. **Hasta 5 niveles base cada una, menos la Bolsa imantada, que llega a 2** (`TRAIN_MAX` e
    `IMAN_MAX`, con `PASSIVE_TRAINING`, en `js/data/progression.js`; desde el 23-11-2026: del 21 al 23-11-2026, 2 de
    todas, y antes, 10: ver abajo). El precio del primer nivel es el de la mejora a la que sustituye por lo que da cada
    nivel (Fuerza Ninja costaba 350 por un 5 %; Potencia, 700 por un 10 %), y cada nivel siguiente cuesta un 45 % más
    (`SS.trainCost`). Detrás de las 8 pasivas, en la misma lista, van las dos mejoras que no son pasivas de la partida
    (hasta el 23-11-2026 iban aparte, en «Otras mejoras»): **Puntos Vitales** (+2 % de crítico) y **Estrategia Nara**
    (+1 rebarajado por partida). `recalc` en `js/game.js` suma las del personaje que juega. Fortuna (+8 % de ShuriKoins
    y tickets) y Voluntad Inquebrantable (revivir una vez) no eran ninguna pasiva y se quitaron.

    | Mejora | Cada nivel | Niveles base | Precio de cada nivel | Todos | Sustituye a |
    | --- | --- | --- | --- | --- | --- |
    | Potencia | +10 % de potencia | 5 | 700, 1.020, 1.470, 2.130, 3.090 | 8.410 | Fuerza Ninja (+5 %) |
    | Agilidad | +5 % de velocidad de movimiento | 5 | 800, 1.160, 1.680, 2.440, 3.540 | 9.620 | Agilidad (+3 %) |
    | Bolsa imantada | +30 % de radio de recogida | 2 | 750, 1.090 | 1.840 | Atracción de Chakra (+10 %) |
    | Regeneración | +0,5 de vida por segundo | 5 | 880, 1.280, 1.850, 2.680, 3.890 | 10.580 | Recuperación (+0,2) |
    | Vitalidad | +10 % de vida máxima | 5 | 500, 730, 1.050, 1.520, 2.210 | 6.010 | Resistencia (+6 %) |
    | Sabelotodo | +10 % de experiencia | 5 | 700, 1.020, 1.470, 2.130, 3.090 | 8.410 | Sabiduría (+5 %) |
    | Armadura | +2 de armadura | 5 | 800, 1.160, 1.680, 2.440, 3.540 | 9.620 | Endurecimiento (+1) |
    | Manos ágiles | +20 % de velocidad de casteo | 5 | 1.650, 2.390, 3.470, 5.030, 7.290 | 19.830 | Sellos Rápidos (−3 % de recarga) |
    | Puntos Vitales | +2 % de crítico | 5 | 450, 650, 950, 1.370, 1.990 | 5.410 | — |
    | Estrategia Nara | +1 rebarajado por partida | 5 | 1.500, 2.180, 3.150, 4.570, 6.630 | 18.030 | — |
    | Destello Negro | +10 % de daño de los críticos (×1,5 → ×2) | 5 | 650, 940, 1.370, 1.980, 2.870 | 7.810 | — |
    | Ultra Instinto | +2 % de esquivar un golpe | 5 | 900, 1.310, 1.890, 2.740, 3.980 | 10.820 | — |
    | Codicia de Nami | +8 % de ShuriKoins por partida | 5 | 600, 870, 1.260, 1.830, 2.650 | 7.210 | — |
    | Mil Técnicas | empezar con 2 habilidades | 1 | 3.000 | 3.000 | — |
    | Fūinjutsu | sellar 1 habilidad | 3 (5 hasta el 18-12-2026) | 800, 1.160, 1.680 | 3.640 | — |

    **Cinco mejoras más (09-12-2026, a petición, con ideas de las mejoras de otro juego y nombres de anime)**, que
    tampoco son pasivas de la partida: **Destello Negro** (el Kokusen de Jujutsu Kaisen; idea del «Crítico Potente»:
    el crítico pasa de ×1,5 a ×2 con los 5 niveles, `hitEnemy`), **Ultra Instinto** (idea de los «Reflejos»; no se
    hizo de recarga porque eso ya lo da Manos ágiles: un 2 % por nivel de esquivar un golpe, que no hace daño y saca
    «¡Esquiva!», `hurtPlayer`; los golpes mortales del jefe final no se esquivan), **Codicia de Nami** (idea de la
    «Fortuna»: un 8 % por nivel más de ShuriKoins al acabar, aparte en el resumen, `endRun`), **Mil Técnicas** (Kakashi;
    idea del «Repertorio»: empieza con otra habilidad suya al azar, `initPlayer`) y **Fūinjutsu** (idea del «Veto»:
    cada nivel sella una habilidad, que ya no sale en las cartas, `choices`). El Fūinjutsu va aparte, debajo del
    Movimiento Inicial y como él, con los iconos de las habilidades que le pueden salir (`SS.charPool`): tocar una la
    sella o le quita el sello; se guardan en `d.chars[id].veto` (`Save.sealed`, `SS.sealedOf`). Sus iconos eran
    provisionales, dibujados en el código (`i_destello`, `i_instinto`, `i_fortuna`, `i_miltecnicas`, `i_fuin` en
    `js/sprites/icons.js`). Desde el 14-12-2026, cuatro tienen el diseño del usuario, en pixel art (originales en
    `assets/ui/src/icons/`, empaquetados a 128 px con `tools/pack-icons.py`, la versión en Python de
    `tools/pack-icons.ps1`, que da lo mismo): **Destello Negro**, un rayo negro con el borde rojo (`i_destello`);
    **Ultra Instinto**, una llama blanca (`i_instinto`); **Mil Técnicas**, dos pergaminos con el kanji 千 entre
    remolinos dorados (`i_miltecnicas`); y **Codicia de Nami**, la misma imagen que la Bolsa de ShuriKoins de la subida
    de nivel, un saco marrón con cordón rojo lleno de shurikens dorados (`i_bolsa`; `ART.i_fortuna = ART.i_bolsa`).
    Los del código solo se ven en un lienzo hasta que carga la ilustración. El Fūinjutsu sigue con el suyo.

    **Selector de personaje (09-12-2026, a petición)**: arriba del Entrenamiento, un desplegable con los personajes que
    tienes para elegir cuál mejorar, ordenados de más a menos niveles de Entrenamiento comprados (`Save.trainTotal`).
    Elegir uno lo pone en uso (`d.selected`), así que cambia también el protagonista de la izquierda y el de la partida
    (`trWhoHtml` y `trBindWho` en `js/ui.js`).

    **Equilibrado el 21-11-2026** (y deshecho en parte el 23): con las pasivas tan altas en partida (ver **Equilibrio
    de la partida**), los niveles base de todas a la vez se sumaban demasiado. En partidas simuladas, con 5 niveles de
    cada una (y 5 de crítico) un personaje **quieto** no moría nunca y uno torpe no bajaba del 97 % de vida; con 3,
    igual; con 2, el quieto aún muere hasta el minuto ~14 y hay que moverse. Por eso se dejaron en **2 niveles base**
    por pasiva y **2** de Puntos Vitales, y los niveles comprados de más **se devolvieron en ShuriKoins** al abrir la
    cuenta (`migrate` en `js/save.js`: lo que costó cada nivel quitado, a su precio; sigue ahí para cualquier tope que
    baje). El 23-11-2026 se volvió a **5** (salvo la Bolsa imantada): con todo comprado, ese personaje quieto vuelve a
    no morir, pero comprarlo todo cuesta 97.760 ShuriKoins por personaje. (Unas horas, los topes fueron los que daban
    al máximo lo mismo que la mejora de antes: Potencia 5, Agilidad 3…; luego 10 de todas.)
  - Todo va en `training` de cada personaje (`Save.trainLevel`). Las cuentas de antes del 20-11-2026 se pasan solas al
    abrirlas (`migrate` en `js/save.js`): cada mejora que era una pasiva pasa a la suya con lo mismo que daba,
    redondeando hacia arriba (Fuerza Ninja 10, +50 %, → Potencia 5; Recuperación 8, +1,6/s, → Regeneración 4), y
    Fortuna y Voluntad Inquebrantable se quitan y se devuelven los ShuriKoins que costaron.
  - Las cuentas de antes tenían un solo entrenamiento para todos (`d.training`): al abrirlas pasa entero a **cada
    personaje que ya tenían**, así no se pierde nada; los que se consigan después empiezan sin entrenar.
  - En la Colección, «Técnicas» muestra su técnica inicial elegida (y sus favoritas del `pool`, que le salen más a
    menudo al subir de nivel).
- **El jugador no golpea cuerpo a cuerpo**: solo hace daño con sus técnicas. (Sus golpes cuerpo a cuerpo,
  `PLAYER_MELEE`, y los ataques básicos de cada ficha, `attacks`, se quitaron el 02-12-2026; copia en
  `_retirado/limpieza-2026-12-02/`.) Los **enemigos sí** siguen golpeando cuerpo a cuerpo. Por eso toda partida
  empieza con una técnica: la elegida en su Entrenamiento o, si no llega ninguna, la gratis de su tipo
  (`Save.freeStart`) y, de último recurso, la Bijudama (`START_JUTSU`).
- **Gesto al lanzar**: el Proyectil recto y el Ataque distante en línea (y sus ataques con nombre: Rasen Shuriken, Bijudama,
  Kamehameha) se lanzan con el personaje haciendo su gesto hacia donde van (`gesture` en su perfil y `castGesture` en
  `js/game.js`). Se puede seguir moviendo.
  - El gesto es **un puñetazo al aire** (su animación `punch`, sin golpe ni efectos; empieza justo antes de su fotograma
    de golpe, `CAST_LEAD`, para que el puño se estire cuando sale la técnica). Los enemigos hacen lo mismo con su
    Tirador. En un diseño que trae un ataque (el Naruto de PixelLab: `ATACK`), ese ataque es su `punch`: su gesto al
    lanzar y su golpe como enemigo. (Levitar, `levitate`, que ningún personaje traía y era el gesto de lanzar levitando,
    y el golpe fuerte, `heavy`, se quitaron el 02-12-2026.)
- **Los cofres se rompen de un golpe** (de cualquier técnica), sean del tipo que sean; antes aguantaban 3, 5 y 8.
- **Los cofres se generan con el mapa** (21-11-2026; `MAP_CHEST`, `updateChests` y `mapChest` en `js/game.js`): ya
  no aparecen cada cierto tiempo junto al personaje; hay que **recorrer el mapa para encontrarlos**. El terreno se reparte
  en casillas de 480 px del juego y cada una tiene un cofre con un 45 % de probabilidad (hasta el 21-11-2026, un 60 %:
  se bajó un 25 %), en un sitio al azar a más de
  60 px de sus bordes, sin pisar obstáculos, mesetas, charcos ni el vacío (si el sitio elegido no vale, prueba otros 5; si ninguno
  vale, esa casilla se queda sin cofre), y a más de 170 px de donde empieza el terreno (así no hay ninguno nada más
  empezar o cambiar de terreno). Sitio y tipo salen de la semilla del terreno: en una partida, siempre los mismos.
  Sale ~1 cofre por cada 510.000 px²: andando sin parar, uno cada 27-40 s. Solo existen (como objetivos y obstáculos)
  los que quedan a menos de 560 px del personaje; a más de 760 se quitan y vuelven a estar al regresar. Los rotos se
  apuntan en su terreno (`world.chestsOpen`) y ya no vuelven. Cada terreno nuevo (cada 5 minutos) trae los suyos: los
  que quedaban sin romper se van con el anterior. Dentro de las grietas no hay.
- **Aspecto de los cofres** (21-11-2026): pixel art, un **cofre de madera roja** con la tapa abombada, bordes y
  esquinas de oro y una cerradura dorada (original en `assets/pickups/src/cofre-oro.webp`, 1536×1024 con el fondo
  blanco; `assets/pickups/cofre.png`: sus píxeles de verdad, 43×36 en una celda de 45×45, con
  `tools/pack-pixel.ps1 -Per 20`; `cofre-icono.png`, su versión de 128 px para Novedades). Mide ~25 px del juego de
  ancho y ~21 de alto (algo menos de la mitad que un personaje) y se dibuja con los píxeles nítidos. Es un solo dibujo, quieto. **Al romperlo** se aplasta (0,07 s), salta
  5 px estirándose (0,13 s) y se desvanece (0,16 s) tras una nube de humo que sale a mitad del salto, mientras sale su
  botín con un anillo de luz naranja (dorado y más grande en el raro); desde el golpe ya no es un objetivo ni un
  obstáculo. Todos se ven iguales, aunque siguen siendo de 3 tipos para el botín; el raro (`tier` 2) lleva un contorno
  dorado que parpadea. Destello blanco al recibir el golpe. Medidas y tiempos en `CHEST`, al principio de
  `js/game.js` (`ax`, `ay`: el punto del dibujo que va sobre su posición, el centro del suelo que pisa). Radio de
  choque con enemigos y proyectiles, 10.
  - Antes (18-11-2026), un cofre del tesoro de madera con la tapa abombada, flejes y remaches dorados y una cerradura
    de oro (119×110 en una celda de 123, `-Per 8.8`): en `_retirado/cofre-madera/`. Su entrada de Novedades lleva ya
    el icono del cofre de ahora (`cofre-icono.png`; el suyo, `cofre-madera-icono.png`, se quitó el 02-12-2026).
  - Antes aún (17-11-2026), un cofre de escamas de dragón oscuras con vetas de lava, cuernos, garras y un ojo en la
    cerradura, animado (9 fotogramas de 128×128: 7 de reposo con destellos de lava y 2 de la tapa que se abría): en
    `_retirado/cofre-escamas-dragon/`. Su entrada de Novedades lleva también `cofre-icono.png` (el suyo,
    `cofre-escamas-icono.png`, se quitó el 02-12-2026). Los primeros (madera, hierro y laca dorada, dibujados por
    código, con astillas de sus colores al romperse) están en `_retirado/cofres-pixel-codigo/`.
- **Botín de los cofres** (`chestLoot` en `js/game.js`). Son de 3 tipos: normal (66 %), mejor (27 %) y raro (7 %)
  (hasta el 21-11-2026 salían hasta 3 a la vez junto al personaje, uno cada 16-24 s). Siempre sueltan una bolsa de ShuriKoins (6-12, 16-28 y 40-70, un 5 % más
  cada 2 minutos) y experiencia (5, 14 y 36, un 18 % más cada 2 minutos), y además 1, 2 o 3
  objetos al azar (y un 25 % de las veces, uno más) con estos pesos: Ramen Ichiraku 26 (cura el 25 % de la vida),
  Imán 9 (atrae toda la experiencia y los ShuriKoins del suelo; hasta el 21-11-2026 se llamaba Byakugan), Sello
  explosivo gigante 8 (acaba con los enemigos de la pantalla; a los jefes, un 5 %): por objeto, ramen 60 %, Imán 21 %
  y sello 19 %. Además, a veces una llave de la Tienda (desde el 01-12-2026: normal 3 %, rara 0,8 %, legendaria
  0,1 %; ver **Tienda**). (Hasta el 01-12-2026 también un ticket de invocación, peso 0,3 / 1,2 / 5 según el tipo: ver **Tienda**.
  La suerte, que subía el raro, los tickets y el objeto de más, se fue con la Fortuna del Entrenamiento; su factor,
  que ya no subía nada, se quitó del código el 02-12-2026.)
- **Sin Píldora de soldado ni Pergamino secreto** (21-11-2026): **se quitaron del juego por completo**. La Píldora de
  soldado (+35 de chakra) salía en los cofres; el Pergamino secreto (una subida de nivel más) salía en los cofres (el
  raro traía uno seguro) y lo soltaban los enemigos élite la mitad de las veces. Primero se quitaron de los cofres y
  luego de todo: de los élite, de los objetos que se pueden recoger (`drop` y `collect` en `js/game.js`) y el icono de
  la píldora (`i_pill`, de `js/sprites/icons.js`; el del pergamino, `i_scroll`, se queda: es el icono por defecto).
- **Cofre maldito** (21-11-2026; `VAULT`, `mapVault`, `openVault`, `pushFromVaults` y
  `drawVaultBars` en `js/game.js`): un segundo cofre, **más raro y un 50 % más grande** que el normal.
  - **Aspecto**: pixel art de madera roja con herrajes de hierro oscuro agrietados de luz roja, remaches de rubí y una
    cerradura con un emblema demoníaco (original en `assets/pickups/src/cofre-maldito.webp`, 1254×1254 con fondo
    blanco; `assets/pickups/cofre-maldito.png`: 160×133 en una celda de 164, con `tools/pack-pixel.ps1 -Per 7`, una
    cuadrícula más fina que la de su dibujo, que con `-Per 20` perdía las grietas y el emblema; `cofre-maldito-icono.png`,
    128 px, para Novedades). Mide ~38 px del juego de ancho y ~32 de alto (`k` 4,2) y se dibuja nítido, con una sombra más
    grande.
  - **Dónde sale**: también **con el mapa**, en su propia cuadrícula de casillas de 960 px (cada una con un 60 % de
    probabilidad, a más de 110 px de sus bordes, sin obstáculos ni mesetas debajo ni a sus lados, ni un charco debajo, a más de 220 px de donde
    empieza el terreno y a más de 90 px de cualquier cofre normal): ~1 por cada 1,5 millones de px², **3 veces menos que
    el normal** (4 antes de que los normales bajaran un 25 %). Entra y sale con los normales (a menos de 560 px, fuera a más de 760), los abiertos se apuntan en
    `world.chestsOpen` (claves `v…`) y cada terreno trae los suyos.
  - **Cómo se abre**: las técnicas no le hacen nada (no está entre los objetivos). Hay que **quedarse a su lado 3
    segundos** (`hold`): a menos de 12 px (`reach`) de su borde, una elipse de 17 × 8 px sobre su suelo (`rx`, `ry`) que
    además es **sólida** para el personaje, los enemigos y sus proyectiles. Mientras, sale encima una **barra de
    apertura** (pixel art, 32 × 3 px con un contorno morado oscuro, que se llena de rojo), el cofre **tiembla cada vez
    más** y se le enciende un **contorno rojo**, con un chasquido por cada segundo. Al alejarse, lo ganado baja el doble
    de deprisa (`drain`). Al abrirse se rompe como el normal (algo más lento, con más humo), con un anillo rojo y un
    temblor de cámara.
  - **Siempre sube un nivel** (16-12-2026, Sergio, que los llama «baúles»: «cuando se abra un baúl se debe subir
    siempre de nivel»; `nivelRegalo`): al abrirse, el personaje sube un nivel entero, con su elección de mejora y
    «+1 nivel» sobre él, sin perder la experiencia que llevaba hacia el siguiente. Los cofres normales, no.
  - **Botín**: lo de un cofre normal de su tipo (normal, mejor o raro, con las mismas probabilidades), a veces una
    **llave de la Tienda** (desde el 01-12-2026: normal 40 %, rara 15 %, legendaria 4 %, única 0,3 %; ver **Tienda**).
    (El hueco para un objeto especial, `VAULT_SPECIALS`, que nunca tuvo ninguno, se quitó el 02-12-2026.) Hasta el
    01-12-2026 traía también **siempre un ticket de invocación** y un **lote de 10 tickets** con un 20 % de
    probabilidad (`ten`), que se veían en el suelo con su icono y un halo dorado (`TICKET`, `TEN_TICKETS`) y al
    cogerlos salía «+1 TICKET» o «+10 TICKETS» en la esquina (`UI.ticketFlash`); se quitaron con la Invocación (ver
    **Tienda**; sus iconos, en `_retirado/invocacion/iconos/`).
- **El personaje siempre mira hacia donde ataca** (`facingLocked` y `aim` en `js/game.js`): en el gesto de lanzar una
  técnica, de principio a fin del puñetazo; al lanzar una
  técnica a distancia hacia un enemigo (Proyectil recto, Ataque distante en línea y sus ataques con nombre: Rasen Shuriken,
  Bijudama, Kamehameha), hacia allí durante 0,35 s (`AIM_HOLD`) o lo que dure el rayo. Mientras, aunque corra hacia el
  otro lado, no se gira. Las técnicas que salen en todas direcciones o caen alrededor (Estallido,
  Meteoritos, Ataque en círculo) no le giran. El resto del tiempo mira hacia donde se mueve. (Lo que hacía en los golpes
  cuerpo a cuerpo y en el definitivo se fue con ellos el 02-12-2026.)
  - **8 direcciones** (los diseños nuevos, desde Luffy, que traen al personaje dibujado en 8 direcciones). Además de
    izquierda o derecha (`P.face`, para las animaciones dibujadas de lado), el personaje mira en una de 8 direcciones
    (`P.look`): hacia donde se mueve o, al lanzar una técnica, hacia donde va (también arriba, abajo y en diagonal).
    - **Animaciones en 8 direcciones** (`dirAnims` en la ficha; Luffy: reposo, caminar, correr y sus dos puñetazos;
      Naruto: todas, reposo, correr, ataque, golpe recibido y derrota): se dibujan en la dirección en la que mira, cada
      una con su propio dibujo (también el gesto de lanzar, hacia donde va la técnica). Sus eventos (el temblor y el
      anillo, `spawnEv`) se colocan siguiendo esa dirección. Las animaciones que no tenga en 8 direcciones se dibujan de
      lado, como las de todos.
    - (Las **vistas de cada animación**, `views`, del diseño de Naruto de ChatGPT, con su balanceo al correr, `sway`, y
      las **vistas fijas**, `dirs`, del diseño anterior de Luffy, que ya no usaba ningún personaje, se quitaron de
      `js/sprites/anim.js` el 02-12-2026.)
    - En los menús y como enemigo se usan de lado (la columna `side`). Los personajes sin 8 direcciones no cambian.
- **No hay rondas: la partida va por tiempo.** Arriba en el centro, un reloj (`#hud-timer`) cuenta el tiempo que llevas
  sobreviviendo; en el móvil va en la fila del HUD. Cada 5 minutos cambia el terreno (hasta el 02-12-2026, el personaje
  además lo celebraba).
  - **Encima del reloj** (21-11-2026; `#hud-timer .info`, en `UI.hud` de `js/ui.js`), 6 px por debajo de la barra de
    experiencia y 8 px por encima del reloj (hasta el 02-12-2026, 4 y 4): el **nombre del terreno actual**, con su color
    (dentro de una grieta, «Grieta Dimensional»; al minuto 30, el Santuario Celestial), y los **enemigos derrotados**
    (calavera, `i_skull`) y los **jefes derrotados** (la cara de Kurama, `i_kurama`, desde el 02-12-2026; antes, el
    trofeo: los del mapa y los de las grietas) en la partida. Los dos iconos, a 15 × 15 px. `assets/ui/icons/i_kurama.png`
    (76 × 76) es su cabeza recortada a mano de su imagen quieta de frente
    (`assets/bosses/src/kurama/Idle/rotations/south.png`), con un contorno oscuro de 1 px. Los enemigos derrotados iban antes en el recuadro de la derecha,
    junto a los ShuriKoins y los tickets; ahora solo están aquí. (Ese recuadro, `#hud-loot`, lleva desde el 01-12-2026 los
    ShuriKoins y las llaves de la Tienda ganadas en la partida, cada tipo con cuántas.) Debajo del reloj sigue lo urgente (la grieta abierta y
    sus segundos, la llegada del jefe final). La barra del jefe bajó a 112 px del borde (antes, 92) para no pisarlo.
- **Terrenos que cambian cada 5 minutos** (ver **Terreno de los mapas**). Toda partida empieza
  en el primer terreno, el Bosque de Konoha, y cada 5 minutos cambia al siguiente, siempre en el mismo orden: **6
  terrenos** hasta el minuto 30 (`SS.TERRAINS` en `js/data/levels.js`). El cambio es en el sitio y el terreno nuevo se
  genera alrededor del personaje, centrado en él y con sitio libre a su alrededor (un cuadrado: sin elementos a menos
  de 120 px, ni charcos a menos de 208, ni mesetas a menos de 224); enemigos y botín siguen donde estaban (los enemigos que caen
  dentro de un obstáculo o de una meseta se apartan) y los cofres se van con el terreno anterior: el nuevo trae los suyos.
  - **Cambio fluido y difuminado** (`fade` en `js/game.js`, `FADE_T` = 1,6 s): el terreno anterior (su suelo y sus
    objetos, sin los personajes) se dibuja encima del nuevo cada vez más transparente y más desenfocado, mientras los
    objetos del nuevo aparecen poco a poco. Al entrar en una grieta o volver de ella, lo mismo con la imagen de la
    pantalla de antes (0,9 s). Ya no hay destello blanco.
  - **Aviso con el nombre del terreno** (`#terrain-pop`, `UI.terrainPop`): al empezar la partida, en cada cambio, al
    minuto 30 y al entrar en una grieta aparece arriba, difuminándose al llegar y al irse (3 s), el nombre del terreno
    con su color (`color` en `SS.TERRAINS`) y, encima, cuál es: «Terreno 1 de 6», «5 minutos · Terreno 2 de 6»…,
    «Minuto 30 · Batalla final» o «Grieta Dimensional». Hay **dos terrenos extra**:
  - El de la **batalla final**, desde el 05-12-2026 el **Santuario Celestial** (`SS.FINAL_TERRAIN`, `cielo`): una
    plataforma de mármol blanco y oro flotando entre las nubes, **dibujada por código aparte de los demás** con el
    diseño de una ilustración del usuario (ver
    **Santuario Celestial**, en **Terreno de los mapas**). Al minuto 30 se cambia a él, con el centro de su rosa de los
    vientos en el personaje; no se puede salir de su barandilla (unos 1150 × 1000-1095 px por dentro) y la batalla
    contra Shenlong es dentro. Los enemigos que quedan fuera se quedan en su borde, los cofres de fuera
    desaparecen y el botín de fuera vuela hacia el personaje. Hasta el 05-12-2026 era el Coliseo Final.
  - El de las **grietas**, el **Coliseo Final** (`SS.RIFT_TERRAIN`, `coliseo`), una arena cerrada en un **cuadrado de
    656 px de lado** alrededor de su centro (`RIFT_R` en `js/game.js`: 328; hasta el 02-12-2026, un círculo de 370 px
    de radio, y hasta el 21-11-2026, de 230). Cuando era también el de la batalla final, allí era un cuadrado de 992 px
    de lado centrado en el personaje (`arena` en `TUNE.coliseo` de `js/terrain.js`: 496, la mitad del lado; hasta el
    02-12-2026, un círculo de 560 px de radio, de la misma superficie, y hasta el 21-11-2026, de 360).
  - **Terreno 1: Bosque de Konoha** (`bosque`), el primer mapa de toda partida. **Terreno 2: Marineford**
    (`marineford`), del minuto 5 al 10. **Terreno 3: Planeta Namek** (`namek`), del 10 al 15. **Terreno 4: Shibuya
    Town** (`shibuya`), del 15 al 20. **Terreno 5: Palacio de las Sombras** (`palacio`), del 20 al 25. **Terreno 6:
    Continente Oscuro** (`continente`), del 25 al 30 (ver **Terreno de los mapas**).
  - Todos los terrenos tienen su escenario, y **han de tenerlo**: no hay suelo neutro (el bioma de respaldo `vacio` de
    `js/world.js`, tierra oliva sin obstáculos para un terreno sin escenario, se quitó el 02-12-2026).
  - **Todos con el mismo terreno** (02-12-2026; ver **Terreno de los mapas**): de uno a otro solo cambian los colores
    de su suelo y sus elementos (los objetos de su temática). Además de los obstáculos, hay:
    - **Mesetas**, un segundo nivel que no se puede atravesar (ni el personaje ni los enemigos; desde la noche del
      02-12-2026, tampoco los proyectiles, que chocan con ellas; antes pasaban por encima), con una red de caminos que
      siempre queda libre y zonas más cerradas por las que cuesta más avanzar.
    - **Charcos**: de **agua**, que frena (a 0,55 de la velocidad, al personaje y a los enemigos); de **lava**, que
      quema al personaje mientras la pisa y 3 s después (el 3 % de su vida máxima cada 0,5 s, al menos 2, sin que le
      valga la armadura); y de **electricidad**, que le hace ir ×1,4 más rápido mientras la pisa.
    - **Elementos pequeños que se rompen** con las técnicas (de un golpe) y un 20 % de las veces sueltan un objeto:
      Ramen Ichiraku, Imán o Sello explosivo gigante.
    - En el Santuario Celestial, el Coliseo Final y las grietas (mundos cerrados) no hay mesetas ni charcos.
  - La dificultad sube un escalón cada 2 minutos (`WAVE_T` y `wave()` en `js/game.js`: 1 al empezar, 16 al minuto 30):
    el ritmo de las técnicas de los enemigos y el botín (la vida, el daño y el ritmo de aparición de
    los enemigos crecen por minuto: ver **Enemigos**). Además, **hordas** de uno o dos tipos cada 2 minutos (las grandes, cada 6) y **jefes en el mapa** cada 3
    (ver **Equilibrio de la partida**). (Los jefes por minuto de cada territorio, `bosses`, se quitaron con ellos el
    29-11-2026; ninguno tenía.)
- **Enemigos: de momento, los personajes de la Colección** (todos los que tienen hoja de animación, **menos el que se
  juega**). Es una primera prueba: todo lo que se puede retocar está junto, en `FOE`, al principio de `js/game.js`.
  - **Más duros cada 5 minutos** (18-12-2026, Sergio: «que conforme pasen los minutos 5, 10, 15, 20, 25, 30 vaya
    aumentando gradualmente la defensa de los enemigos y el daño»; `FOE.tramo`, `foeTramo`): por cada tramo cumplido,
    hasta el 30, +4 % de defensa (`e.def`: para ese tanto por ciento del daño que les haces) y +8 % de daño, sobre su
    escala del minuto de siempre (minuto 30: 24 % y +48 %). Valores de Claude.
  - **Vida ×2 desde el principio** (18-12-2026, Sergio: «los enemigos deben tener más vida y más defensa desde el
    principio de la partida, auméntalo un ×2 en todos los modos»; `FOE.hp`): vida base 24, 34, 48, 66 y 90 (antes 12,
    17, 24, 33 y 45). Todas las dificultades (la suya, `dif.hp`, encima), el Desafío semanal y las grietas; también
    élites y hordas; los jefes, no. Unas horas, además, defensa ×2 desde el minuto 0 (solo les llegaba la mitad del
    daño: `FOE.toma` 0,5, en `e.def`); esa noche, a petición («quita lo de que solo les llegue la mitad del daño que
    hago»), `FOE.toma` 1: les llega todo, salvo la defensa de los tramos de 5 minutos. El Sello explosivo gigante se
    salta la defensa (`o.mata`).
  - **Lo que dejan sus ataques sigue haciendo daño** (18-12-2026, Sergio: «los ataques de los enemigos que dejan unas
    estelas o unas explosiones tienen que seguir haciendo daño»; `QUEDA`, `quedaDano`, `updateZonas`): las explosiones
    (`explodeAt`), los saltos al caer, los golpes de los jefes de las grietas que dejan algo en el suelo (`gjBoom`,
    descargas, pinchos, sismo) y los relámpagos de Shenlong dan, mientras se ven, la mitad de su daño cada 0,45 s si
    estás dentro (con un muro en medio, no). Valores de Claude.
  - **Si no hay ningún otro personaje** (pasaba cuando solo estaba Naruto), el enemigo es **el propio personaje que se
    juega** (`initFoes`). Y si al empezar ninguno puede salir aún por su rareza (`FOE.from`: los Únicos, como Naruto,
    salen desde el minuto 8), sale igualmente uno de ellos (`addFoe`): siempre hay enemigos desde el principio. (Con
    Naruto solo, todos los enemigos eran Narutos Únicos, con su vida, su daño y su Tirador, desde el primer minuto.)
  - **Salen continuamente y cada vez más:** `FOE.rate` = 0,25 + 0,2 × minuto + 0,004 × minuto² enemigos por segundo
    (1,35 al minuto 5, 2,65 al 10, 5,85 al 20, 7,75 al 25; hasta el 15-12-2026, 0,35 + 0,3 × minuto:
    0,35, 1,85, 3,35, 6,35 y 7,85; ver **Equilibrio del 15-12-2026**; ×0,4 mientras hay un jefe y ×0,5 mientras llega una horda; hasta el 16-12-2026, ×2,5 justo después de una oleada grande; hasta el 30-11-2026, ×0,75 en el modo fácil, que se quitó),
    por fuera de la pantalla y a partir del segundo 2 (desde el 16-12-2026, también antes: ver la emboscada, abajo). Y
    **al principio, muchos más** (16-12-2026, a petición de Sergio, con el vídeo de otro juego de referencia: «salen
    muy pocos enemigos al principio; debes tener que estar todo el rato en movimiento»): `FOE.rateIni` [0,6, 8], 0,6 por
    segundo más al empezar, que se van quitando hasta el minuto 8 (`foeRate`): 0,85 al empezar (antes, 0,25: casi nunca
    había más de uno en pantalla y, quieto, los enemigos se morían solos), 1,1 al minuto 2, 1,6 al 5 y desde el 8, lo de
    siempre. En el bot de pruebas, quieto se muere en 30 s a 2,5 min según el personaje; moviéndose, aguanta.
    Esa misma tarde, más aún «nada más empezar» (Sergio): `FOE.rateIni` [0,9, 8] (1,15 por segundo al empezar, 1,3 al
    minuto 2, 1,7 al 5), caben 6 más a la vez al principio (`FOE.capIni` [6, 8]: 20 al empezar, 30 al minuto 2, lo de
    siempre desde el 8) y **la emboscada** (`FOE.ini`, `emboscada`): en cuanto hay 3 personajes enemigos preparados
    (hacia el segundo 1), 10 enemigos rodeando al personaje justo fuera de la pantalla, que entran enseguida. Antes, el
    primero salía hacia el segundo 3 y casi nunca había más de uno en pantalla en los 15 primeros; ahora hay 7-9 desde el segundo 2 y
    unos 13 al 15. En partidas simuladas, el personaje recién conseguido dura lo mismo que antes (mediana, 7 min).
    **Esa noche, menos** (Sergio: «haz que aparezcan menos enemigos al principio», con los enemigos ya más fuertes y
    los personajes con menos vida desde las PRs #109 y #111): `FOE.rateIni` [0,35, 8] (0,6 por segundo al empezar,
    0,85 al minuto 2, 1,4 al 5), sin los de `FOE.capIni` (14 a la vez al empezar) y una emboscada de 5 (`FOE.ini.n`).
    En partidas simuladas del personaje recién conseguido (24 con cada opción, bot que esquiva), a los 15-30 s hay 4-5
    vivos y 2-3 en pantalla (antes, 13-14 y 9), mueren 3 de 24 antes del minuto 2 (antes, 6) y la mediana sube de 4 a
    7 min. Va junto con los niveles más baratos (ver **Niveles**). **El 17-12-2026, un poco menos** (Sergio: «haz
    que salgan un poco menos de personajes al principio de una partida»): `FOE.rateIni` [0,2, 8] (0,45 por segundo al
    empezar, 0,7 al minuto 2, 1,3 al 5) y una emboscada de 4. En partidas reales de 90 s (quieto, sin morir), salen 18
    en los primeros 30 s (antes, 23); en las simuladas (12 personajes recién conseguidos), a los 15 s hay 4 vivos y 2
    en pantalla (antes, 6 y 3), y 10 de 12 siguen vivos al minuto 12 (antes, 8 de 12).
    Desde el minuto 3 llegan en grupos del mismo personaje (de 1 a 3;
    hasta 5 desde el minuto 8). Como mucho, `FOE.cap` = 14 + 6 × minuto vivos a la vez (hasta 160; hasta el 15-12-2026,
    20 + 6 × minuto).
  - **Su vida crece con el minuto** (desde el 21-11-2026; ver **Equilibrio de la partida**): la base de su rareza
    (`FOE.hp`: Común 12, Raro 17, Épico 24, Legendario 33, Único 45) × (1 + 0,2 × minuto + 0,009 × minuto²)
    (`FOE.hpCurve`, `foeHpMul`): ×3,9 al minuto 10, ×8,6 al 20, ×11,6 al 25, ×15,1 al 30. Un Común: 12 al empezar, 47
    al minuto 10, 103 al 20, 140 al 25 (hasta el 15-12-2026, base 18 a 68 × (1 + 0,1 × minuto + 0,012 × minuto²): 18,
    58, 140 y 198; esa mañana, 0,006 × minuto²: 18, 47, 97 y 131; antes del 21-11, un 10 % más cada minuto). El daño
    (`FOE.dmg`: 10, 11, 12, 13 y 14 según la rareza) × (1 + 0,042 × minuto + 0,0008 × minuto²) (`FOE.dmgCurve`,
    `foeDmgMul`: ×1,2 al minuto 5, ×1,5 al 10, ×2,2 al 20, ×2,6 al 25, ×3 al 30), y nunca menos de 10 por golpe
    (`FOE.golpeMin`). Un Común: 10 al empezar, 15 al minuto 10, 22 al 20, 26 al 25 y 30 al 30 (desde la noche del
    16-12-2026, ver **Daño de los enemigos como en el juego de referencia**; esa tarde, al menos 30 por golpe, ver
    **Golpe mínimo de 30**; del 15 al 16-12, 4 a 12,5 × (1 + 0,16 × minuto + 0,005 × minuto²): un Común, 4, 12, 25 y 33;
    hasta el 10-12-2026, 4 × (1 + 0,12 × minuto): 4, 9, 14 y 16; del 10 al 15-12, 6 ×
    (1 + 0,12 × minuto + 0,025 × minuto²): 6, 28, 80 y 118; esa mañana, 5 × (1 + 0,12 × minuto + 0,004 × minuto²): 5,
    13, 25 y 33; ver **Más daño de los enemigos** y **Equilibrio del 15-12-2026**). (Hasta el 29-11-2026 ambos se multiplicaban además por el del territorio, `mul`.) La experiencia que sueltan, de 1 a
    8 según la rareza, × (1 + 0,1 × minuto) (`FOE.xpCurve`: ×2 al minuto 10, ×3,5 al 25).
  - **Élite:** probabilidad 0,5 % + 0,08 % × minuto; ×7 de vida, ×1,6 de daño, ×12 de experiencia, algo más lentos y
    con la mancha dorada. Sueltan además su botín de élite: 10-25 ShuriKoins siempre, Ramen Ichiraku un 35 % de las
    veces y, desde el 01-12-2026, una llave de la Tienda (normal 1 %, rara 0,2 %; ver **Tienda**). (Hasta el 01-12-2026, también un ticket de invocación un 6 % de las veces, `TICKETS.elite`, y los enemigos
    normales un 0,09 %, `TICKETS.foe`; hasta el 21-11-2026, el Pergamino secreto la mitad de las veces.)
  - **Todos atacan cuerpo a cuerpo:** van hacia el jugador (andando con `walk` o corriendo con `run` según su
    velocidad: 53 px/s × la de su ficha desde el 11-12-2026, un 20 % más rápidos, a petición; 44 hasta entonces y 40 hasta el 21-11-2026; el jugador va a 64), se paran a 24 px (`FOE.reach`; a 40 px los que llegan por
    debajo, para no taparlo) y le dan un **puñetazo** con su animación `punch` cada 1,3 a 1,9 s. El daño llega en el
    fotograma de golpe y solo si sigue a su alcance, así que se puede esquivar. Ya no hacen daño solo por tocarle.
  - **Los de rareza Épica o más tienen además una técnica a distancia: el Tirador** (guarda las distancias y dispara
    proyectiles; ver **Perfiles de ataque**), el único perfil de ataque de enemigo (`SS.foeSkillOf`). Lo lanzan cada
    pocos segundos (más a menudo a medida que sube la dificultad) si están en pantalla. (Hasta el 02-12-2026 había
    otros 3 perfiles de enemigo sin diseño, Onda, Rayo y Meteorito individual, repartidos por turnos o fijos en la
    ficha, `foeSkill`, y los que tenían uno solo golpeaban cuerpo a cuerpo; se quitaron y desde entonces **todos los
    que tienen técnica a distancia lanzan el Tirador**.)
  - **Enemigos con papel** (desde el 11-12-2026, a petición: `FOE_ROL` en `js/game.js`): algunos de los que salen
    llevan uno de seis papeles. Los que tienen papel no lanzan el Tirador. **Sin símbolo encima de la cabeza** desde el
    18-12-2026 (Sergio: «quita la señal que sale arriba de la cabeza de los enemigos que indica los ataques que van a
    hacer»; hasta entonces, pixel art de 9 px, `ROL_ICON`/`drawRoles`: escudo celeste, cruz verde, flecha naranja y rayo
    amarillo): se les reconoce por lo que hacen y por sus avisos en el suelo.
    Cada papel sale desde su minuto, con probabilidad `p[0] + p[1] × minuto` (como mucho `pMax`) y como mucho
    `max[0] + max[1] × minuto` vivos a la vez (hasta `max[2]`); los números los eligió Claude:
    - **Escudo** (escudo celeste; desde el minuto 1,5, 3,5 %, hasta 6 a la vez): se queda atrás (a 70-125 px) y cada
      5-7 s pone a hasta 3 compañeros a menos de 120 px (antes los élite y los más cercanos a ti) un **escudo** del 50 %
      de su vida máxima durante 8 s, que se lleva los golpes antes que la vida (`hitEnemy`; un golpe que se lleva entero
      sale en celeste). Se ve una burbuja celeste alrededor (`drawShield`), que parpadea su último segundo y medio, y una
      rayita celeste encima de su barra de vida; al romperse, trozos y un anillo (`shieldBreak`). Ni a sí mismo ni a los jefes.
    - **Cura** (cruz verde; desde el minuto 2, 3,5 %, hasta 6): también atrás; cada 4-6 s, si algún compañero a menos de
      100 px tiene menos del 90 % de su vida, suelta una onda verde que devuelve el 30 % de su vida máxima a todos ellos
      (parpadean en verde y les suben cruces). Ni a sí mismo ni a los jefes.
    - **Salto** (flecha naranja hacia abajo; desde el minuto 0,75, 4,5 %, hasta 10): si estás a 45-165 px y en pantalla,
      cada 4,5-6,5 s se agacha 0,4 s y salta hacia donde estabas (0,55 s de vuelo, 30 px de alto). **El círculo** (24 px
      de radio) sale en el suelo en cuanto se agacha y se va llenando hasta que cae; si sigues dentro, ×1,4 de su daño.
      Si le aturden o le atrapan antes de saltar, no salta.
    - **Rayo** (rayo amarillo; desde el minuto 1, 4 %, hasta 8): guarda las distancias (85-150 px) y cada 4,5-6,5 s, a
      menos de 200 px, **marca la trayectoria** hacia donde estás (una franja de 9 px de ancho y hasta 260 px, que paran
      los edificios) durante 0,9 s; luego dispara por ella (×1,3 de su daño si estás dentro). No cambia de dirección: se
      esquiva apartándose.
    - **Invoca** (18-12-2026, con la lista de Sergio de otro juego: «enemigos con personalidad: hay Pokémon que curan,
      ponen escudos, invocan ayuda, explotan o disparan rayos avisando en el suelo»; desde el minuto 2,5, 3 %, hasta 4):
      se queda atrás (90-150 px) y cada 8-11 s, si caben más enemigos (`foeCap`), marca en el suelo, a 22-42 px de él,
      2 círculos (+0,1 por minuto, hasta 4) del color de su tipo que se llenan en 0,9 s; de cada uno sale un enemigo sin
      papel, con la mitad de experiencia (`invocaStart`, `invocaSale`). Si cae antes, no sale ninguno.
    - **Explota** (18-12-2026, misma lista; desde el minuto 1,25, 4 %, hasta 8): corre un 20 % más deprisa; a menos de
      40 px de ti se para y se enciende: su círculo (38 px) sale en el suelo y se llena en 1 s mientras parpadea cada vez
      más deprisa; luego explota (×2 de su daño si sigues dentro, y su estela un rato: `QUEDA`) y desaparece sin contar
      como derrota ni soltar nada (`fuseStart`, `fuseTick`, `foeBoom`). Si le tumbas antes, no explota; si le aturden o le
      atrapan, se apaga y lo vuelve a probar.
    - **Los saltos, los rayos, las invocaciones y las explosiones son de su tipo** (tabla de tipos, `hurtPlayer`) **y de su color** (`SS.TIPOS[…].dot`; el
      cuerpo del rayo, `color`): el círculo y la franja, con un contorno oscuro y el borde de 2 px para que se vean sobre
      cualquier suelo (`drawTele`, `t.col`). Los élite usan su papel algo más a menudo (×0,75 de espera).
  - **Aura roja en sus ataques** (desde el 11-12-2026, a petición: «que los ataques de los enemigos tengan una cierta
    aura roja»; `FOE_AURA` en `js/game.js`): todos los proyectiles de los enemigos y de los jefes llevan debajo un halo
    rojo que late un poco (`drawEProjAura`; el del Tirador, estirado hacia donde vuela), y los rayos (los de los
    enemigos de rayo y el aliento de Shenlong) un borde rojo con una franja roja más floja por fuera (`drawBeamAura`;
    el halo de los de los enemigos de rayo era antes del color claro de su tipo). Sin sumar luz: con `lighter`, sobre
    la hierba verde, el rojo se ve amarillo, y flojo se ve marrón, por eso es fuerte cerca del ataque.
  - **Qué personajes salen:** no todos a la vez, sino un **grupo de 8** (`FOE.roster`) con su hoja descargada y
    preparada. Cada 75 s (`FOE.rotate`) entran 2 nuevos y, en cuanto están listos, se retiran los 2 más antiguos (dejan
    de salir; los que quedan vivos siguen). Los nuevos se eligen por rareza: al empezar solo Comunes y Raros; los
    Épicos desde el minuto 1,5, los Legendarios desde el 4 y los Únicos desde el 8 (`FOE.from`), y las rarezas
    altas ganan peso con los minutos (`FOE.weight` y `FOE.bias`).
    **Más variados desde el 17-12-2026** (Sergio: «que sean más variados»; cómo, elección de Claude): al elegir uno
    nuevo para el grupo, si ya hay otros de su anime, vale 0,35 veces menos por cada uno, y si hay otros de su tipo (el
    primero), 0,5 (`FOE.vario`); cada enemigo (o grupo) sale de uno de los preparados que no haya salido en las últimas
    veces (la mitad de los que hay; `foeElige`), así que se turnan; la emboscada espera hasta el segundo 3 a que haya 4
    preparados y cada uno de los suyos es de un personaje distinto; y durante los primeros 4 minutos el relevo es cada
    40 s en vez de cada 75 (`FOE.rotIni`). En partidas reales (4 con cada versión, 90 s, quieto), en los primeros 30 s
    salen 8 personajes distintos de 5 animes, y el que más se repite, 3-4 veces (antes, 6-7 personajes de 3-5 animes,
    y el que más, 5-7 veces); en 90 s, 11-12 personajes y el que más, 8 veces (antes, 10 y 11-14 veces).
  - **Se ven** con su hoja a 0,85 del tamaño del jugador (`FOE.scale`), con una **mancha roja** bajo los pies (dorada
    los élite) para distinguirlos del jugador, un **borde rojo** alrededor (desde el 21-11-2026, para que resalten:
    `FOE.outline`, `#ff2436`, de 1 px del juego, 2 px de pantalla en un monitor normal; también los élite y los jefes,
    los del mapa y los de las grietas; no lo lleva el jugador. El jefe final, sí (desde el 05-12-2026,
    salvo en su aparición; antes era una máscara de humo dibujada aparte con su propio borde granate). Es su silueta ensanchada, `o.outline` de `SS.Anim.draw` en
    `js/sprites/anim.js`, que se hace con cada fotograma reducido al preparar al enemigo (el de los jefes, la primera
    vez que se dibuja cada fotograma); desde el 28-11-2026 va ya junto con el fotograma en un solo lienzo, `withOl`,
    y cada enemigo es una sola imagen al dibujarlo: ver **Rendimiento con muchos enemigos y técnicas**),
    destello blanco al recibir un golpe y, al
    caer, su animación `dead` (hasta 1,4 s) y se desvanecen. Se apartan entre sí (radio 10 px, `FOE.r`): rodean al
    jugador en vez de amontonarse en el mismo punto.
  - **Muros** (desde el 15-12-2026, `FOE.rodeo`, `updateEnemies`, `wallSide` y `viaLibre` en `js/game.js`): el que
    choca con una meseta, un elemento del mapa o el Muro de Tierra empuja contra él 0,12 s y luego lo rodea pegado a
    él, por el lado por el que antes se acaba (o, si no se sabe, el que más le acerca a ti): va a lo largo del muro
    con un 30 % de su paso hacia él, así dobla sus esquinas sin despegarse, y lo deja en cuanto tiene 32 px de camino
    libre hacia ti. Si en 1,6 s apenas avanza (atascado en un rincón), prueba por el otro lado. Solo se da la vuelta
    (su cara) cuando su paso de lado es más del 30 % de su velocidad, y pegado a ti, si estás a más de 4 px a un lado.
    (Antes giraba su paso 1,25 rad mientras llevara 0,12 s contra el muro: al girar se despegaba, volvía de frente y
    chocaba otra vez, y cambiaba de lado y de cara cada fotograma, como si temblara contra la pared.)
  - **Barra de vida** encima de la cabeza, fina y discreta (`drawFoeBars` en `js/game.js`): solo la llevan los que ya
    han recibido daño (los que están enteros, no), roja y de 14 px del juego de ancho; la de los élite, dorada y de 20.
    Mide 1,5 px de alto (como poco, 2 px de pantalla), sobre un fondo oscuro, al 85 % de opacidad, y va 3 px por encima
    de la cabeza de su fotograma en reposo (así no salta con la animación). Se dibuja encima de los personajes y del
    decorado, para que no la tape nada. Todo se retoca en `FOE.bar` (`w`, `wElite`, `h`, `gap`, `alpha`). Los jefes
    no la llevan: tienen su barra arriba de la pantalla.
  - **Sin tirones:** cada personaje que entra en el grupo se prepara con `SS.Anim.prepare` (`js/sprites/anim.js`):
    se descarga su hoja, se descodifica fuera del hilo principal (`createImageBitmap`) y se dejan hechos, de uno en uno
    y 2,5 ms por fotograma de la partida, sus fotogramas reducidos a la resolución de la pantalla (solo los de `idle`,
    `walk`, `run`, `punch` y `dead`: `FOE_ANIMS`). Un personaje solo empieza a salir cuando está listo (los
    primeros, a los pocos segundos de empezar). Al retirarse, sus fotogramas reducidos se sueltan
    (`SS.Anim.release`) cuando ya no queda ninguno vivo. Si cambia el tamaño de la ventana, se vuelven a preparar a la
    nueva resolución y, mientras, se dibujan con lo preparado a la anterior.
  - **Rendimiento con muchos enemigos y técnicas** (28-11-2026, a petición: con la pantalla llena y las técnicas muy
    mejoradas bajaban los fotogramas por segundo). Medido en la partida con una escena fija (minuto 20, 200 enemigos,
    600 orbes de experiencia en el suelo, 4 técnicas al nivel 5 con Manos ágiles al 50: ~110 Rasen Shuriken en vuelo,
    ~130 meteoritos y 90 números de daño; ventana de 1024×768): dibujar un fotograma costaba **13,3 ms de mediana y
    23,7 en el 10 % peor**, y ahora **~2-3 ms y ~7**. La lógica (mover y golpear) ya costaba poco, 0,4 ms por paso: lo
    caro era el dibujo. Lo que se cambió:
    - **Enemigos** (de 5,2 a ~1,3 ms): cada fotograma reducido lleva ya su contorno rojo en el mismo lienzo (`withOl`
      en `js/sprites/anim.js`), una imagen por enemigo en vez de dos; se copia píxel a píxel, sin suavizado
      (`o.exact` de `SS.Anim.draw`: el fotograma ya está a la resolución de la pantalla y cae en píxeles enteros;
      girando, al caer, sí se suaviza); el último fotograma reducido que se pidió se guarda aparte (`_lc`) y la clave del
      contorno, en el propio contorno.
    - **Manchas del suelo de los enemigos** (`drawFoeShadows`, `foeShadow`): una imagen ya hecha por color y opacidad,
      todas de una vez antes de los personajes, en vez de trazar una elipse en cada uno.
    - **Botín del suelo** (de 4,6 a ~0,7 ms; `drawPicks`): solo se dibuja lo que se ve (antes, todo, también lo de
      fuera de la pantalla), y los halos que suman luz de los orbes y los ShuriKoins van todos juntos antes que los
      dibujos (un cambio de modo de fusión, no dos por objeto). Y con más de 150 orbes de experiencia en el suelo, cada
      medio segundo los que están en la misma casilla de 26 px se juntan en uno con lo que valían todos (`XP_MERGE`,
      `clusterXp`; los que ya vuelan hacia el personaje, no): menos orbes y más grandes.
    - **Números de daño** (de 0,7 a ~0,2 ms; `FX.number`): cada número ya montado en un lienzo (se guardan los últimos
      400 distintos: los daños se repiten mucho), una imagen por número en vez de una por cifra.
    - **Impactos de las técnicas**: como mucho 50 a la vez (`HIT_FX_MAX` en `js/attacks.js`, contados en `hitFxN`);
      con más, los nuevos no salen hasta que se apagan algunos (tantos juntos se ven como uno).
    - **Lista de dibujo por profundidad**: la lista y sus elementos se reutilizan de un fotograma a otro, sin crear
      cientos de objetos en cada uno (el recolector de memoria daba tirones).
    - **HUD** (`UI.hud` en `js/ui.js`): sus elementos se buscan una sola vez, y sus barras y textos (vida, experiencia,
      reloj, derrotados, botín) solo se escriben cuando cambian; el contador de derrotados ya no rehace sus iconos cada
      vez que sube.
    - **Imágenes de las técnicas**: se descodifican en segundo plano (`SS.warmJutsuArt`, `img.decode`) al empezar la
      partida (las de inicio) y mientras se elige en la subida de nivel (las que se ofrecen); antes se descodificaban al
      dibujarlas por primera vez, justo al cerrar la ventana, con un tirón.
    - Lo que queda: la primera vez que se dibuja cada fotograma de un jefe se reduce y se le pone el contorno (0,3 ms
      de mediana, como mucho ~4 ms, repartidos por la pelea).
  - La forma anterior de hacer salir enemigos, por la lista de cada territorio (`mobs` de `SS.LEVELS` con enemigos de
    `SS.ENEMIES`), está en `_retirado/aparicion-por-lista/`. Los esbirros de `SS.ENEMIES` (y el patrón de jefe que los
    invocaba, `summon`) se quitaron del todo el 02-12-2026.
- **Equilibrio de la partida** (21-11-2026; todo en las constantes del principio de `js/game.js`): la partida **empieza
  fácil y se endurece poco a poco**, de forma que hay que estar en movimiento esquivando y matando a la vez; el
  personaje, con sus pasivas (topes altos, de 20 a 50 niveles: ver **Habilidades pasivas**), crece más deprisa que los enemigos y hacia el
  **minuto 25 es prácticamente invencible** (salvo contra el jefe final, cuyo contacto sigue siendo mortal).
  - **Enemigos** (`FOE`): salen más (0,35 por segundo al empezar, 3,3 al minuto 10, 7,9 al 25; hasta 160 a la vez),
    con una vida que crece con el minuto en curva (×2,6 al 10, ×5,4 al 20, ×7,3 al 25 desde el 15-12-2026; antes, un
    10 % cada minuto, ×17 al 30), un daño que empieza bajo y crece en curva (×2,6 al 10, ×6,5 al 25 desde el
    15-12-2026; del 10 al 15-12, ×4,7 y ×19,6; antes, en línea, ×2,2 al 10 y ×4 al 25), algo más rápidos (44 px/s; antes, 40; desde el 11-12-2026, 53)
    y una experiencia que sube con el minuto (×2 al 10, ×3,5 al 25). Detalle en **Enemigos**.
  - **Más daño de los enemigos** (10-12-2026, a petición: «ahora mismo es muy fácil aguantar»): base de cada rareza
    ×1,5 (6, 8, 10, 13 y 18) y su escala en curva (`FOE.dmgCurve` = [0,12, 0,025]: 1 + 0,12 × minuto + 0,025 ×
    minuto²). Un golpe de un enemigo Común hace ×1,5 de lo de antes al empezar, ×2,1 al minuto 5, ×3,2 al 10, ×5,9 al 20
    y ×7,4 al 25. Los jefes usan la misma escala: los de las primeras grietas pegan casi igual y los de más adelante,
    más (×2,1 al minuto 10, ×3,9 al 20). El jefe final no cambia (su daño va en parte de la vida máxima).
    - **Cómo se eligió**: partidas simuladas de 30 minutos (el juego de verdad, sin dibujar) con Naruto y un bot que
      elige al azar al subir de nivel, en cuatro casos: recién conseguido o entrenado al máximo (rango 3, las pasivas
      del Entrenamiento a 5), y que esquiva o que no esquiva (va a por la experiencia aunque haya enemigos). Antes, el
      entrenado llegaba al minuto 30 siempre, esquivara o no, sin bajar casi nunca del 75 % de la vida; y el recién
      conseguido que esquiva, también, sin bajar del 70 %. Ahora, el recién conseguido que no esquiva cae entre el
      minuto 3 y el 10 (antes, a veces llegaba al final); el que esquiva llega, pero bajando al 40-50 % desde el minuto
      6; y el entrenado que no esquiva baja al 60 % en el último tercio. Al entrenado al máximo le sigue costando poco:
      su regeneración cura más de lo que le llega, porque casi todos los enemigos caen antes de tocarle.
  - **Equilibrio del 15-12-2026** (a petición de Sergio: «haz muchas pruebas, todas las que tengas que hacer, para
    ajustar los daños y la vida de los enemigos durante la partida, que esté todo balanceado»; los números de este
    apartado son los de esa mañana: por la tarde se volvieron a ajustar, ver **Equilibrio del juego entero**, debajo). Con lo que se fue
    sumando del 10 al 14-12 (el daño de arriba, las grietas y los jefes del mapa cada vez más fuertes, ×5 a ×10 de vida
    y ×2 a ×6 de daño), **nadie llegaba al minuto 30**: en 60 partidas simuladas, el recién conseguido caía entre el
    minuto 2 y el 6, el de nivel medio entre el 5 y el 12 y ni el entrenado al máximo pasaba del 23. Dos causas:
    - **Jefes**: los multiplicadores de cada grieta y cada jefe del mapa iban encima de su escala del minuto, que ya
      crecía en curva (vida ×5,2 y daño ×13,4 al minuto 20). Desde la 3.ª grieta y el 3.er jefe del mapa, un golpe
      quitaba del 100 % al 300 % de la vida y tenían tanta vida que casi nunca se les ganaba; sin grietas ganadas, el
      Nexo no crece. Ahora su escala del minuto es más suave (`BOSS_CURVE` [0,05, 0,004], y su daño, con la suya,
      `bossDmgMul`, en línea: `BOSS_DMG_CURVE` [0,04, 0], × `BOSS_DMG` 0,65) y **los ×5/×6/×8/×10 y ×2/×4/×6 de Sergio
      se quedan** como están: lo que sube de un jefe a otro son sobre todo ellos. Cada golpe quita ~6-10 % de la vida
      en los primeros y ~20 % (entrenado al máximo) o ~30 % (nivel medio) desde el 3.º; las peleas duran 25-70 s.
    - **Enemigos**: desde el minuto 15 su daño (×13,4 al 20, ×19,6 al 25) superaba la vida, la armadura y la
      regeneración del personaje, y su vida, el daño de las técnicas. Ahora crecen menos en curva: daño `FOE.dmg` 5 a
      15 con `FOE.dmgCurve` [0,12, 0,004] y vida con `FOE.hpCurve` [0,1, 0,006] (ver **Enemigos**). Un Común pega 5 al
      empezar, 13 al minuto 10, 25 al 20 y 33 al 25 (antes del 10-12: 4, 9, 14 y 16; del 10 al 15-12: 6, 28, 80 y 118).
    - Los jefes de la búsqueda de las bolas de dragón (después del minuto 30) no cambian: guardan su escala de antes
      (`SS.BUSQUEDA.jefes.escala`). Los enemigos normales que hay después del 30 sí siguen las curvas nuevas.
    - **Cómo se eligió**: unas 600 partidas simuladas (el juego de verdad, sin dibujar, en 4 procesos a la vez) con un
      bot que esquiva como una persona: mira 16 direcciones y evita paredes, lava, enemigos, proyectiles, los círculos
      de aviso y los ataques de los jefes de las grietas (y se esconde de sus especiales), pelea con los jefes a
      distancia y elige al subir de nivel con cabeza (subir la técnica activa, una nueva si cabe, las pasivas clave).
      Otro bot, «normal», reacciona más tarde (0,3 s) y con algo de error. Con Naruto, Sakura, Sasuke, Gojo, Luffy y
      Grey, en tres perfiles: recién conseguido, nivel medio (rango 2, Entrenamiento a medias) y entrenado al máximo.
      Antes y después, en Normal:

      | Perfil | Llegan al minuto 30 (antes) | Ahora |
      |---|---|---|
      | Entrenado al máximo | 0 de 10 (caen del minuto 4 al 23) | 12 de 12, sin bajar casi del 85 % de vida |
      | Nivel medio | 0 de 10 (del 5 al 12) | ~la mitad (los demás caen del 10 al 25) |
      | Nivel medio, bot «normal» | 0 de 10 | 3 de 6 |
      | Recién conseguido | 0 de 10 (del 2 al 6) | 0 de 10 (del 4,5 al 12) |

      En Difícil, el entrenado al máximo llega 4 de 6 veces y el de nivel medio cae entre el 6 y el 13; en
      Pesadilla, el entrenado al máximo llega 3 de 6 (los demás caen del 18 al 25).
    - **Lo que no se arregla con vida y daño** (queda para decidir): el recién conseguido sigue cayendo pronto. Ni
      con la mitad de la vida ni con la mitad del daño de los enemigos llega al 30, porque hasta ganar la 1.ª grieta
      solo tiene una técnica (el Nexo), y al minuto 6 coinciden la oleada grande y el 2.º jefe del mapa. Haría falta
      tocar el ritmo de salida de los primeros minutos, esa oleada o el Nexo. Y dos técnicas iniciales se quedan
      cortas: Zarzas (Yamato y otros 9) y Cadena de Juicio (Grey y otros 12).
    - Las herramientas (`sim3.js`, `kite.js`, `run.js`, `agg.js`…) están en los archivos del proyecto, en
      `equilibrio/v2/`.
  - **Equilibrio del juego entero** (tarde del 15-12-2026; Sergio: «míralo todo, equilibra el juego entero»). Con un bot
    mejor (recoge ~75 % de la experiencia, cuando el de la mañana recogía un 5-30 %; huye de los jefes del mapa que no
    puede matar en 40 s y solo entra en una grieta con al menos el 60 % de la vida), los valores de la mañana dejaban al
    recién conseguido en el minuto 5 de mediana y al de nivel medio en el 12 (1 de 12 llegaba al 30). Lo que se cambió:
    - **Primeros minutos más suaves y final igual** (`js/game.js`): salen menos enemigos al principio (`FOE.rate`
      0,25 + 0,2 × minuto + 0,004 × minuto², antes 0,35 + 0,3 × minuto; `FOE.cap` 14 + 6 × minuto, antes 20), con menos
      vida y daño al empezar que crecen algo más con el minuto (`FOE.hp` 12 a 45 y `FOE.hpCurve` [0,2, 0,009]; `FOE.dmg`
      4 a 12,5 y `FOE.dmgCurve` [0,16, 0,005]: un Común, 12 de vida y 4 de daño al empezar, 103 y 25 al minuto 20, 140 y
      33 al 25, casi lo mismo que por la mañana desde el 15), las hordas de las oleadas más pequeñas al principio
      (`WAVES.horde` 6 + 1,8 × minuto, antes 12 + 1,6) y los jefes, más flojos los primeros minutos y algo más duros al
      final (`BOSS_CURVE` [0,03, 0,005] y `BOSS_DMG` 0,5 × (1 + 0,08 × minuto); ver **Enemigos**, **Oleadas** y **Vida de
      los jefes**). Los ×5/×6/×8/×10 y ×2/×4/×6 de Sergio no cambian, ni los jefes de las bolas de dragón.
    - **La técnica inicial usa el mejor ataque del personaje** (`G.catDe`; ver **Ataque y Ataque Mágico**): Sergio lo
      eligió entre tres opciones. La carta de subida de nivel enseña la categoría que usa de verdad.
    - **Tipos de técnica más parejos** (`js/attacks.js`, el daño de la base de cada perfil): con el mismo personaje, sin
      morir y la técnica a nivel fijo, el que más daño hacía a los enemigos (Zona) hacía ~9 veces lo del que menos
      (Círculo). Ahora: Zona 6 (antes 9), Barrido 14 (20), Meteoritos 12 (18), Círculo 26 (14), Estallido 17 (8), Trampa
      17 (10), Orbital 18 (12) y Teledirigido 19 (14); los demás, igual. Quedan a ~3 veces (sin contar Círculo, que el bot,
      que huye de los enemigos, casi no sabe usar: su número sale con mucho ruido). Ninguna variante con nombre tenía
      su propio daño en esos perfiles.
    - **Resultados** (Normal, mismo bot y mismos personajes; 24 recién conseguidos, 36 de nivel medio y 12 entrenados
      al máximo; el bot elige mejoras con cabeza y esquiva como una persona atenta):

      | Perfil | Valores de la mañana | Ahora |
      |---|---|---|
      | Recién conseguido | mediana 5 min (del 1,7 al 16) | mediana 7 min (del 3 al 14) |
      | Nivel medio | mediana 12 min, 1 de 12 llega al 30 | mediana 18 min, 11 de 36 llegan al 30 |
      | Entrenado al máximo | 9 de 12 llegan al 30 | 11 de 12 |

      En Difícil, el entrenado al máximo llega 4 de 6 veces (los otros caen en el 18 y el 22); en Pesadilla, 2 de 6
      (los otros, del 20 al 24). El recién conseguido sigue cayendo pronto, sobre todo con el 2.º jefe del mapa (minuto
      6, ×4 de daño: cada golpe le quita ~27 % de la vida): es la primera vez que se juega con él, y mejora mucho con el
      Entrenamiento y el rango.
    - **Después del minuto 30**: los jefes de la búsqueda de las bolas no cambian (Sergio los ajustó el 13-12: «aumenta
      el daño de los enemigos»). El entrenado al máximo aguanta ahí de 30 s a 5 min (el bot no busca las bolas ni el
      altar, solo esquiva): con varios jefes a la vez, cada golpe quita un 20-50 % de la vida.
    - Las herramientas nuevas, en `equilibrio/v2/` de los archivos del proyecto: `resum.js` (resumen por grupo),
      `labcmp.js` (comparar tipos de técnica: opción `lab` de `sim3.js`), `comprobar.js` (fórmulas de ahora).
  - **Golpe mínimo de 30** (`FOE.golpeMin`, tarde del 16-12-2026; esa noche se cambió: ver **Daño de los enemigos como
    en el juego de referencia**, justo debajo) (a petición de Sergio: «los enemigos tienen que hacer más
    daño, que hagan al menos 30 de normal y luego que se ajuste conforme a la tabla de tipos»). Ningún golpe de un
    enemigo o de un jefe hace menos de **30**, antes de todo lo demás (`hurtPlayer`): luego la dificultad (Difícil 45,
    Pesadilla 60), la **tabla de tipos** (eficaz 45, poco eficaz 22,5, resistencia extrema 7,5; con dos tipos, la media:
    p. ej. 37,5), el clima del Desafío semanal, la armadura (con 2, 26; con 10, 18) y lo que quite daño. El puñetazo de
    un enemigo es al menos 30 (`spawnFoe`) y lo que pegaba más sigue pegando más: el élite ×1,6 (48), el salto ×1,4 (42) y
    el rayo ×1,3 (39) de los enemigos con papel; lo que pegaba menos (el proyectil del Tirador, los ataques flojos o
    continuos de los jefes), 30. Las curvas de antes (`FOE.dmg`, `FOE.dmgCurve`, el daño de los jefes) siguen mandando
    cuando pasan de 30: un Común hacia el minuto 23 (hacía 4 al empezar y 13 al minuto 10), un Único hacia el 7. Los
    golpes mortales (el jefe final, los especiales de las transiciones) no cambian.
    - **Resultados** (Normal, el bot y las herramientas de arriba; 12 recién conseguidos, 8 de nivel medio y 6
      entrenados al máximo, los mismos personajes antes y después):

      | Perfil | Antes | Con el golpe mínimo |
      |---|---|---|
      | Recién conseguido | mediana 6,7 min (media 7,7) | mediana 2,8 min (media 3,9) |
      | Nivel medio | mediana 18,7 min, 3 de 8 llegan al 30 | mediana 12,6 min, 1 de 8 |
      | Entrenado al máximo | 5 de 6 llegan al 30 | 6 de 6 |

      Los primeros minutos son mucho más duros: al recién conseguido le llegan de media ~29 por golpe en vez de ~5, en
      el primer minuto pierde ~90 de vida en vez de ~40, y la mitad cae antes del minuto 3. Al entrenado al máximo casi
      no le cambia: esquiva más y mata antes de que le toquen.
  - **Daño de los enemigos como en el juego de referencia** (noche del 16-12-2026). Sergio mandó el vídeo de una partida
    entera de otro juego del género, en orden (32 minutos, hasta el jefe final), «para ajustar los números de daño igual
    que en este juego», y eligió «Igual que el otro juego» (quitar el mínimo de 30) entre tres opciones.
    - **Lo medido en el vídeo** (la barra de vida fotograma a fotograma, 10 por segundo, y los números en pantalla): el
      personaje tiene 164 de vida toda la partida. Los enemigos normales le quitan **8-13 por golpe al principio** y
      **13-17 al final** (4 cuando su tipo le resiste; un 6-9 % de la vida), los jefes **30-36** y el jefe final
      **105-110**. Sus golpes hacen **6-20** al principio y **24-36** después; los ataques fuertes, 246-737.
    - **Lo que se cambió** (`js/game.js`): `FOE.golpeMin` 30 → **10**, `FOE.dmg` **10, 11, 12, 13 y 14** (antes, 4 a
      12,5) y `FOE.dmgCurve` **[0,042, 0,0008]** (antes, [0,16, 0,005]). Un Común pega 10 al empezar, 15 al minuto 10,
      22 al 20 y 30 al 30; un Único (desde el minuto 8), de 19 a 42. Luego, como siempre, la dificultad, la tabla de
      tipos (eficaz 15, poco eficaz 7,5), la armadura y lo demás. Los jefes no cambian (sus ×2/×4/×6 de Sergio). Los
      golpes del personaje ya iban en la escala del vídeo (16-24 al principio, 40-90 al final), así que no se tocan.
    - **Resultados** (mismo bot y mismos personajes; en partidas sin morir, Naruto recién conseguido recibe 13-15 por
      golpe del minuto 0 al 10, un 8-9 % de su vida, y 11-15 al final, un 4-5 %):

      | Perfil | Hasta el 16-12 por la tarde | Golpe mínimo de 30 | Ahora |
      |---|---|---|---|
      | Recién conseguido | mediana 6,7 min | mediana 2,8 min | mediana 4,8 min |
      | Nivel medio | mediana 18,7 min, 3 de 8 llegan al 30 | mediana 12,6 min, 1 de 8 | mediana 22 min, 1 de 8 |
      | Entrenado al máximo | 5 de 6 llegan al 30 | 6 de 6 | 5 de 6 |

      El recién conseguido cae ahora sobre todo con los jefes del mapa (5 de 12) y los proyectiles (3 de 12), no con los
      golpes de los enemigos normales.
  - **Niveles** (`xpNeed`, `XP_CURVE`): **1,5 + 0,75 × nivel + nivel² / 10** de experiencia por nivel desde la noche
    del 16-12-2026 (Sergio: «que se suba de nivel mucho más rápido»): menos de la mitad que antes en todos los niveles.
    En partidas simuladas del personaje recién conseguido (con menos enemigos al principio), el nivel 5 llega hacia el
    segundo 20 (antes, hacia el 60; en el otro juego de referencia, a los 26 s), el 10 hacia el minuto 1,5 (antes, 2,5)
    y el 20 hacia el 4 (antes, el 7); al minuto 5, nivel ~17 (antes, ~7). Del 14 al 16-12-2026, **5 + 2 × nivel +
    nivel² / 4** (a petición: «que sea más fácil subir de experiencia en niveles más bajos y se vaya complicando
    conforme subes de nivel; ahora mismo es muy complicado subir de nivel»). Del 21-11 al 14-12-2026, 10 + 10 × nivel +
    0,08 × nivel² (y antes, 4 + 3,6 × nivel + nivel^1,65, que con tantos enemigos se quedaba corta al final).

    | Nivel | 1 | 5 | 10 | 20 | 30 | 40 | 50 | 60 | 80 | 100 |
    |---|---|---|---|---|---|---|---|---|---|---|
    | Experiencia para pasar al siguiente | 2 | 8 | 19 | 57 | 114 | 192 | 289 | 407 | 702 | 1.077 |
    | Del 14 al 16-12-2026 | 7 | 21 | 50 | 145 | 290 | 485 | 730 | 1.025 | 1.765 | 2.705 |
    | Hasta el 14-12-2026 | 20 | 62 | 118 | 242 | 382 | 538 | 710 | 898 | 1.322 | 1.810 |

    Lo que sigue, de la curva del 14-12-2026:

    Hasta el nivel ~50 cada nivel cuesta menos que antes (al principio, un tercio) y desde ahí, más; en total, llegar a
    un nivel es más barato que antes hasta el ~70. En partidas simuladas con Naruto entrenado al máximo (un bot que
    esquiva), nivel ~7 al minuto 1, ~10 al 2, ~21 al 5, ~42 al 10, ~83 al 20 y 100-140 al 30 (antes: 2, 5, 12, 30, 95 y
    ~155); recién conseguido, ~5 al minuto 1 y ~10 al 5 (antes, 2 y 5). Con las técnicas de la build (4 desde el
    28-11-2026; antes, 5) al máximo hacia el minuto 10-12, desde ahí todo lo que se sube son pasivas.
  - **Orbes de experiencia** (`XP_ORBE`): cada orbe vale **×3** al recogerlo (esa misma noche, Sergio: «cambia el ×5
    de experiencia por un ×3»). Con ×3 (y algo menos de enemigos al principio), en partidas simuladas del personaje
    recién conseguido el nivel 5 llega hacia el segundo 13, el 10 hacia el 38 y el 20 hacia el minuto 2,4; al minuto 5,
    nivel ~38 (con ×5: 9, 23 s, 1,4 min y ~47). Primero, ×5, desde el 17-12-2026 (Sergio: «si
    actualmente los orbes de la experiencia dan 10, que aumente un ×5 la experiencia»). Caen los mismos orbes que antes
    (cuántos y de qué tamaño, `dropXp`); solo vale más cada uno (`gainXp`, al cogerlo), los de los enemigos, los jefes y
    los cofres. En partidas simuladas del personaje recién conseguido (12 personajes, el bot que esquiva), el nivel 5
    llega hacia el segundo 11 (antes, el 28), el 10 hacia el 24 (antes, el 84) y el 20 hacia el minuto 1,5 (antes, el
    4,4); al minuto 5, nivel ~43 (antes, ~22), y 10 de 12 siguen vivos al minuto 12 (antes, 1 de 12). Sin morir
    nunca, al minuto 30 se llega al nivel ~190-290 (antes, ~110-130): hay una carta de mejora cada pocos segundos.
  - **Los primeros 5 minutos, un 20 % menos de experiencia** (`XP_INI`, en `gainXp`; 18-12-2026, Sergio: «hacer que
    durante los primeros 5 min sea un poco mas difícil subir de nivel bajale un 20% la cantidad de experiencia que
    consigues al pasar los 5 min vuelve a su estado normal»): hasta el 5:00 del reloj de la partida (también dentro de
    una grieta) cada orbe da el 80 % de lo que daría; desde ahí, lo de siempre.
  - **Cada 10 niveles, más difícil** (`XP_DECENA`, en `xpNeed`; 17-12-2026, Sergio: «cada 10 niveles sea más
    complicado subir de experiencia y que aumente proceduralmente la cantidad de experiencia que necesitas», y después
    «endurecelo un 15 % en vez de un 30»): la experiencia de `XP_CURVE` se multiplica por **1,15 por cada decena** de
    niveles que ya llevas (`1,15 ^ (nivel / 10, redondeado hacia abajo)`): niveles 1 a 9, ×1 (igual que antes); 10 a
    19, ×1,15; 20 a 29, ×1,32; 30 a 39, ×1,52; 50 a 59, ×2; 100 a 109, ×4. Cada decena es un 15 % más cara que la
    anterior, sin fin. (Primero, esa misma tarde, ×1,3: nivel ~85 al minuto 30)

    | Nivel | 1 | 5 | 9 | 10 | 19 | 20 | 30 | 40 | 50 | 60 | 80 | 100 |
    |---|---|---|---|---|---|---|---|---|---|---|---|---|
    | Experiencia para pasar al siguiente | 2 | 8 | 16 | 22 | 60 | 75 | 173 | 335 | 581 | 940 | 2.146 | 4.355 |
    | Antes (sin `XP_DECENA`) | 2 | 8 | 16 | 19 | 52 | 57 | 114 | 192 | 289 | 407 | 702 | 1.077 |

    En total, llegar al nivel 20 cuesta 471 (antes, 418); al 50, 7.866 (5.036); al 100, 99.658 (36.698). En partidas
    simuladas (orbes ×3, el bot que esquiva, sin morir nunca; 6 personajes recién conseguidos y 4 entrenados al
    máximo), el nivel 10 llega igual (hacia el segundo 30), el 20 hacia el minuto 2,4 (antes, 1,6-2,3), el 50 hacia el
    8,8 (antes, el 6,8), el 70 hacia el 13-14,5 (antes, el 10) y el 100 hacia el 20-25,5; al minuto 5, nivel ~32
    (antes, ~38); al 10, ~52 (~67); al 20, ~82-97 (~132); al 30, **~100-125 (antes, ~220, 180-265)**. Con menos cartas
    el personaje es algo más flojo: recién conseguido y pudiendo morir, de 8 partidas llegan vivas al minuto 30 4
    (antes, 6; con ×1,3, 2). Los logros y las misiones de «Alcanza el nivel X» bajaron a la vez para llegar más o menos
    al mismo minuto que antes (ver **Misiones y logros**).
  - **Hordas** (`WAVES`, `hordaPlan`, `startWave`, `hordaTick`, `hordaPunto`, `hordaFin`; 16-12-2026, a petición de
    Sergio: «quiero que aparezca una horda de un tipo en concreto o de dos tipos y que los enemigos que salgan tengan
    ese tipo tanto de primero como de secundario, y que las hordas signifiquen que vienen muchos más enemigos; no quiero
    que aparezcan las flechas y de repente aparezcan un montón de enemigos, quiero que aparezcan más lejos y vayan
    llegando hacia ti»; los números, elección de Claude): una cada **2 minutos**, del minuto 2 al 28 (al 30 llega el jefe
    final). Si los enemigos aún se están preparando, en cuanto estén.
    - **De uno o dos tipos**: cada horda es de un tipo (o de dos, un 40 % de las veces; las grandes, siempre de dos), si
      se puede distinto(s) de los de la anterior, y sus enemigos son personajes que tienen ese tipo **como primero o como
      segundo**: de cada tipo, hasta 3 personajes distintos de los que pueden salir en ese minuto por su rareza
      (`FOE.from`; un tipo vale si tiene al menos 2). Se eligen **25 s antes** (`hordaPlan`) y sus hojas se preparan
      como las de los demás enemigos (en el grupo `foes`, marcados `horda`: no salen como enemigos normales ni cuentan
      para el relevo; al acabar la horda se retiran). Si a los 8 s aún no hay ninguno listo, salen de los del grupo
      normal que tengan alguno de sus tipos.
    - **Muchos más enemigos, que llegan andando**: durante 30 s van apareciendo en grupos de 3 a 6, **lejos**, de 110 a
      230 px más allá del borde de la pantalla, y van llegando hacia el personaje: 24 + 3,5 × minuto en total (31 al
      minuto 2, 59 al 10, 94 al 20, 122 al 28) y las grandes, ×1,5 (68 al 6, 99 al 12, 131 al 18, 162 al 24). No
      cuentan para el máximo de enemigos; mientras llegan, los normales salen a la mitad de su ritmo. Como mucho 140 de
      la horda vivos a la vez y 230 enemigos en total (si no, esperan a que caigan algunos). Los de la horda que se
      quedan muy lejos tardan más en volver a salir por fuera de la pantalla que los demás.
    - **Por dónde vienen**: **frente** (minutos 2, 8, 14, 20 y 26), por un lado al azar; **pinza** (4, 10, 16, 22 y
      28), por dos lados opuestos; y **las grandes** (6, 12, 18 y 24), por los cuatro lados.
    - **Sin flechas**: solo el aviso, del color de su (primer) tipo: «¡Horda de tipo Fuego!», «¡Horda de tipo Fuego y
      Agua!» o «¡Gran horda de tipo Fuego y Agua!».
    - (Del 11 al 16-12-2026: las grandes, un anillo de 18 + 8 × n enemigos de golpe justo fuera de la pantalla y 20 s
      con 2,5 veces más; las de en medio, 6 + 1,8 × minuto enemigos de cualquier tipo en fila justo fuera de un borde,
      todos de golpe, con una flecha roja parpadeante en ese borde, `drawWaveWarn`.)
  - **Jefes en el mapa** (`MAP_BOSS`, `callMapBoss`): cada **3 minutos** (3, 6… 27) aparece un jefe en el mapa (uno de
    los de las grietas con hoja, al azar; hoy, los 20), con su aviso «¡JEFE!» y su barra, si no queda otro vivo. Dan
    experiencia (30 + 9 × minuto), su botín y a veces una llave de la Tienda (desde el 01-12-2026: normal 15 %, rara
    4 %, legendaria 1 %, única 0,05 %; hasta entonces, 2 tickets de invocación, `TICKETS.map`), **pero no habilidad especial** (solo los de las grietas), y en su barra solo sale la primera parte de su
    título. Si se entra en una grieta con uno vivo, se guarda y vuelve al salir (hasta el 16-12-2026: desde entonces
    no puede pasar, ver «Jefe del mapa o grieta, nunca a la vez» en **Grietas dimensionales**).
    - **Más jefes** (17-12-2026, Sergio: «que haya más probabilidades de que salgan bosses por el mapa»;
      `MAP_BOSS.extra`, `mapBossVa`): además del de cada 3 minutos, en cada minuto de entre medias (el 4, 5, 7, 8…
      hasta el 28) sale otro con un **40 %** de probabilidad, en cuanto no haya otro jefe del mapa, ni el portal de una
      grieta abierto o esperando, ni falten menos de 20 s para la siguiente grieta, si eso pasa antes de que acabe ese
      minuto. Y el de cada 3 minutos ya no se pierde si aún queda otro vivo: sale en cuanto caiga (y si le faltan menos
      de 20 s a la siguiente grieta, después de ella). Los de más son tan fuertes como el último de los de cada 3
      minutos (`MAP_BOSS.vida` y `.dano` según el tramo de 3 minutos, no según cuántos han salido), para que salgan más
      sin que se hagan más fuertes más deprisa.
    - **Su hoja, ya descargada** (28-11-2026; `nextMapBoss`, `pickMapBoss`): el siguiente jefe del mapa se elige al
      empezar la partida y cada vez que sale uno (otro distinto del que acaba de salir), y su hoja empieza a descargarse
      entonces. Antes se pedían al empezar las hojas de todos los jefes: con uno daba igual, pero con 20 eran unos
      70 MB (cada hoja, ~3,7 MB).
    - **Al irse, suelta sus fotogramas** (28-11-2026; `freeBoss`): cuando un jefe acaba de desvanecerse (o se sale de su
      grieta), se sueltan los fotogramas reducidos que había guardado (`SS.Anim.release`, que ahora suelta también los
      de sus 8 direcciones: antes, solo los de la columna de lado). Si vuelve a salir, se rehacen. Así, con 20 jefes,
      no se van acumulando a lo largo de la partida.
  - **Vida de los jefes** (`BOSS_CURVE`, `RIFT_BOSS_HP`, `MAP_BOSS.hp`): la de su ficha × (0,03 × minuto + 0,005 ×
    minuto², al menos 0,1) × 2,1 en las grietas y × 0,8 en el mapa (Kurama, 1.200, en una grieta: ~250 al minuto 2,
    ~690 al 5, ~2.020 al 10, ~6.550 al 20), y encima, lo de cada grieta y cada jefe del mapa (abajo). Hasta el
    15-12-2026, 0,06 × minuto + 0,01 × minuto² (Kurama: ~400, ~1.400, ~4.000 y ~13.100); esa mañana, 0,05 × minuto +
    0,004 × minuto² (~290, ~880, ~2.270 y ~6.550; ver **Equilibrio del 15-12-2026**). Su daño, × 0,5 (`BOSS_DMG`;
    hasta el 15-12-2026, 0,8; esa mañana, 0,65) × su escala con el minuto, en línea (`BOSS_DMG_CURVE`, `bossDmgMul`:
    1 + 0,08 × minuto: en total, ×0,58 al minuto 2, ×0,9 al 10, ×1,3 al 20, ×1,58 al 27; hasta el 15-12-2026 usaban la
    de los enemigos, 0,8 × 4,7 al 10 y × 13,4 al 20; esa mañana, 0,65 × (1 + 0,04 × minuto)); los de las grietas,
    además, según cuántas grietas llevas en la partida (`RIFT_BOSS_DMG`, 14-12-2026, Sergio: «sube el daño un x2 en la
    primera, un x4 en la segunda y un x6 en la tercera de los bosses en grieta»): la 1.ª × 2, la 2.ª × 4 y desde la 3.ª
    × 6 (un rato antes esa noche, × 1,5 en todas; los del mapa y los de la búsqueda de las bolas de dragón, igual que antes). Y la vida de los de las grietas, además, según cuántas grietas llevas en
    la partida (`RIFT_BOSS_VIDA`, 14-12-2026, Sergio): la 1.ª × 5, la 2.ª × 6, la 3.ª × 8 y desde la 4.ª × 10. Los del mapa, igual, según el que es en la partida (`MAP_BOSS.vida` y
    `MAP_BOSS.dano`, 14-12-2026, Sergio: «los jefes del mapa que vayan aumentando gradualmente al igual que los
    enemigos», y eligió «igual que las grietas»): vida × 5, × 6, × 8 y × 10 desde el 4.º, y daño × 2, × 4 y × 6 desde
    el 3.º (desde el 17-12-2026, como mucho el de su tramo de 3 minutos: ver **Más jefes**), además de la escala del
    minuto (los de la búsqueda de las bolas de dragón no cuentan ni cambian: tienen la escala de vida y de daño de antes
    del 15-12-2026, guardada en `SS.BUSQUEDA.jefes.escala`; y desde el 17-12-2026, a petición, «bajarle el daño un poco
    a los bosses de la fase 2, reducir un poco la cadencia de los ataques», un 20 % menos de daño, `dano` base 1,3 y
    tope 8, y más espera entre sus ataques, `ritmo` de 1,6 a 2,5 s en vez de 1,1 a 1,8: cada jefe ataca un 15 % menos
    a menudo, uno cada 3,2 s en vez de cada 2,7). Experiencia de los de las grietas: 60 + 14 × minuto.
  - **Jefes más grandes y más duros** (28-11-2026, a petición): todos los jefes (los de las grietas, que son también
    los del mapa) se dibujan **la mitad más grandes** (`BOSS_SIZE` = 1,5, en `js/game.js`): Kurama, de 97 px del juego
    de alto a ~145, casi 3 veces el jugador; los demás, de ~100 (Laboon) a ~160 (Kokuō). Se escala al dibujar
    (`bossScale`, ajustado como `pxScale` para que cada píxel de la hoja ocupe píxeles enteros de la pantalla), no en sus
    hojas ni en sus fichas: `k` sigue en 1,5 y `r`, `body`, `top` y `mouth` de cada ficha siguen medidos a su tamaño
    de antes; `spawnBoss` los multiplica por `BOSS_SIZE` (cuerpo en el suelo, donde le dan los proyectiles, donde salen
    sus números y desde donde lanza). Se para a 16 px de tocar al jugador (`r + 16`; antes, siempre a 40, que con el
    cuerpo más grande le habría dejado pegado). Y son **algo más difíciles**: vida × 2,1 en las grietas (antes, 1,8) y
    × 0,8 en el mapa (antes, 0,7), daño × 0,8 (antes, 0,7) y entre ataque y ataque 2,2 s (enfurecido, 1,5; antes, 2,5 y
    1,7: `BOSS_PACE`). Lo de cada jefe (su ficha en `js/data/levels.js`) no cambia.
  - **Arenas más grandes**: la de las grietas, 370 px de radio (antes, 230); la de la batalla final, 560 (antes, 360).
    (Desde el 02-12-2026 son cuadradas, con la misma superficie: ver **Coliseo Final**, en **Terreno de los mapas**.)
  - **Entrenamiento**: hasta 5 niveles base por pasiva (la Bolsa imantada, 2; del 21 al 23-11-2026, 2 de todas;
    antes, 10): ver **Entrenamiento**.
  - **Llaves por partida** (desde el 01-12-2026): los jefes, los cofres (normales y malditos) y los élites sueltan a
    veces **llaves de la Tienda** (`SS.KEY_DROPS`: de media, en una partida entera, ~6,5 normales, ~2 raras, ~0,45
    legendarias y ~0,03 únicas), y **llegar al minuto 30 da siempre una llave única** (ver **Tienda**). Lo que sigue es
    cómo era hasta entonces, con tickets.
  - **Tickets por partida** (`TICKETS`, del 21-11 al 01-12-2026, cuando se quitaron con la Invocación): una partida entera de 30 minutos daba **unos 80-100
    tickets de invocación** (antes, ~155: solo los lotes de 10 de los jefes de las grietas ya eran 120). De dónde salían,
    en las partidas simuladas: los jefes de las grietas, 5 cada uno (10-12 grietas: 50-60); los jefes del mapa, 2 cada
    uno (12-18); los élites, un 6 % (2-9); los enemigos normales, un 0,09 % (1-6); los cofres, 0-3; y 2 al ganar. Los
    cofres malditos (1 siempre y un 20 % de veces un lote de 10) suman aparte lo que se encuentre explorando. En dos
    partidas simuladas con los números finales: 81 + 2 y 89 + 2, sin cofres malditos.
  - **Cómo se ajustó**: con partidas de 30 minutos simuladas en el navegador (el juego a toda velocidad, sin dibujar),
    con un personaje que se mueve solo de varias formas: esquivando bien, a medio gas, torpe (a la mitad de velocidad y
    reaccionando tarde) y quieto. Sin entrenamiento, con los números de ahora: el que esquiva no muere nunca, pero su
    vida baja al 55-75 % en algunos momentos entre los minutos 7 y 25, y el daño que recibe crece hasta el 24; el torpe
    puede morir hacia la mitad (una vez, al minuto 12); el **quieto muere una y otra vez hasta el minuto ~20-25**; y
    desde el minuto 25 los que se mueven ya no bajan del 94 % de vida. (El jefe final no se simuló: su contacto mata.)
- **Grietas dimensionales** (desde el 21-11-2026): **la primera al 3:45 y después una cada 2:30** (18-12-2026 por la
  tarde, Sergio: «la primera grieta aparecerá a los 3 min 45 segundos y a partir de ese minuto habrá una grieta cada 2
  min y 30 segundos»; esa mañana, todas cada 3:45; hasta entonces, cada 1:30, 2:00 o 2:30 al azar; `RIFT_PRIMERA`,
  `RIFT_GAPS` y `riftGap`, al principio de `js/game.js`); la cuenta se para mientras estás dentro de una grieta. **Jefe del mapa o
  grieta, nunca a la vez** (16-12-2026, Sergio: «no pueden aparecer bosses en el mapa y una grieta al mismo tiempo: o
  uno u otra; si hay un boss, en cuanto muera aparecerá una grieta»; `jefeMapa`, `riftEspera`, `RIFT_TRAS_JEFE`): si
  a la grieta le toca abrirse con un jefe en el mapa (vivo o con su aviso de llegada), espera y se abre 1,5 s después
  de que caiga; y si al jefe del mapa le toca salir con el portal abierto, espera a que se cierre o, si entras, a que
  vuelvas de la grieta. Antes coincidían a menudo (en una prueba de 12 minutos, casi un minuto entero con los dos a la
  vez). **Sin límite por
  partida** y **hasta el minuto 30**: desde ahí ya no se abren más, y si al llegar el jefe final quedaba un portal
  abierto sin entrar, se cierra (`summonFinal`). En una partida de 30 minutos salen unas 15 (en una simulada:
  1:30, 4:00, 6:00, 7:30, 9:30… 28:31). Antes, la primera siempre al minuto 1:30 y las siguientes cada 2,5 a 4
  minutos al azar, como mucho 3 por partida y no en los 2 últimos minutos. El portal dura 30 s; al entrar, la batalla es en el
  **Coliseo Final** cerrado en un cuadrado (656 px de lado; hasta el 02-12-2026, un círculo de 370 px de radio) contra un
  **jefe que sí se puede derrotar**. Su vida sube con
  el minuto en que se entra. Al derrotarlo suelta su experiencia, su botín y a veces una llave de la Tienda (desde el
  01-12-2026: normal 25 %, rara 8 %, legendaria 2 %, única 0,15 %; ver **Tienda**) (del 21-11 al 01-12-2026, en su lugar, **5
  tickets de invocación** en corro a su alrededor, `TICKETS.rift`; antes un lote de 10, y antes aún 1 ticket y a veces
  otro), y se recibe una habilidad especial (abajo): **al elegirla, se vuelve solo** al
  mismo sitio de la partida, con lo que quedara por recoger en la arena ya recogido (desde el 21-11-2026; antes se
  abría un portal de vuelta en el centro de la arena que había que cruzar). Una vez derrotado el jefe, lo que deja en
  el aire ya no hace daño. **Caer dentro de una grieta no acaba la partida** (desde el 21-11-2026; `riftLost` y
  `RIFT_LOST_HP` en `js/game.js`): te **expulsa** al mismo sitio con **la mitad de la vida** y el aviso «¡Expulsado de
  la grieta!», sin la habilidad especial de su jefe, y la partida sigue. Abandonar desde la pausa
  dentro de una grieta sí la termina.
  (Hasta el 01-12-2026, con una grieta cada 1:30-2:30, eran unos 50-60 tickets si se entraba en todas.) **Las grietas no tienen nombre propio** (21-11-2026): todas se
  llaman «Grieta Dimensional» (`SS.RIFTS` en `js/data/levels.js`, una sola, del morado de su portal, `#b46aff`): así
  salen en el aviso al abrirse («¡Grieta Dimensional!»), encima del nombre del jefe al entrar, en el HUD y en la pausa.
  Antes había 4, cada una con su nombre, su subtítulo y su color (Prisión de Kurama, Monte Myōboku, Mundo del Tsukuyomi
  y Dimensión Kamui); sus 4 músicas siguen, una al azar cada vez que se entra. **Hasta el 21-11-2026 se elegía además una reliquia dimensional** (entre las dos de esa grieta y una más al
  azar; 8 en total, como el Chakra del Kyūbi, el Ojo Mangekyō o la Pluma de Cuervo, que sumaban estadísticas el resto
  de la partida y salían en el HUD detrás de las pasivas): se quitaron al llegar las habilidades especiales. Todo su
  código (datos, iconos, ventana de elección, HUD y estilos) está en `_retirado/reliquias-dimensionales/`; en
  `js/sprites/icons.js` siguió el icono `r_kyubi`, para una entrada antigua de Novedades, hasta el 02-12-2026
  (esas entradas llevan ahora `i_trophy` las de jefes e `i_gear` las de grietas).
- **Habilidades especiales** (21-11-2026; `SS.SPECIALS` en `js/data/levels.js`, `grantSpecial` y `drawAura` en
  `js/game.js`, `UI.specialGain` en `js/ui.js`): **cada jefe derrotado** da, además de su experiencia (y del resto de
  su botín), **una habilidad especial al azar**, que no se elige: **todas con la misma probabilidad** y **pueden
  repetirse** en la misma partida (`grantSpecial`): se sortea entre todas menos la que llevas puesta, así que las que
  te salieron antes y dejaste pueden volver a salir (hay 4: la primera vez, cada una un 25 %; con una puesta, cada
  una de las otras tres un ~33 %; en 6.000 partidas simuladas cuando eran 3, cada una salía un ~33 % de las veces en
  cada jefe, sin ningún orden). Hasta el 21-11-2026 hubo un rato en que cada una salía una sola vez por
  partida; se volvió a esto. Solo se lleva **una a la vez**: la primera se queda puesta (una ventana la presenta,
  «¡Habilidad especial!»); con una ya puesta, el siguiente jefe ofrece **otra al azar** y se pregunta si **cambiarla
  por la nueva** o **quedarse con la tuya** (la ventana muestra las dos; 1 / 2 o los botones). Llega 1,3 s después de ver caer
  al jefe; en las grietas, al cerrar su ventana se vuelve a la partida (antes, se abría el portal de vuelta). Mientras se lleva, suma sus estadísticas
  (`s`, con las claves de las pasivas: se recalcula en `recalc`) y su **aura** alrededor del personaje. Sale **abajo, a
  la izquierda de las habilidades activas** (en `#hud-build`, del tamaño de sus huecos y algo apartada, con el borde y un
  brillo de su color: `.hs.spec`; hasta el 21-11-2026, arriba, delante de las pasivas), y en la pausa («Habilidad
  especial»). Se guarda en el resultado de la partida (`special`).
  Fuera de las grietas (`SPECIAL_DROP` en `js/game.js`; 14-12-2026, a petición: «las habilidades especiales solo te las
  pueden dar los bosses, los baúles y las grietas; en las grietas la probabilidad es del 100 %, pero … un 5 % en los
  bosses y 10 % en los baúles»): los jefes del mapa sueltan una un 5 % de las veces, los cofres malditos un 10 % y los
  cofres normales ninguna (del 12 al 14-12-2026, un 30 % los tres). Las grietas, siempre.
  - **Manto del Kyubi** (`mantoKyubi`): **+50 % de potencia** (el daño de las técnicas, `dmg`, que se suma como el de la
    pasiva Potencia) y **+10 % de velocidad de casteo** (`cast`, que divide las recargas como Manos ágiles). Icono: el
    manto de chakra de llamas naranjas con las comas y el sello en el pecho (pixel art de ChatGPT, original en
    `assets/specials/manto-kyubi/src/manto-kyubi.webp`; `icono.png`, 128 px: sus píxeles de verdad con
    `tools/pack-pixel.ps1 -Per 7.5`, 125×135, ampliados y reducidos a 128). **Aura** (`aura: 'kyubi'`, `KYUBI_AURA` al
    principio de `js/game.js`): un **manto de chakra rojo translúcido** que envuelve al personaje (a su medida: la altura
    de su fotograma en reposo) y se mueve como una llama, con el borde que ondula y arriba lenguas que bailan; detrás
    del personaje, un halo rojo que suma luz, el manto relleno (más intenso hacia el borde) y un borde claro; delante,
    un velo rojo muy suave (se le ve dentro) y **12 burbujas que suben borboteando** por dentro, cada una a su ritmo
    (1,1 a 2 s), y revientan arriba.
  - **Super Saiyan** (`superSaiyan`): **+50 % de velocidad de movimiento** (`spd`, que se suma como el de la pasiva
    Agilidad) y un **dash** (`dash: { cd: 10, dist: 78, time: 0.16 }`, `Game.dash`): con **Espacio / Mayús** o el botón
    **«Dash»** (`#btn-dash`, redondo y pequeño; hasta el 02-12-2026, a la izquierda del del definitivo; en el móvil,
    encima de la build) sale disparado 78 px del juego en 0,16 s hacia donde se mueve (quieto, hacia donde mira), sin recibir daño
    mientras dura; los edificios y objetos le paran. Se recarga en **10 s**: el botón se llena de dorado mientras tanto
    y está apagado (`.cd`) hasta que se puede volver a usar. Hace su animación de correr (la de dash, que ninguna hoja
    traía, se quitó el 02-12-2026) y deja una **estela de fantasmas** blancos que se apagan (`DASH_GHOST`: uno cada 0,025 s, visibles
    0,22 s), con un anillo dorado al salir y el sonido `dash`. El botón solo sale mientras se lleva la habilidad.
    Icono y aura: el **aura de llamas doradas con rayos** del diseño (pixel art de ChatGPT con el centro transparente,
    original en `assets/specials/super-saiyan/src/super-saiyan.webp`, 1254×1254; `aura.png`: sus píxeles de verdad con
    `tools/pack-pixel.ps1 -Per 7`, 144×177 en una celda de 181; `icono.png`, 128 px, la misma ampliada y reducida).
    **Aura** (`aura: 'ssj'`, `SSJ_AURA` y `drawSsjAura` en `js/game.js`): ese dibujo alrededor del personaje, con la
    base 3 px bajo sus pies y 1,42 veces su altura, que **parpadea al estilo Dragon Ball**: 12 veces por segundo cambia
    al azar de tamaño (±4 % a lo ancho, ±7 % a lo alto), de opacidad (50-72 %) y de lado (reflejada o no). Detrás del
    personaje, el aura y un brillo que suma luz; delante, una copia muy suave (20 %: las llamas que le pasan por
    delante), **9 destellos** que suben por dentro, cada uno a su ritmo, y a veces (un 20 % de los cambios) **un rayo**
    blanco con borde dorado que salta junto a un costado.
  - **Ayuda de Nero** (`nero`): **Nero**, el pájaro de Secre, **te acompaña** volando y **ataca a los enemigos a su
    paso**, y **la cámara se aleja un 50 %** (`zoom: 1.5`; un 75 %, 1.75, hasta el 11-12-2026).
    - **Nero** (`pet: 'nero'`; `NERO`, `updateNero` y `drawNero` en `js/game.js`): vuela a tu espalda, a la altura del
      hombro (18 px detrás y 3 por delante, a 30 px sobre su sombra, subiendo y bajando), siguiéndote con suavidad.
      Cada 0,35 s, si hay un enemigo (o un cofre) a menos de 150 px de ti, **se lanza contra él** a 240 px/s, bajando a
      14 px del suelo, lo atraviesa y sigue 26 px más; **daña a todos los que pilla por el camino** (a menos de 12 px de
      su sombra): 14 × tu potencia (puede ser crítico), a cada uno como mucho cada 0,5 s; luego vuelve (su empujón,
      `NERO.kb`, se quitó con los demás el 02-12-2026). Si
      se queda muy lejos (al entrar o salir de una grieta), aparece a tu lado. En el resumen de la partida, su daño sale
      como «Ayuda de Nero». Su dibujo: pixel art de su vuelo, 8 fotogramas (original en
      `assets/specials/nero/src/nero-vuelo.png`, 4 × 2 celdas de 443 px con fondo transparente; `vuelo.png`: la tira de 8
      celdas de 160 px, reducida), a 14 fps; cada celda se dibuja a 33 px del juego (el pájaro mide unos 26). Mira hacia
      donde va (el dibujo, de frente con la cola a la derecha, se refleja al ir hacia la derecha), con una sombra pequeña
      en el suelo, y se ordena con los personajes por la altura de su sombra.
    - **Cámara** (`camZoom` y `resize`): con esta habilidad se ve 1,75 veces más campo a lo ancho y a lo alto que con
      la cámara normal (en una ventana de 1024 × 768, de 451 × 338 a 789 × 592 px del juego). La resolución interna
      (`rs`) baja en la misma proporción (2,27 → 1,30). Cambia al ponerse o quitarse la habilidad (`specialChanged`).
  - **Kage Bunshin** (`kageBunshin`, 21-11-2026; `clones: { n: 2, dmg: 0.2, cast: 0.75 }`): **dos clones de sombra**
    del personaje **a su espalda, uno a cada lado**, que atacan por su cuenta.
    - **Cómo se ven** (`KAGE`, `updateClones` y `drawPlayer(…, clon)` en `js/game.js`): copias del personaje 20 px a
      cada lado y 7 px más atrás (arriba en la pantalla), que le siguen con suavidad y hacen **lo mismo que él** (su
      misma animación, hacia el mismo lado), **translúcidas** (62 %) y con un **borde de chakra azul** (`#5aa0ff`, como
      el borde rojo de los enemigos: queda debajo y, al transparentarse, las tiñe de azul), con su sombra más suave.
      Se ordenan con los personajes por su altura. Al ponerse o quitarse la habilidad, una nube de humo donde aparecen
      o desaparecen; si se quedan muy lejos (al entrar o salir de una grieta), aparecen a su lado. No se ven al acabar
      la partida.
    - **Cómo atacan**: cada clon lanza **una sola técnica de la build**, al azar, a su nivel, **desde su sitio**, con el
      **20 % del daño** y el **75 % de la velocidad de casteo** del personaje (su recarga, ÷ 0,75: la de 1,2 s, cada
      1,6 s). Se elige al aparecer y, si se puede, distinta para cada uno; si la build aún no tiene bastantes y les
      toca la misma, el segundo se cambia a otra en cuanto haya una que no lleve nadie (en la prueba, al conseguir
      una segunda técnica). Las lanza `SS.Weapons.castFrom` (`js/attacks.js`), que pasa a los perfiles de ataque de
      dónde salen (`s.from`): el proyectil, el estallido, los meteoritos alrededor del clon, el círculo bajo sus pies
      (y le sigue) y el rayo desde él (y pegado a él); el personaje no se gira. Su daño sale en los resultados como
      «Kage Bunshin» (`bunshin`).
    - **Icono**: el ninja de sombra haciendo el sello entre sus dos clones azules y el humo (pixel art de ChatGPT,
      original en `assets/specials/kage-bunshin/src/kage-bunshin.webp`, 1254×1254 con fondo blanco; `icono.png`,
      128 px: sus píxeles de verdad con `tools/pack-pixel.ps1 -Per 9.5`, 126×114 en una celda de 130, ampliados ×8 y
      reducidos).
- **Distancia de la cámara**: siempre la normal (`resize` en `js/game.js`: la escala sale solo del tamaño de la
  ventana). Hasta el 21-11-2026 los Ajustes tenían un **zoom de cámara** con tres opciones, Lejos, Normal y Cerca (el
  ajuste `zoom`, -1 / 0 / 1, que restaba o sumaba 1 a la escala): se quitaron Lejos y Cerca, y con ellas el ajuste
  (las cuentas que lo tenían lo pierden al cargar, en `migrate` de `js/save.js`). Además de la normal, solo la aleja la
  Ayuda de Nero.
  - **Más alejada** (21-11-2026; `CAM_FAR` al principio de `js/game.js`, en `camZoom`): la cámara normal ve 1,32
    veces más campo a lo ancho y a lo alto que la escala entera de la ventana: primero se alejó un 10 % (1,1) y luego un
    20 % más sobre eso (en una ventana de 1024 × 768: 342 × 256 px del juego → 376 × 282 → 451 × 338). **El 02-12-2026
    se acercó un 10 %: `CAM_FAR = 1.2`** (1,32 / 1,1; en esa ventana, **410 × 307**; con la Ayuda de Nero, que lo
    multiplica por 1,75, 718 × 538 en vez de 789 × 592: también un 10 % más cerca). En partidas
    simuladas con la cámara a 1,32 el equilibrio apenas cambia (los enemigos aparecen algo más lejos: quizá un poco más
    fácil para quien se mueve; quieto se sigue muriendo hasta el minuto ~20). Así la resolución interna (`rs`) ya no es
    entera (3 → 2,27): el lienzo sigue
    teniendo los píxeles reales de la pantalla y el pixel art (personajes, objetos) se dibuja como una ilustración, a su
    tamaño con suavizado. Para que con una escala no entera no se vea una raya entre los sectores del suelo,
    `drawGround` (`js/world.js`) dibuja cada sector y cada baldosa de borde a borde de píxeles reales del lienzo (sus
    esquinas, redondeadas con la transformación del lienzo).
- **Sin hojas que caen** (21-11-2026): en los terrenos con césped (Bosque de Konoha, Planeta Namek y Continente Oscuro)
  caían hojas por la pantalla (el clima `leaves` de `updateWeather` en `js/game.js`: rectángulos de 2 × 1 px verdes y
  naranjas, unos 2,5 por segundo, que bajaban en diagonal meciéndose); se quitaron de todos los mapas. El 02-12-2026
  se quitó además todo el clima de pantalla de los terrenos, que ya no usaba ninguno (lluvia y relámpagos, arena,
  brasas, burbujas, polen, niebla, tintes, agua, el Tsukuyomi y su luna: los campos `overlay`, `amb`, `tint`, `dark` y
  `water` de los biomas y `drawWater`); `Q.fx` ya solo controla la viñeta. Las hojas pintadas en
  el suelo (las calcomanías) siguen.
    - **Icono**: Nero de pie, de frente (pixel art de ChatGPT, original en `assets/specials/nero/src/nero.webp`;
      `icono.png`, 128 px: sus píxeles de verdad con `tools/pack-pixel.ps1 -Per 10.5`, 88×95, ampliados y reducidos).
  - **Jefes de las grietas** (`SS.BOSSES` en `js/data/levels.js`, los que tienen `rift`): en cada grieta sale **uno al
    azar** de los que tienen hoja (`SS.riftBosses`), elegido al abrirse el portal (su hoja se descarga mientras tanto);
    en una misma partida no se repite hasta que han salido todos. La grieta (`SS.RIFTS`, una sola: «Grieta
    Dimensional») no tiene jefe fijo: da el nombre, el color y la música.
  - **Al entrar, el nombre del jefe en grande** (`UI.riftIntro`, `#boss-pop`): encima «Grieta Dimensional», con el
    color del jefe (la tercera línea, para su título, `<em>`, que ya no se rellenaba, se quitó el 02-12-2026); entra
    de golpe, late, se queda unos 2,5 s y se va. El jefe sale
    a los 2,6 s, cuando el nombre empieza a irse, si su hoja ya ha llegado (se pide al abrirse el portal). Si no ha
    llegado a los 9 s (`RIFT_BOSS_WAIT`: el servidor local parado un momento, la red…), sale igualmente, dibujado
    provisional (una esfera de su color, con su barra de vida y sus ataques), y en cuanto llega su hoja (se vuelve a
    pedir sola) se dibuja con ella: la grieta nunca se queda sin jefe. (Antes esperaba a la hoja para siempre.)
  - **Cómo pelean** (`updateBoss` y `bossPattern` en `js/game.js`): con su hoja de animación (`'boss:<id>'`, pixel art
    en 8 direcciones) miran siempre al jugador, caminan hacia él (`walk`; quietos, `idle`) y, cada 2,5 s (1,7 s
    enfurecidos), hacen su ataque (`punch`): el patrón sale en su fotograma `hit`. Patrones: abanico, anillo y espiral
    de esferas de su color, embestida en línea recta (caminando acelerado), golpes en círculos donde está el jugador,
    onda que empuja, rayo en línea, meteoritos y teletransporte (cada jefe elige los suyos en `pats`). A media vida
    se enfurecen (más rápidos, más ataques y un aura roja que late detrás). Al caer, su derrota (`dead`) y se
    desvanecen. Su tamaño en el suelo (`r`), dónde les dan los proyectiles (`body`), dónde salen los números de daño
    (`top`) y desde dónde lanzan (`mouth`), en su ficha.
  - **Sus ataques, con los efectos de pixelfx** (15-12-2026, Sergio: «cambiar los ataques de los bosses del juego,
    excepto de Shenron; utiliza los efectos nuevos y la skill para crear sus ataques; si son diferentes entre los
    distintos bosses, mejor, y deben ser del color de su tipo»). Los 27 jefes, en las grietas, en el mapa y en la búsqueda
    de las bolas de dragón, usan los ataques de `js/jefes-grieta.js` (los del mapa, todos desde el principio, sin fases,
    con su ritmo de siempre y más deprisa al enfurecerse; antes, los patrones de `pats`, que ya no usan). Cada ataque de
    cada jefe se dibuja con un efecto de la librería **pixelfx** (https://github.com/patch-gg/pixelfx, MIT; la skill, en
    `.claude/skills/pixelfx/`): su **aspecto** (`fx` de su ficha en `SS.JEFES_GRIETA.jefes`, de los de `SS.JEFES_FX` en
    `js/data/jefes-fx.js`: el efecto, sus opciones, su escala, su punto de apoyo, cuándo da el golpe y hasta dónde se usa).
    Ningún jefe lleva la misma combinación: Kurama, garras, bolas de fuego, una Bijūdama oscura, aliento de fuego y
    pilares de llamas; Shukaku, estacas de arena, sismos y tornados; Lilith, carámbanos, lanzas y filas de picos de hielo;
    Megicula, calaveras que te siguen, llamas espectrales y tentáculos... Además de los 11 de antes (proyectil, impacto,
    rayo, onda, descargas, pinchos, remolino, anillos y los de las bolas) hay **cinco ataques nuevos**: **aliento** (un
    cono desde su boca que te da mientras estés dentro), **sismo** (una fila de lo suyo saliendo del suelo desde él hasta
    más allá de ti), **charco** (zonas que hacen daño mientras se está dentro), **zarpazo** (de cerca, un sector delante
    de él) y **orbe** (una esfera lenta que estalla donde estabas). Los avisos del suelo siguen siendo los de siempre.
    - **Del color de su tipo**: cada efecto se recolorea con una rampa de 8 tonos hecha con el color de su tipo principal
      (`SS.PFX.rampa`, `js/pfx.js`), también sus chispas, polvo, piedras y rocas (`rampas` y `tonos` de cada aspecto).
    - **Horneado**: dibujar un efecto de pixelfx cuesta de 0,2 a 3 ms por fotograma, así que cada efecto con su rampa se
      dibuja una sola vez (a 24 fotogramas por segundo, recortado) en un **hilo aparte** (un Web Worker), en cuanto se
      sabe qué jefe viene (el portal de la grieta, el aviso del jefe del mapa), y en la partida solo se pintan esas
      imágenes. Hasta que está listo, el ataque se dibuja como antes (con código). Memoria: hasta 160 MB (70 en el
      móvil); pasado eso, se vacía lo que hace más que no se usa.
    - **La librería** va empaquetada en `js/lib/pixelfx.js` con solo los efectos que se usan (78 de 244, con los de
      Shenlong): `npm install` y `node tools/pack-pixelfx.mjs` al añadir o cambiar un efecto en `js/data/jefes-fx.js`.
      `node_modules/` no se sube a ningún sitio.
    - **Seis ataques más, el segundo tipo y más tornados** (16-12-2026, Sergio: «fíjate en los vídeos 1, 2 y 4 en los
      ataques del boss, crea unos ejemplos para alguno de mis bosses, y también los ataques de tornado haz que salgan
      más; además, los bosses que tengan dos tipos que tengan también ataques de su otro tipo»). Son ideas de los vídeos
      de otro juego que mandó Sergio, hechas a nuestra manera, con nuestro dibujo y los efectos de cada jefe:
      **embestida** (un carril que se ilumina y se lanza por él dejando estelas suyas; desde la fase 2, dos seguidas,
      apuntando otra vez), **sombras** (copias suyas del color de su tipo que salen a tu alrededor, marcan una línea y
      cargan contra ti), **espiral** (sus esferas giran a su alrededor y salen en brazos que giran: empieza con un hueco
      hacia ti y el brazo de detrás te barre a media ráfaga), **cadenas** (carriles diagonales paralelos por los que
      cruzan filas de esferas, en orden al azar), **muralla** (una barrera que barre el suelo hacia ti desde el lado del
      jefe; desde la fase 2, otra cruzada) y **medialuna** (medias lunas en abanico que te persiguen un rato; las para un
      muro). Sus valores, en `SS.JEFES_GRIETA.ataques`; qué jefe usa cuáles, en su ficha (elección de Claude: uno o
      dos por jefe). En la fase 3 usan ya todos los suyos (`usa: [3, 4, 99]`; antes, hasta 9).
      - **Su segundo tipo**: los jefes con dos tipos llevan en su ficha `segundo`, los ataques que hacen con el otro:
        salen con su paleta, sus efectos (`fx2`, o los de `fx` horneados con su rampa) y su tipo de daño (`e.tipoGolpe`
        mientras se mueve el ataque, que `hurtPlayer` usa para la tabla de tipos). Los Demonios Gemelos (Fuego/Agua),
        por ejemplo, atacan con agua en los pinchos, la muralla, los anillos y el rayo.
      - **Más tornados**: el remolino sale de dos en dos (`n`, más los de la fase), hasta 5 a la vez (Megicula, 6), cada
        6 s (antes, uno, hasta 2 y cada 8 s), y los 13 jefes que lo tienen lo usan ya en la fase 1.
      - **Los especiales de los cambios de fase matan** (16-12-2026, Sergio: «que los ataques intermedios en los que el
        boss se vaya al medio de las fases 1 y 2 maten del tirón»): la explosión, el barrido y los meteoritos (`mata` en
        `SS.JEFES_GRIETA.especiales`) matan de un golpe si te pillan fuera de una cobertura (`hurtPlayer` mortal: sin
        armadura ni tipos; en la grieta, eso te expulsa, como siempre que caes). Los paran, como cualquier golpe, la
        invulnerabilidad de después de otro y las habilidades que bloquean. El aviso dice «¡Escóndete o caerás!».
      - **Y después, el estallido final** (16-12-2026, Sergio: «los bosses, aparte de lanzar sus ataques cuando se vayan
        al centro del mapa, lanzarán una especie de explosión y si no estás detrás de algún bloque de los que salen,
        mueres también»): en cada cambio de fase, cuando acaba su especial, el jefe junta energía otra vez 1,3 s (una
        esfera sobre él que late cada vez más deprisa; aviso «¡Va a estallar! ¡Detrás de un bloque o caerás!») y estalla
        (`gjEstallido`, `SS.JEFES_GRIETA.estallido`): un destello de toda la zona en peligro y una onda gruesa y rápida
        (620 px/s) que barre la arena. Solo pasa por donde ve el jefe, como los especiales: detrás de un pilar de
        refugio, un árbol, una roca o un muro no pasa nada; al descubierto, mata (te expulsa de la grieta). La zona en
        peligro, las sombras y el escudo sobre tu cabeza cuando estás a cubierto siguen a la vista hasta que estalla. El
        cambio de fase dura así unos 2 s más.
    - **Shenlong**, el jefe final (16-12-2026, Sergio: «rediseña también los de Shenron, pero estos deben de ser
      EXCLUSIVOS suyos; que el ataque en el que usa las bolas de dragón las siga usando, pero con una mejor animación, y
      cámbiale el nombre por Shenlong»). Se llama **Shenlong** en todo lo que se ve (su id sigue siendo `shenron`). Sus
      12 ataques (los de `finalPattern` en `js/game.js` y los cinco de `js/shenron.js`) llevan 13 efectos de pixelfx que
      **no usa ningún otro jefe** (los aspectos `shl-…` de `SS.JEFES_FX` y dónde va cada uno, `SS.JEFES_FX.shenlong`;
      `tools/pack-pixelfx.mjs` se niega a empaquetar si otro aspecto usa uno de sus efectos), con su verde esmeralda y su
      dorado (`tinte` y `otras`: rampas de un color suelto, no de un tipo): estrellas doradas (orbes y lluvia, que cae
      del cielo y estalla en un destello), gemas de jade (anillo), cristales con un sol que gira en su pecho (espiral),
      un relámpago encadenado (aliento) y la carga de luz en su boca antes, un haz de luz horneado ya tumbado (Rayo
      Celestial, `lienzo` y `caja`), el aro dorado de la Onda del Dragón con estrellas en los bordes de sus huecos,
      columnas de luz que caen del cielo (Relámpago Divino), tornados de hojas de jade y oro (Torbellino del Dragón), el
      golpe de su embestida contra el suelo y el de su mordisco. **Siete Esferas** sigue usando las bolas de dragón,
      ahora más grandes: salen de su pecho con un fogonazo dorado, se abren en corro (las de detrás, tapadas por él), se
      unen en una estrella de siete puntas y salen disparadas, girando, con su estela. Los avisos del suelo de todos sus
      ataques son verdes (`FINAL_BOSS.aviso`). Sin su aspecto horneado, cada ataque se ve como antes.
      Prueba: **`?shenlong`** en la dirección (`SS.PRUEBA_SHENLONG`): la partida de prueba de la búsqueda (con su
      build), pero al minuto 30 va directamente a la etapa 3 (la arena redonda), con los debilitamientos a su ritmo de
      siempre y sus ataques en orden al azar sin repetir hasta que han salido todos. Desde el 18-12-2026 (Sergio: «haz
      que en la prueba esté directamente en la fase 3»), sin su cinemática: al darle a Jugar, ya luchando, con el
      destello y «Fase 3 · ¡Juicio Final!».
    - **Torbellino del Dragón, con menos alcance** (18-12-2026, Sergio: «haz que tenga menos rango, que ahora mismo es
      prácticamente imposible de esquivar»): radio de 95 a 125 px (antes, de 150 a 215), te arrastra menos (10-20 px/s,
      antes 25-50) y solo hasta 1,25 × su radio (antes, 1,5). Shenlong se sigue moviendo con él («cuando Shenlong está
      usando el ataque se puede mover»), pero al 35 % de su velocidad (`mueve`, `shTorbK`), y mientras gira no salta
      delante de ti con su sello (antes iba a toda velocidad y, en el Juicio Final, más rápido que tú, no se podía salir).
      Corriendo en cuanto sale su aviso, te da como mucho una vez (antes, de 7 a 9).
    - **Cambios de fase** (17-12-2026, Sergio: «soluciona que cuando se cambia de fase aparezcan por ahí los ataques;
      cuando se cambia de fase 1 a la 2 o de fase 2 a la 3 haya un destello blanco y salga … Fase 2: Búsqueda de las
      bolas de dragón … Los deseos de Shenlong»). Al llegar Shenlong (minuto 30) y al empezar la etapa 3 (tras reunir
      las siete bolas), `cambioFase` en `js/game.js`: fuera todo lo de los ataques que seguía en marcha
      (`limpiaAtaques`: proyectiles, avisos del suelo, temporizadores de ataque marcados con `ataque: true`, lo de
      `js/jefes-grieta.js` aunque solo se vea, lo de Shenlong, tus proyectiles en vuelo, los números de daño, los
      meteoritos y las brechas de jefes de la búsqueda); antes se quedaba quieto durante las cinemáticas y luego seguía.
      Toda la pantalla, también el HUD, se pone blanca y se apaga en 1,1 s (`#destello`; con «Menos sacudidas y
      destellos», un velo blanco suave) y sale el nombre de la etapa en grande (`#fase-pop`, `UI.fasePop`;
      `SS.BUSQUEDA.etapas`): «Fase 2 · Búsqueda de las bolas de dragón» en naranja y «Fase 3 · ¡Juicio Final!» (hasta el 18-12-2026, «Los deseos de Shenlong»)
      en verde, que se va antes de que se abra la brecha de Shenlong. La reunión de las siete también limpia los ataques.
      Desde el 18-12-2026 (Sergio: «siguen apareciendo los ataques, orbes, grietas y demás objetos al pasar de fase»),
      también lo que quedaba en el suelo (`limpiaSuelo`: los orbes, el dinero y las llaves, que se cobran, la grieta,
      los cofres y las cajas, lo que se rompe y los efectos), y la cámara sigue solo al personaje en las fases 2 y 3
      (antes, a medio camino entre él y Shenlong).
    - **El Deseo de Shenlong** (18-12-2026, a petición; `bqDeseo` en `js/bolas.js`, `SS.BUSQUEDA.deseo`,
      `UI.deseo` y `UI.deseoReliquia`): tras la reunión de las siete, «Deseo de Shenlong» en grande y la ventana con
      tres deseos (la partida, parada): **Una reliquia más** (un hueco de reliquia más, `P.slots + 1`, también por
      encima del tope de la dificultad, y en él la que elijas de todas menos las que ya llevas), **Llaves ×2** y
      **ShuriKoins ×2** (el doble de lo ganado en la partida, al acabar: `endRun`, `ryoParts.deseo`; en los resultados,
      «Deseo de Shenlong»). Sin reliquias que elegir (o con la regla Sin reliquias del Desafío), solo los otros dos.
      Luego, la etapa 3.
      Prueba: **`?siete`** en la dirección (`SS.PRUEBA_SIETE`; 18-12-2026, Sergio: «dame una prueba de justo cuando
      consigues las siete bolas del dragón»): la partida de prueba de la búsqueda (con su build), pero al minuto 30 sin
      la cinemática de Shenlong, ya con seis bolas al azar y, a los 1,5 s, la séptima cae del cielo con su rayo de luz a
      unos pasos del personaje (`bqPruebaSiete` y `bqSieteTick` en `js/bolas.js`, como la última de verdad: 45 s para
      recogerla; si no, vuelve a esconderse y sale «Protege el artilugio»). Al recogerla, la reunión, el Deseo de
      Shenlong y la etapa 3. Las bolas regaladas no cuentan para el Ranking (`bqResult` → `regalo`, `applyRun`).
    - **El Juicio Final** (18-12-2026, a petición: Sergio pasó la idea de un jefe final de otro juego, «tómalo como
      referencia, que en mi juego sigue siendo Shenlong con sus ataques»; todo adaptado a Shenlong; `js/juicio.js`,
      `SS.BUSQUEDA.fase3.juicio` en `js/data/bolas.js`, sus ataques nuevos en `js/shenron.js`): la lucha de la etapa 3.
      - **Invencible y cada vez más duro**: al empezar, un tipo al azar (su chip en la barra; tus ventajas de tipo
        cuentan) y recibe el 50 % del daño; cada minuto, un 15 % menos (`toma`: hasta el 5 %). Sale en el HUD:
        «Shenlong recibe X %».
      - **Te persigue**: ×0,85 tu velocidad al empezar, ×1 al minuto 1, ×1,12 al 3 y ×1,4 al 10 (`vel`). Su toque quita
        el 45 % de tu vida (y te aparta, con 0,9 s sin daño); desde el minuto 10, KO (`jzToque`).
      - **Daño puro**: lo que te hace Shenlong no lo frenan la armadura, la defensa, las pasivas de aguante, los bloqueos,
        Rouge ni las vueltas a la vida (`hurtPlayer`, `jzPuro`); solo Fragilidad lo sube.
      - **No se huye**: si te alejas más de 300 px, o cada 20 s, desaparece y sale un sello dorado delante de ti, por
        donde vas; a los 0,9 s cae ahí. Tres saltos así en 45 s te sellan el dash del Super Saiyan (y, sin dash, otra
        Lentitud).
      - **Rompe tus reliquias**: a los minutos 2, 4, 6 y 8, una al azar (en el HUD, cuánto falta).
      - **Ataques nuevos** (además de los suyos de siempre): **Cruz de Jade** (4 rayos en cruz desde él hasta el borde,
        uno hacia ti; 8 desde los 30 s), **Senda del Dragón** (estallidos dorados por el camino que acabas de pisar),
        **Presión del Dragón** (4 s al 60 % de tu velocidad y sin dash) y **Abanico Celestial** (16 rayos finos que
        barren un cuarto de vuelta uno tras otro). **Escamas Doradas**: desde el minuto 5, un carril de escamas que
        giran alrededor de la arena; desde el 7, otro más dentro, al revés. Una escama quita el 35 % y te saca del carril.
      - **Legendario**: aguantar 10 minutos (sale «Juicio Final · ¡Legendario!»; después, su toque ya es KO). En los
        resultados, «m:ss en el Juicio Final»; en el Ranking de tiempo, «★ Legendario» y, a igual tiempo, gana quien
        más daño le hizo en él (`jt` y `jd` en la partida guardada).
      - Lo de «en grupo» de la referencia no está: aún no hay partidas en grupo de verdad. Prueba: **`?shenlong`**, y
        **`?shenlong&juicio=5`** para empezar la lucha en el minuto 5 (`SS.PRUEBA_JUICIO`).
    - **El gorro navideño de Shenlong** (18-12-2026, Sergio, con tres gorros de Papá Noel en pixel art de referencia:
      «quiero que se vea bien con todas las animaciones que hace, así que anímalo todo bien»): está dibujado en su hoja
      (`assets/bosses/shenron-gorro.png`) y en su icono (`shenron-icono.png`), con `tools/gorro-shenlong.py`: en cada
      fotograma de cada dirección busca sus cuernos (la forma de los del reposo, girada) y pone ahí el gorro (de lado o
      de frente, según la dirección), girado con la cabeza. La hoja sin gorro queda en `assets/bosses/src/shenron/`. Si
      se vuelve a generar la de Shenlong con `tools/pack-characters.ps1`, hay que volver a pasar `tools/gorro-shenlong.py`.
  - **Kurama** (`kurama`, el primero; exportación de PixelLab en `assets/bosses/src/kurama/`, original en
    `PERSONAJES/JEFES DE LAS GRIETAS/KURAMA/`): el Zorro de Nueve Colas, de unos 94 px del juego de alto (algo menos
    del doble que el jugador). Quieto (la exportación no trae reposo animado: la imagen de cada dirección), caminando
    (8 fotogramas), ataque (9: se agazapa y lanza un mordisco; el patrón sale en el 5.º) y derrota (9: se desploma).
    Ataca en abanico y en anillo con chakra naranja, embiste, golpea donde está el jugador, ruge para apartarlo y
    dispara la Bijūdama en línea (`beam`). En su exportación, este y oeste (y noreste y noroeste) venían cambiados:
    la herramienta los corrige (`$PL_DIRFIX`).
  - **Nuevos jefes de las grietas** (28-11-2026; exportaciones de PixelLab en `assets/bosses/src/<id>/`, originales en
    `PERSONAJES/JEFES DE LAS GRIETAS/NUEVOS JEFES/<NOMBRE>/`): **19 más**, montados como Kurama: quietos (la imagen de
    cada dirección; ninguno trae reposo animado), caminando (8 fotogramas), ataque (9) y derrota (9), en las 8
    direcciones y a su misma escala (`k: 1.5`; su hoja, `plSheet` en `js/data/levels.js`). Con ellos, en cada grieta (y
    en cada jefe del mapa) puede salir cualquiera de los 20.
    - **Bijū** (los otros nueve, por número de colas): **Shukaku** (`shukaku`), **Matatabi** (`matatabi`), **Isobu**
      (`isobu`), **Son Gokū** (`songoku`), **Kokuō** (`kokuo`), **Saiken** (`saiken`), **Chōmei** (`chomei`), **Gyūki**
      (`gyuki`) y el **Jūbi** (`jubi`, el Diez Colas).
    - **Bestias de One Piece**: **Laboon** (`laboon`), el **Señor de la Costa** (`senorcosta`), **Momoo** (`momoo`),
      **Megalo** (`megalo`), **Wadatsumi** (`wadatsumi`), **Zunesha** (`zunesha`), el **Devorador de Islas**
      (`devorador`), **Birdy** (`birdy`), **Mottled** (`mottled`) y el **Pulpo Globo** (`pulpoglobo`).
    - **Fichas**: título (lo de antes de « · », p. ej. «El Toro Pulpo de Ocho Colas»; detrás, el «derrótalo para ganar
      una habilidad especial» de todos), color (el de sus proyectiles, su aura y su nombre al entrar) y vida, velocidad y
      daño cerca de los de Kurama (1.200, 40, 12): los grandes y lentos, más vida (Jūbi y Zunesha, 1.500, a 36 y 30;
      Isobu, Laboon y Wadatsumi, 1.400), y los ágiles, menos y más rápidos (Matatabi, Chōmei y Birdy: 1.000 de vida, a
      48-52). Daño, de 11 a 14 (el Jūbi y Zunesha, 14).
    - **Patrones** (`pats`; cada uno, los que le pegan): Shukaku, abanico, espiral, golpes, meteoritos y rayo (balas de
      aire y arena); Matatabi, abanico, embestida, teletransporte, espiral y anillo (ágil, con llamas azules); Isobu,
      anillo, embestida, onda, golpes y rayo; Son Gokū, meteoritos de lava, abanico, golpes, embestida y rayo; Kokuō,
      embestida, onda (vapor), anillo, abanico y golpes; Saiken, espiral, anillo, golpes, onda y disparos que persiguen
      (`snakes`: burbujas ácidas); Chōmei, disparos que persiguen (insectos), abanico, teletransporte, embestida y
      espiral; Gyūki, golpes, embestida, abanico, rayo, onda y disparos que persiguen; Jūbi, anillo, meteoritos, rayo,
      golpes, espiral y onda. Laboon, embestida, onda, anillo y golpes; Señor de la Costa, embestida, abanico, rayo,
      golpes y anillo; Momoo, embestida, onda, abanico y anillo; Megalo, embestida, abanico, golpes y anillo;
      Wadatsumi, onda, golpes, meteoritos y rayo; Zunesha, golpes, meteoritos, onda y anillo; Devorador de Islas,
      embestida, abanico, anillo y onda; Birdy, abanico, embestida, espiral y teletransporte; Mottled, anillo, espiral,
      embestida y onda; Pulpo Globo, disparos que persiguen, meteoritos, anillo y teletransporte.
    - **Alturas** (px del juego, quietos de frente; Kurama, 97, y el jugador, unos 55): Kokuō 103, Zunesha 97, Señor de
      la Costa 93, Shukaku y Pulpo Globo 90, Gyūki y Birdy 88, Devorador de Islas, Matatabi y Momoo 83, Chōmei, Isobu,
      Jūbi y Saiken 81, Mottled 80, Wadatsumi 79, Megalo 78, Son Gokū 72 y Laboon 65 (el más pequeño). PixelLab los
      dibujó a la misma escala que Kurama: no se reescala ninguno (sus tamaños no siguen los de la serie: Laboon y
      Zunesha, gigantescos en One Piece, son de los más bajos y de los más altos de aquí sin más). `r`, `body`, `top` y
      `mouth`, medidos sobre su dibujo (la boca de Kokuō, en lo alto de su cuello, a 70; la de Laboon, a 22).
    - **Golpe** (`hit`, el fotograma del ataque en que sale el patrón): el 6.º casi todos; el 5.º Matatabi, Kokuō,
      Chōmei, Wadatsumi y Mottled; el 7.º Señor de la Costa, Momoo y Pulpo Globo; el 8.º Megalo. En varios no golpean
      todas las direcciones a la vez (Kokuō, en diagonal, en el 4.º; de lado, en el 6.º): se eligió el de la mayoría.
    - **Arreglos de las exportaciones** (`$PL_DIRFIX`; las 8 direcciones de cada animación, revisadas fotograma a
      fotograma): el fallo más repetido, la **derrota de lado** (Birdy, Chōmei, Gyūki, Isobu, Shukaku, Son Gokū,
      Wadatsumi y Zunesha) **o en las diagonales de arriba** (Gyūki, Shukaku, Son Gokū, Jūbi, Kokuō, Laboon, Matatabi,
      Momoo y Señor de la Costa), que se gira hacia la cámara a media caída: sale de la diagonal de abajo de su lado, de
      la de arriba o de la de arriba del todo, que caen sin girarse. Y el **ataque hacia arriba** que se pone de lado
      (Chōmei, Shukaku, Son Gokū, Matatabi, Zunesha y Señor de la Costa: sale de una diagonal de arriba; el de Birdy se
      convertía en otro bicho, un dragón rosa), y el de Laboon en las diagonales de arriba (sale del de su lado).
      Además:
      - **Wadatsumi**: sus imágenes quietas venían corridas una dirección (la que PixelLab llama `north` era la de
        arriba-izquierda, `north-east` la de arriba…), y al caminar y atacar, `north` es arriba-izquierda y `north-west`
        repite la de la izquierda (no trae arriba-derecha: sale de su `north` reflejada). Su ataque hacia arriba sale de
        arriba-izquierda (no trae ninguno bueno), y su derrota hacia arriba y en las diagonales de arriba, de la que
        empieza en la dirección buena (no trae ninguna que no se gire hacia la cámara).
      - **Zunesha**: `south-east` y `south-west` venían cambiadas en todas sus animaciones (como el este y el oeste de
        Kurama).
      - **Momoo**: sus cuatro diagonales venían cambiadas (`north-east` miraba arriba-izquierda, `south-east`
        abajo-izquierda…, salvo su imagen quieta de abajo-izquierda), y su `west` no era de perfil sino de tres cuartos de
        frente: sale de su `east` reflejada.
      - **Megalo**: su derrota solo cae de verdad hacia abajo (se hunde y se aplasta); en las otras 7 direcciones repetía
        su balanceo de quieto sin caer: todas salen de la de abajo (al caer, se pone de frente).
      - **Shenlong** (el jefe final, 05-12-2026): su ataque no trae la dirección de arriba (sale de arriba-derecha) y su
        aparición solo viene de frente: las otras 7 direcciones se guardan vacías (`'-'` en `$PL_DIRFIX`: un fotograma
        de 1 px transparente, sin copiar 7 veces la de frente en la hoja). En su aparición sube volando y vuelve a bajar
        atravesando el borde de arriba de su lienzo: las 20 filas de arriba se desvanecen (`$PL_FADETOP`).
      - **Pulpo Globo**: en su derrota hacia abajo, el barco que lleva se convertía en unas piernas con pantalones y
        zapatillas (sale de abajo-derecha). **Señor de la Costa**: la suya se zambullía y volvía a salir entero (igual).
      - **Saiken**: al caminar en las diagonales de abajo, a media zancada se ponía de frente (sale de la de su lado).
    - **Devorador de Islas, sin derrota de verdad**: la que trae no lo es (en las 8 direcciones abre la boca y vuelve a
      cerrarla, sin caer). Mientras no llegue otra de PixelLab, su derrota son sus 4 primeros fotogramas (abre la boca) y
      se queda así mientras se desvanece (`plSheet(5, { dead: … })`). Los otros cinco (`dead-5` a `dead-9`), sin usar,
      no se guardan en su hoja desde el 02-12-2026 (`$PL_SKIP`).
    - **Detalles que se dejaron como vienen**: Birdy no llega a tumbarse al caer, y solo de lado lleva debajo un disco de
      agua; la derrota hacia arriba de Mottled apenas cae; el ataque hacia abajo de Laboon y Megalo apenas se nota; las
      colas de Isobu (de lado) y los tentáculos de Gyūki (en las diagonales de abajo) se encogen un momento al caminar; el
      Señor de la Costa, de lado, flota unos 4 px sobre su sombra; Kokuō, Matatabi y el Señor de la Costa vuelven la
      cabeza hacia la cámara ya tumbados en la derrota de lado.
  - **Diablos de Black Clover** (14-12-2026, Sergio: «vamos a añadir bosses nuevos y quiero que les pongas todo lo que
    tienen los bosses anteriores»; exportaciones de PixelLab en `assets/bosses/src/<id>/`): **7 más**, montados como los
    de antes (quietos, caminando 8, ataque 9 y derrota 9, en las 8 direcciones, `k: 1.5`, `plSheet`), con todo lo que
    tienen los demás: ficha en `SS.BOSSES`, tipos, combate de tres fases en las grietas (`SS.JEFES_GRIETA.jefes`),
    patrones como jefes del mapa y de la búsqueda de las bolas de dragón, traducciones y su novedad en el menú. Con
    ellos, en cada grieta (y en cada jefe del mapa) puede salir cualquiera de los 27.
    - **Lucifero** (`lucifero`), el Rey Supremo del Inframundo; **Adramelech** (`adramelech`), uno de los Tres Reyes del
      Inframundo; **Megicula** (`megicula`), la Diablesa de las Maldiciones; **Zagred** (`zagred`), el Diablo que Engañó
      a los Elfos; **Lilith** (`lilith`), la Diablesa del Hielo; **Naamah** (`naamah`), la Diablesa del Fuego, y los
      **Demonios Gemelos** (`gemelos`; en la exportación, «Demonios Gemelos (Fusión)»), la fusión de las dos.
    - **Elegido por Claude** (Sergio solo mandó el arte y los nombres): títulos, colores, vida, velocidad y daño
      (Lucifero 1.500 / 40 / 14, como el Jūbi; Demonios Gemelos 1.450 / 40 / 14; Adramelech 1.400 / 38 / 13; Megicula
      1.300 / 36 / 13; Zagred 1.250 / 44 / 13; Lilith 1.100 / 46 / 12 y Naamah 1.100 / 48 / 12), tipos (ver «Tipos de los
      jefes»), patrones del mapa (`pats`) y ataques de grieta con sus dos especiales (en `js/data/jefes-grieta.js`, cada
      uno con su porqué).
    - **Medidas** (px del juego, quietos de frente, alas y cuernos incluidos): Zagred 109, Demonios Gemelos 108, Naamah
      107, Lilith y Lucifero 105, Megicula 101 y Adramelech 96. Su `r` (18-22), más estrecho que el de las bestias: solo
      pisan sus pies o su capa. **Golpe** (`hit`): el 6.º casi todos; el 5.º Lucifero y Zagred.
    - **Hojas**: con `python3 tools/pack-pixellab.py --jefe <id>…` (14-12-2026: el modo de jefes de la herramienta de
      Python; con él, las hojas de los 20 de antes salen píxel a píxel iguales que las de `pack-characters.ps1`).
      Revisados fotograma a fotograma: las 8 direcciones de cada animación venían bien. Arreglos (`DIRFIX` y `BORRAR`
      en la herramienta): la derrota de **Naamah** y de **Zagred** en las diagonales de arriba se giraba de lado a media
      caída enseñando la cara (sale de la de arriba), y en la de **Adramelech** hacia arriba, del 5.º al 9.º fotograma,
      PixelLab escribió una línea de letras blancas sin sentido sobre su capa (se borra al empaquetar; la exportación
      se queda como vino). Los **Demonios Gemelos** son medio de fuego y medio de hielo: al andar, atacar y caer,
      PixelLab hizo sus tres direcciones de la izquierda reflejando las de la derecha (de lado, alas de hielo en las
      dos), pero sus imágenes quietas no (de lado a la izquierda, de fuego), así que al pararse cambiaba de alas: quietos
      a la izquierda salen también de las de la derecha reflejadas. Se dejaron como vienen: el ataque de Lucifero y de
      Zagred en las diagonales de arriba se pone de lado al golpear (hacia su lado, que es adonde ataca).
    - Su novedad en el menú lleva `assets/bosses/lucifero-icono.png` (Lucifero quieto de frente).
    - **Prueba**: `?grieta=blackclover` en la dirección (14-12-2026, Sergio: «dame una prueba en la que estén los siete
      personajes nuevos»): una partida normal en la que cada grieta trae al siguiente de los siete, en el orden en que
      los mandó (Adramelech, Demonios Gemelos, Lilith, Lucifero, Megicula, Naamah y Zagred); la primera se abre sola al
      empezar y cada una a los pocos segundos de salir de la anterior. Vale cualquier lista de ids,
      `?grieta=lilith,naamah,gemelos` (ver el final de `js/jefes-grieta.js`).
  - El jefe provisional, el **Campeón del Coliseo** (un gladiador espectral dibujado por código con el color de su
    grieta), se quitó al llegar Kurama.
  - Misiones: «Derrota a <jefe> en una grieta dimensional» (`riftBoss`); las de antes, «Vence a <jefe> en <grieta>»
    (`riftWin`), se quitan al cargar la cuenta.
  - **Aspecto del portal** (el de la grieta; hasta el 21-11-2026, también el de vuelta): pixel art de PixelLab (16-11-2026; original en
    `PERSONAJES/ELEMENTOS/DIMENSIONAL BREACH/`, copiado en `assets/fx/src/grieta.gif`): un desgarro vertical morado con
    rayos y jirones alrededor que palpita en bucle (8 fotogramas a 5 por segundo, como el GIF). Su tira es
    `assets/fx/grieta.png` (8 celdas de 140×140) y la dibuja `SS.FX.drawRift` (`js/sprites/fx.js`), con los píxeles
    nítidos, como los personajes. El diseño no trae apertura ni cierre, así que se hacen en el código: **se abre** en
    0,42 s como un desgarro (una raya vertical que crece hasta su alto y luego se ensancha con un pequeño rebote) y al
    acabarse el tiempo **se cierra** en 0,4 s al revés (se estrecha hasta la raya y la raya se encoge). Solo se puede
    entrar cuando ya está abierto del todo; mientras se cierra no se muestran la flecha ni el marcador. Mide ~60 px del
    juego de alto (a la escala de los personajes de PixelLab, `PL_K`) y flota 4 px sobre el suelo, con una sombra morada
    oscura. Es igual para todas las grietas (el color de cada grieta sigue en la flecha y el aviso). Las medidas y los
    tiempos están en `RIFT`. Mientras la imagen carga se dibuja el portal de pixel art dibujado por código (`FX.rift`).
    El anterior, una ilustración que se abría y se cerraba con sus propios fotogramas, está en
    `_retirado/grieta-ilustrada/` (con su código).
  - **Flecha que señala la grieta** (junto al personaje, con la distancia en metros): otra ilustración animada,
    `assets/fx/flecha.webp` (fondo transparente, 10 fotogramas en una cuadrícula de 5×2, mirando a la derecha), dibujada
    por `SS.FX.drawGuide` y girada hacia la grieta alrededor del centro de su celda. Late a 12 fotogramas/s creciendo y
    encogiéndose (fotogramas 2-9: el primero y el último, casi invisibles, se saltan para que no parezca desaparecer).
    Mide hasta ~22 px de largo y va a 32 px del centro del personaje (sin taparlo), con la distancia más allá. Es azul en
    todas las grietas; la distancia sigue con el color de cada una. Mientras carga, la de pixel art de antes (`FX.arrow`).
  - **Flecha en el borde de la pantalla** (cuando la grieta queda fuera de la vista, con los segundos que le quedan detrás,
    del color de la grieta): desde el 07-12-2026, el diseño del usuario, una flecha blanca de pixel art con contorno
    negro (`assets/fx/flecha-borde.png`, de `assets/fx/src/flecha-borde.png` con `tools/pack-icons.ps1`, sin su
    resplandor), dibujada por `SS.FX.drawEdge` (`EDGE`: 18 px del juego de lado; la flecha, unos 17 × 13) y girada
    hacia la grieta; los segundos van 16 px por detrás. La misma flecha, **teñida de su color** (multiplicando: el
    blanco toma el color y el contorno sigue negro; `tinted`, una vez por color y tamaño), señala desde ese mismo día
    las **llaves del suelo** (del color de cada llave, más pequeña: `EDGE.small`, 13 px) y a **Shenlong** (roja, con
    «!»), a petición del usuario. Hasta ese día, y mientras carga, un triángulo de su color (`drawArrow` en `js/game.js`).
- **Tiempo máximo: 30 minutos** (`FINAL_T`). Un minuto antes, aviso («Algo se acerca…») y el reloj se pone amarillo con
  la cuenta atrás (su hoja empieza a descargarse). Al minuto 30 llega **Shenlong**, el jefe final (desde el 05-12-2026;
  esa mañana, Calamidad Inmortal, en `_retirado/jefe-final-calamidad/`, y antes, Kurayami, un espíritu de humo dibujado
  a mano):
  - **Su llegada es una cinemática** (`summonFinal`, `updateCine`, tiempos en `CINE`, ~11 s): la partida se queda quieta
    (el reloj en 30:00; el personaje, en reposo mirándolo), el HUD se aparta (`UI.cine`), salen franjas negras de cine,
    la música se apaga y retumba el suelo (`rumble`). La cámara va despacio hasta donde aparece (165 px al norte del
    personaje, dentro del Santuario Celestial), suena la brecha (`breach`) y **aparece**: su animación de aparición
    entera, los 28 fotogramas a 10 por segundo (2,8 s, `CINE.spawn`; desde la noche del 05-12-2026, a petición, para que
    sea fluida: hasta entonces, solo los 9 de la bajada en 4,4 s, a saltos), con un fogonazo (se hace visible en 0,25 s)
    y latidos (temblor y anillos): se enrosca, sube volando y desaparece, baja del cielo de cabeza y se posa. Lo que sale
    por arriba de su dibujo se desvanece en vez de quedar cortado (las 20 filas de arriba de esos fotogramas, cada vez
    más transparentes: `$PL_FADETOP` en `tools/pack-characters.ps1`), así no se ve el corte ni en pantallas altas (iPad,
    móvil), donde la franja negra no llega a taparlo. Al terminar **ruge** con las fauces abiertas: su **alarido de
    dragón** (`roar`, en `js/audio.js`; desde la noche del 05-12-2026, a petición, intimidante y amenazante, con mucho
    chillido y de 2,8 s con su eco: un gruñido grave que crece y estalla a los 0,42 s; lo que más se oye es **la voz**
    (lo que era el chillido), tres sierras graves (172, 232 y 310 Hz) y su subarmónico (86 Hz, la voz que se quiebra) que
    suben al estallar, se tensan hacia la mitad y caen hasta la mitad al final, con un vibrato lento y un temblor
    irregular, por un formante a ~785 Hz, otro a ~400 Hz y un pecho grave (paso bajo a 420 Hz), muy raspada por la
    distorsión; debajo, cinco sierras graves
    desafinadas con un temblor áspero, un estertor de ruido a pulsos rápidos, distorsión y tres formantes que se abren y
    se cierran como una garganta enorme, un retumbo, el golpe con un bombo que cae y un eco muy flojo. Después, a petición, aún más
    chillido y más bajito: el gruñido, unos 8 dB más bajo, y el chillido casi igual (en conjunto, ~5 dB menos); y luego,
    también a petición, tres veces **más grave**: cada vez, todo una cuarta más abajo (×0,75; en total ×0,42, unos 15
    semitonos: el chillido, de 820-1480 Hz a 615-1110, 460-830 y 345-620, sus formantes de ~3 y ~1,5 kHz a ~2,3 y ~1,2,
    ~1,7 kHz y ~900 Hz, y ~1,3 kHz y ~675 Hz, las cuerdas de 52-112 Hz a 39-84, 29-63 y 22-47, la boca, el estertor y el
    retumbo, que desde la segunda vez acaba en 20 Hz, lo más grave que se oye), con el mismo volumen y la misma
    duración; luego **menos eco**: la mitad de volumen (0,2 de mezcla en vez de 0,38, unos 5,6 dB menos) y casi una sola
    repetición (0,15 de realimentación en vez de 0,28); y por último **su tono mucho más grave e intimidante, y menos
    eco**: la voz una octava más abajo (de 345-620 Hz a 172-310) con su subarmónico y su pecho, sus formantes de ~1,3 kHz
    y ~675 Hz a ~785 y ~400 Hz, el vibrato más lento (de 13→9 a 8→5,5 por segundo), más raspada (más voz por la
    distorsión), la garganta un 20 % más abajo, un bombo que cae de 75 a 30 Hz en el estallido y el eco casi quitado (una
    sola repetición a 0,07, sin realimentación, unos 9 dB menos). Con la misma sonoridad que antes, medida (render sin
    conexión con `OfflineAudioContext` y ponderación K): ±0,7 dB en cascos y en altavoces pequeños. Esa noche,
    primero, un rugido de 3,8 s con el chillido más bajo y corto; antes, `howl`, el aullido de Calamidad):
    la pantalla tiembla y se tiñe de rojo, y salen tres ondas. La cámara vuelve al personaje y sale **su nombre en grande** (`UI.finalIntro`: «Jefe final» encima y
    «Sobrevive todo lo que puedas» debajo), vuelve el HUD con su barra, llega la llave única y empieza la lucha, con
    **la música de la batalla final** (`'final'` en `js/audio.js`: épica, en re menor, con taikos, bajo, metales, cuerdas
    y melodía), que suena hasta que termina (al caer se apaga en 2,5 s; `SS.Audio.stopMusic`). Al empezar, 2 s de
    invulnerabilidad para el personaje y el jefe se queda quieto 0,8 s antes de empezar. Si su hoja aún no ha llegado al
    abrirse la brecha, la cinemática la espera (como mucho 8 s).
  - **No se le puede derrotar, pero sí golpear** (desde la noche del 05-12-2026, a petición): en cuanto acaba su
    cinemática, las técnicas lo ven como a un jefe (`finalTarget`, en `query`, `nearest` y `visibleEnemies`: lo apuntan
    y le dan, con sus números y su destello) y tiene **vida infinita**: no cae nunca. Todo lo que se le hace se suma en
    `stats.finalDmg` (`hitEnemy`) y se ve **debajo de su barra**, siempre llena («Daño causado: …», `#bossbar .bdmg`,
    cada 0,12 s) y, al acabar la partida, **en el resultado**, debajo del tiempo («… de daño a Shenlong mientras
    sobrevivías», `.res-fin`). El Sello explosivo gigante no le hace nada (a los jefes les quita el 5 % de su vida
    máxima, que en él es infinita). Atraviesa los edificios (vuela) y no se aleja de la plataforma (`world.fly`). El
    reloj se pone rojo y late. (Hasta entonces, los golpes no le hacían nada: no estaba entre los enemigos.)
  - **La lucha** (05-12-2026, a petición: empieza fácil, con el jefe atacando de lejos una y otra vez, y poco a poco se
    acerca y se vuelve más difícil, obligando a correr y esquivar, hasta que te alcanza; quien esquive bien aguanta unos
    minutos más; `FINAL_FIGHT`, `updateFinal` y `finalPattern` en `js/game.js`). Todo depende de cuánto dura ya la lucha
    (sobre `ramp`, 240 s; del primer valor al segundo):
    - **Distancia**: se queda a 215 px de ti y te rodea (cambia de sentido cada 3-6 s; al principio, si te acercas, se
      aparta), y esa distancia baja hasta 0 a los 4 minutos. Por encima y por debajo de ti cuenta más (encima se queda a
      la distancia / 1,7 y debajo / 1,3), porque la pantalla es más baja que ancha; y **la cámara se inclina hacia él**
      (`CAM_FINAL`: el 35 % del camino hasta su cuerpo, como mucho 100 px a los lados y 70 arriba o abajo), así casi
      siempre se le ve. Una flecha roja indica dónde está si no.
    - **Velocidad**: de 0,55 a 1,15 veces la del personaje (y sigue subiendo): al empezar no te alcanza, a los 3
      minutos va tan deprisa como tú y a los 5, ×1,3.
    - **Ataques a distancia**, cada 2,6 s al principio y cada 0,85 s a los 4 minutos (±15 %; desde los 150 s, un 35 %
      de las veces encadena otro enseguida), siempre con su gesto antes (se encoge y abre las fauces, casi quieto).
      Hacen de daño una parte de la vida máxima del personaje (del 6 % al 20 % por impacto; le vale su armadura), y lo
      que avisa en el suelo avisa de 1,15 s a 0,6 s antes: **orbes** dorados en abanico (3, 5 y 7), **lluvia** de
      explosiones a tu alrededor (de 3 a 8, la primera donde estás); desde los 20 s, su **aliento** en línea recta (desde
      la mitad, tres en abanico; se queda quieto mientras lo lanza); desde los 45 s, un **anillo** de orbes (de 12 a 24;
      al final, dos seguidos); desde los 80 s, **embestidas** (avisan en el suelo: al principio se queda a ~70 px de donde
      estabas y al final te pasa de largo); y desde los 130 s, una **espiral** de orbes.
    - **Su contacto es mortal** (sin esquiva, armadura ni reducción), y de cerca muerde una y otra vez.
    - Probado con un jugador simulado (Naruto a nivel 1, 160 de vida): quieto, aguanta 78 s (9 golpes en los primeros
      30); huyendo sin más, unos 3 minutos; esquivando, de 2 a 3 minutos (una persona que esquive bien, más, hasta que
      le alcanza). (Hasta el 05-12-2026, Calamidad Inmortal solo te perseguía, cada vez más deprisa: ×1,5 la velocidad
      del personaje a los 27 s y ×2 a los 50; hasta el 20-11-2026, el Kawarimi también la atravesaba mientras duraba su
      invulnerabilidad. Antes, la mejora «Voluntad Inquebrantable» del Entrenamiento hacía revivir una vez; se quitó el
      20-11-2026, y `P.revives`, que ya no daba nada, el 02-12-2026.)
  - **Su hoja** (pixel art en 8 direcciones de PixelLab, de 128 px, en `assets/bosses/shenron.png`; recortes en
    `js/data/bosssheets.js`, de la exportación `assets/bosses/src/shenron/` con `tools/pack-characters.ps1`; original en
    `ANIME SURVIVOR\PERSONAJES\JEFES DE LAS GRIETAS\JEFE FINAL\`): su ficha es `FINAL_BOSS` en `js/game.js` y su id,
    `'final:shenron'` (`js/sprites/anim.js`; no está en `SS.BOSSES`, para que no salga en las grietas). Animaciones:
    `spawn` (su aparición entera: del 2.º al 29.º fotograma, el 1.º es su reposo; solo viene de frente y las demás
    direcciones se guardan vacías, `'-'` en `$PL_DIRFIX`), `roar` (los fotogramas de su ataque de frente con las fauces
    abiertas), `walk` (al moverse, más deprisa cuanto más corre) y `punch` (se encoge y lanza un mordisco: antes de cada
    ataque, con el ataque en su 5.º fotograma, `hit`, y de cerca, una y otra vez; no trae la dirección de arriba: se usa
    la de arriba-derecha). Se dibuja a 2,3 veces su hoja (~150 px de alto y ~175 de ancho, ajustado a píxeles enteros:
    `finalScale`), con el borde rojo de los enemigos, su sombra y un aura dorada y verde que late detrás (`drawFinal`).
    Su cuerpo (el contacto) tiene 20 px de radio; sus orbes salen de su boca, a 90 px del suelo. Icono de Novedades:
    `assets/bosses/shenron-icono.png` (su reposo de frente).
  - **Partida de prueba de la batalla final** (para probarla sin jugar 30 minutos): `serve.ps1 -PruebaJefeFinal` (en
    `.claude/launch.json`, la configuración `prueba-jefe-final`, en el puerto 8131) pone `window.SS_PRUEBA` en la página y
    cada partida empieza ya en el minuto 30, con la cinemática y sin enemigos normales. Solo en ese servidor: el juego
    normal no cambia, y cada puerto guarda su propia partida en el navegador.
- La partida termina al caer (o al abandonarla). **Aguantar hasta el minuto 30** da **una llave única** (desde el
  01-12-2026: sale «+1 Llave única» en cuanto llega el jefe final, con la llave en el recuadro del botín junto a las que
  hayan caído, y se guarda al
  terminar; antes, 2 tickets; ver **Tienda**) y 1200 ShuriKoins extra, y
  cuenta para los logros «Aguanta 30 minutos en N partidas» (`stats.cleared`; hasta el 29-11-2026 completaba el territorio
  y desbloqueaba el siguiente). Además, 25 ShuriKoins por minuto aguantado, el botín y las bajas.
- **Récord de tiempo:** el resultado muestra el tiempo en grande y avisa si es un récord nuevo de la cuenta
  (`stats.bestTime`; hasta el 29-11-2026, del territorio, en `bestTime`).
- **Récords: rankings de partidas** (29-11-2026; `SCREENS.records` en `js/ui.js`, estilos en «RÉCORDS: RANKINGS DE
  PARTIDAS» al final de `css/style.css`). Organizada como el ranking de referencia que trajo el usuario (solo su
  organización: el diseño es el de la Colección):
  - Arriba, **modo** (Solo; Grupo, apagado con «Próximamente»), **periodo** (Diario, desde las 0:00 de hoy; Semanal,
    desde el lunes; Mensual, desde el día 1; Histórico; y Desafío semanal, apagado con «Próximamente»), **de quién**
    (Todos o Solo yo) y un **filtro por personaje** (por su nombre, sin tildes ni mayúsculas). Se recuerdan mientras no se
    recargue la página (`rkF`).
  - Dos columnas, **Enemigos derrotados** y **Tiempo aguantado** en una partida (`RK_COLS`), con las 50 mejores partidas
    (`RK_TOP`; en empate, la de más de lo otro y luego la más antigua; sin las de 0). Cada fila: el puesto (con trofeo de
    oro, plata y bronce los tres primeros), la cara del personaje (recortada de su retrato, como la del HUD: `drawFace`)
    en el color de su rareza, la cuenta y el personaje, debajo su nivel y lo otro («Nv. 170 · 30:10» o «Nv. 170 · 8660
    derrotados») y la cifra; al pasar el ratón, la fecha. Con partidas de varias cuentas, las tuyas van con borde
    amarillo. Al pie, **tu mejor puesto** («Tu mejor puesto: 2.º de 9 · 8660»; si no estás entre las 50, «Aún no estás
    en el top 50…»; sin partidas, «Aún no tienes partidas esta semana.»).
  - Debajo, las **estadísticas** de la cuenta, en una franja: partidas, mejor tiempo, partidas hasta el minuto 30,
    enemigos y jefes derrotados, grietas superadas, ramen, cajas abiertas (hasta el 01-12-2026, tickets encontrados),
    nivel máximo y tiempo de juego (las «Evoluciones» se quitaron con ellas el 02-12-2026).
  - **No hay servidor:** «Todos» son las cuentas de este dispositivo (`Save.deviceRuns` lee las partidas del guardado
    de cada una). Un ranking en línea necesitaría uno.
  - Las partidas se guardan en `d.runs` (la más reciente primero: cuándo, personaje, tiempo, enemigos derrotados, nivel
    y si llegó al minuto 30): todas hasta 500 y, pasado eso, se olvidan las más antiguas salvo las 50 mejores de siempre
    en cada columna (`pruneRuns` en `js/save.js`). Hasta el 29-11-2026 solo se guardaban las 30 últimas (`d.history`,
    para «Últimas partidas»): al abrir una cuenta de antes pasan a `d.runs`, así que sus partidas más antiguas no están.
  - Antes había: mejor tiempo por territorio, estadísticas y últimas partidas (en `_retirado/territorios/territorios.js`).
- Las misiones de rondas pasan a minutos («Sobrevive N minutos con…»).

### Naruto

- Naruto Uzumaki, Único, de la Colección de Naruto (hasta el 02-12-2026, con el remolino del clan Uzumaki: los clanes
  se quitaron ese día). Resistente (160 de vida) y el que
  más se regenera (1 por segundo, el chakra del Kyūbi).
- **Diseño nuevo desde el 04-12-2026** (original en `PERSONAJES/DISEÑOS ARREGLADOS/Uzumaki Naruto/`): reposo, correr,
  ataque (`Lower_the_body…`: se agacha y se lanza con el puño, golpe en el 4.º), golpe recibido (`Snap_the_upper_body…`)
  y derrota (`Collapse_the_knees…`: cae de rodillas y se encoge), sin ningún arreglo de direcciones: ver **Diseños
  arreglados (04-12-2026)**. Lo que sigue en esta sección (el ataque `ATACK`, sus fotogramas, la derrota que cae al suelo
  en el 8.º…) es del diseño del 16-11-2026, guardado en `_retirado/disenos-anteriores-2026-12-04/`.
- **Diseño en pixel art de PixelLab, animado en las 8 direcciones** (el primero así; el set de animaciones nuevo): la
  exportación tal cual en `assets/characters/src/naruto/` (`metadata.json` y su carpeta `Idle/`, con `rotations/` y
  `animations/`; original en `PERSONAJES/UZUMAKI NARUTO/`). Cada animación trae su propio dibujo en las 8 direcciones
  (`dirAnims` en la ficha): **reposo** (8 fotogramas), **correr** (8), **ataque** (`ATACK`, `punch` en la ficha: del
  2.º al 7.º de 9, se pone en guardia y adelanta el puño en el 5.º), **golpe recibido** (`golpe_recibido`: los 8
  últimos de 9, se echa hacia atrás y se recompone, medio segundo) y **derrota** (`derrota`, 9: se tambalea y cae al
  suelo en el 8.º, con temblor). En los menús y como enemigo, de tres cuartos mirando abajo-derecha (`side: 3`), y
  correr, de perfil (`side: 2`).
- **No trae levitar**: el ataque es su gesto al lanzar técnicas, hacia donde las lanza (el puñetazo al aire de
  `castGesture`: empieza justo antes del 5.º fotograma, cuando sale la técnica). Como enemigo es su golpe cuerpo a
  cuerpo (daña en el 5.º fotograma) y su gesto al lanzar su técnica a distancia (el Tirador).
- Fotogramas que no se usan, y desde el 02-12-2026 no se guardan en su hoja (`$PL_SKIP` en
  `tools/pack-characters.ps1`): el 8.º y el 9.º del ataque (mirando arriba-derecha, a la izquierda y arriba-izquierda se
  gira hacia delante) y el 1.º del ataque y del golpe recibido (el reposo). Mirando arriba-derecha, el golpe recibido
  trae dibujada una chispa de impacto en el 3.º y el 4.º fotograma (tal cual).
- Pixel art de 128×128 por fotograma, con el personaje de unos 92 px de alto (56 px del juego). En pantalla se dibuja
  nítido sin cambiar de tamaño (ver `crisp` en **Animaciones de un personaje**).
- Proporciones normales, no chibi como las ilustraciones de los demás personajes: a su lado se nota otro estilo.
- Sin caminar (corre siempre), sin celebración (al ganar se queda en reposo) y sin efectos propios. En la Colección, el
  ataque sale como «Ataque», como el de todos (hasta el 02-12-2026, con el nombre de su ataque básico `puno`, que se
  quitó con los demás).
- Todas a la escala de la exportación. Correr venía desplazado en el lienzo (hacia arriba hasta 12 px a la derecha,
  hacia abajo 12 px más alto) y la herramienta lo coloca sobre el reposo (ver **Exportación de PixelLab**).
- Empieza la partida con el **Rasen Shuriken**, un ataque con nombre del tipo Proyectil recto (`pool` y `start` de su
  ficha; ver **Perfiles de ataque**). No es solo suyo: como todos los ataques, se ofrece a todos los personajes al subir
  de nivel.
- Diseños anteriores, cada uno con sus hojas, tira, retrato y ficha: la primera exportación de PixelLab del mismo día
  (el mismo reposo, correr y rotaciones, con levitar en vez del ataque y otra derrota y otro golpe recibido) en
  `_retirado/naruto-pixellab-levitar/`, el de ChatGPT del mismo día (cinco animaciones de
  lado y las 8 vistas fijas de cada una, `views`) en `_retirado/naruto-vistas-chatgpt/`, y el anterior (reposo, correr,
  caminar, puñetazo, daño, derrota y celebración, y el Rasengan como efecto de su golpe fuerte) en
  `_retirado/naruto-antes-de-8-direcciones/`.
- Su id es `naruto`, igual que el de la sección de Naruto: no se mezclan (la Colección y la Invocación guardan por separado
  el anime y el personaje).

### Personajes de PixelLab (Colección de Naruto)

Sakura, Sasuke, Jiraiya, Tsunade, Pain, Itachi, Minato, Hashirama y Madara llegaron juntos (16-11-2026) como
exportaciones de PixelLab (originales en `PERSONAJES/COLECCION NARUTO/<NOMBRE>/`; en el juego,
`assets/characters/src/<id>/` tal cual). Como Naruto: pixel art animado en las 8 direcciones (`dirAnims`), con reposo,
correr, ataque, golpe recibido y derrota. Ninguno trae levitar: el ataque es su gesto al lanzar técnicas y, como
enemigos, su golpe y su gesto de lanzar el Tirador. Sin caminar, sin celebración y sin efectos propios.
- **Fichas**: las de antes (nombre, rareza, estadísticas y descripción; su clan y sus ataques básicos sin usar se
  quitaron el 02-12-2026), con su hoja nueva. Rarezas: Sakura, Común; Sasuke, Jiraiya y Tsunade,
  Legendarios; Pain, Itachi, Minato, Hashirama y Madara, Únicos. Sin técnica de inicio: empiezan con la Bijudama.
- **Técnicas favoritas** (`pool`): Minato, desde el 05-12-2026, el Hiraishin Asalto Relámpago (Ataque de teletransporte
  encadenado); Itachi, Amaterasu (ver abajo). Los demás, ninguna.
- **Escala**: la misma para todos (`PL_K` en `js/data/characters.js`: la de Naruto, 92 px de la hoja → 56 px del
  juego), así conservan su altura relativa: Jiraiya 64 px del juego, Madara 59, Minato 55, Pain y Sasuke 54, Sakura 53,
  Tsunade, Itachi y Hashirama 52.
- **Golpe recibido**: sin su primer fotograma (el reposo), medio segundo. **Derrota**: 9 fotogramas, con temblor al
  quedar tendido (8.º).
- **Ataque**: del 2.º fotograma en adelante (el 1.º es el reposo) y su fotograma de golpe (`hit`, cuando sale la
  técnica): Sakura y Sasuke, el 5.º; Pain, Hashirama y Tsunade, el 6.º; Jiraiya y Minato, el 6.º, sin el 9.º (en
  varias direcciones se gira o vuelve de golpe a estar de pie); Itachi, el 7.º; Madara, el 5.º, sin el 6.º ni el 7.º.
  Los fotogramas que no se usan (el 1.º y los que se saltan) no se guardan en su hoja desde el 02-12-2026 (`$PL_SKIP`).
- **Arreglos de las exportaciones** (se revisaron las 8 direcciones de cada animación, fotograma a fotograma; ver
  `$PL_DIRFIX` en `tools/pack-characters.ps1`). Ninguna traía direcciones cambiadas como Kurama; sí direcciones que se
  giran a mitad de la animación o que faltan, que se sustituyen por otra que está bien:
  - **Sakura**: su correr no trae oeste (el este, reflejado) y su ataque trae dos este (se usa el que va a juego con su
    oeste; el otro lleva un kunai que no sale en ninguna otra dirección).
  - **Pain**: su ataque hacia arriba-derecha y arriba-izquierda se gira de frente: usa el de la derecha y el de la
    izquierda.
  - **Hashirama**: su ataque hacia arriba deforma el pelo y hacia arriba-izquierda acaba de frente: los dos usan el de
    arriba-derecha (reflejado para arriba-izquierda).
  - **Itachi**: su ataque hacia arriba-derecha se gira de perfil (usa el de arriba-izquierda reflejado), y su derrota
    hacia la izquierda y abajo-izquierda se da la vuelta al caer (usa la de la derecha y abajo-derecha reflejadas).
  - **Madara**: su ataque hacia arriba dibuja una cara en la espalda (usa el de arriba-derecha).
  - **Sasuke**: su derrota hacia abajo-izquierda se da la vuelta al caer (usa la de abajo-derecha reflejada).
  - Detalles que se dejan como vienen: algunos efectos dibujados en una sola dirección (el destello del ataque de
    Tsunade hacia arriba, chispas en algún golpe recibido o en el ataque de Itachi), Jiraiya cae de espaldas hacia la
    izquierda (en las demás, de frente) y la derrota de Tsunade hacia arriba acaba de rodillas.
- Como enemigos: al empezar solo sale Sakura (la única Común); los Legendarios, desde el minuto 4, y los Únicos,
  desde el 8 (`FOE.from`).

### Nuevos de la Colección de Naruto

Shikamaru, Chōji, Ino, Kiba, Shino, Hinata, Sai, Yamato, Hiruzen y Orochimaru llegaron juntos el 28-11-2026 (la
Colección de Naruto pasa a 20 personajes), igual que los de arriba: exportaciones de PixelLab (originales en
`PERSONAJES/COLECCION NARUTO/NUEVOS PERSONAJES/<NOMBRE>/`; en el juego, `assets/characters/src/<id>/` tal cual, con
ids `shikamaru`, `choji`, `ino`, `kiba`, `shino`, `hinata`, `sai`, `yamato`, `hiruzen` y `orochimaru`), empaquetadas
con `tools/pack-characters.ps1 -Only ...`. Reposo (8 fotogramas), correr (8), ataque (9), golpe recibido (9) y derrota
(9) en las 8 direcciones; sin levitar (el ataque es su gesto al lanzar técnicas y su golpe como enemigos), sin caminar,
sin celebración y sin efectos propios.
- **Fichas**: los que ya estaban antes del 16-11-2026 (todos menos Shino y Yamato) conservan nombre, rareza,
  estadísticas y descripción de `_retirado/personajes-anteriores-a-pixellab/characters.js` (sus clanes y ataques
  básicos se quitaron el 02-12-2026). Shino y Yamato tienen ficha nueva (el `yamato` retirado era el de
  One Piece). Rarezas: Shikamaru, Chōji, Ino, Kiba, Shino, Hinata y Sai, Raros; Yamato, Épico; Hiruzen y Orochimaru,
  Legendarios.
- **Técnicas favoritas** (`pool`: le salen algo más a menudo al subir de nivel; se ven en su ficha de la Colección):
  técnicas de `js/attacks.js` que van con cada uno. Shikamaru, Jardín de Sombras y (desde el 04-12-2026) Costura de
  Sombras; Chōji, Onda Explosiva (el chakra de su clan); Ino, Flor de Cerezo (la floristería de su familia); Kiba, Black
  Hurricane (su Gatsūga); Hinata, Palma Radial (los Ocho Trigramas); Sai, Fantasmas Kamikaze (sus bestias de tinta);
  Yamato, Zarzas (su Mokuton); Hiruzen, Katon y (desde el 05-12-2026) Muro de Tierra (su Doryūheki); Shino, desde el
  04-12-2026, Enjambre de Insectos. Orochimaru, ninguna
  (ninguna de las de hoy son serpientes). Fuera de esta tanda, también desde el 04-12-2026: Itachi, Amaterasu, y
  Hanami (Jujutsu Kaisen), Brotes Malditos además de sus Zarzas. Sin técnica de inicio: empiezan con la Bijudama, como
  los demás.
- **Como enemigos**: Yamato, Hiruzen y Orochimaru (Épico o más) lanzan el Tirador; Hiruzen lleva fijas en su ficha
  sus bolas de fuego (`foeSkill: 'tirador'`, `foeShot: 'fuego'`). (Yamato y Orochimaru llevaron fijos la Onda y el
  Rayo, `foeSkill`, hasta que se quitaron el 02-12-2026.) Los Raros salen desde el principio, Yamato desde el minuto
  1:30 y Hiruzen y Orochimaru desde el 4 (`FOE.from`).
- **Orden en la Colección** (`SS.CHAR_ORDER`): los Raros tras Sakura, luego Yamato, y Hiruzen y Orochimaru junto a
  los otros Hokage y Sannin.
- **Escala**: `PL_K`, como todos: Chōji 58 px del juego (su dibujo es el más grande), Kiba 56, Sai y Orochimaru 55,
  Hiruzen, Ino, Shikamaru, Shino y Yamato 54, Hinata 52.
- **Ataque**: del 2.º fotograma al 8.º y golpe (`hit`) en el 4.º (Shikamaru, Chōji, Ino, Kiba, Shino, Hinata, Sai y
  Yamato) o en el 5.º (Hiruzen y Orochimaru). Shino, solo hasta el 7.º (hacia arriba se gira al otro lado en el 8.º y
  el 9.º); Yamato, sin el 9.º (de lado se retuerce de espaldas); Orochimaru, hasta el 9.º y a 15 fps (remata con un
  tajo en el 8.º). **Golpe recibido** y **derrota**, como los de arriba. Los fotogramas que no se usan no se guardan en
  su hoja (`$PL_SKIP`, desde el 02-12-2026).
- **Arreglos de las exportaciones** (las 8 direcciones de cada animación, revisadas fotograma a fotograma; ver
  `$PL_DIRFIX`):
  - **Chōji**: al correr abajo-derecha y abajo-izquierda pasa a mitad del paso de perfil a tres cuartos de frente (usa
    el de lado); su ataque hacia arriba se gira de perfil enseñando la cara (usa el de arriba-derecha).
  - **Hinata**: su ataque hacia abajo se gira de perfil y suelta un destello amarillo suelto (usa el de abajo-derecha);
    su derrota hacia arriba pierde el pelo al arrodillarse (usa la de arriba-derecha).
  - **Hiruzen**: su ataque hacia arriba pasa de golpe de espaldas a una estocada de perfil (usa el de arriba-derecha,
    que gira poco a poco); su derrota hacia arriba se queda sin cabeza al arrodillarse (la de arriba-derecha) y de lado
    pasa de golpe de agachado a tendido (las diagonales de abajo).
  - **Ino**: su derrota en las diagonales de arriba se da la vuelta y cae enseñando la cara (usa la de arriba).
  - **Kiba**: en reposo arriba-derecha y arriba-izquierda le flota una mancha de piel suelta junto al cuerpo (usa el
    reposo de espaldas); su ataque hacia arriba se gira de perfil (el de arriba-derecha) y hacia abajo el pelo se le
    deforma en dos bolas (el de abajo-derecha); su derrota en las diagonales de arriba se gira de golpe hacia la cámara
    (la de arriba) y de lado pasa de golpe de agachado a tendido (las diagonales de abajo).
  - **Orochimaru**: su derrota hacia arriba se queda sin cabeza al arrodillarse (usa la de arriba-derecha).
  - **Sai** y **Shikamaru**: su derrota de lado pasa de golpe de agachado a tendido (usan las diagonales de abajo).
  - **Shino**: su ataque hacia arriba se gira a la derecha y luego a la izquierda (usa el de arriba-derecha, que solo
    gira una vez).
  - **Yamato**: ningún arreglo.
  - Detalles que se dejan como vienen: casi todos, al atacar hacia arriba o en las diagonales de arriba, se giran de
    perfil para lanzar el golpe (como Naruto y los de arriba); algunos giran un poco el cuerpo a mitad de la carrera en
    las diagonales (Hinata, Hiruzen, Orochimaru y Yamato, sin que la cabeza cambie de vista); y **Shino** lleva la
    capucha puesta de espaldas y de frente y quitada de lado y en las diagonales de abajo, con el abrigo más tostado en
    estas: viene así de sus rotaciones de PixelLab, y arreglarlo pide volver a generarlo.

### Personajes de PixelLab (Colección de One Piece)

Zoro, Usopp, Sanji, Robin, Nami, Luffy, Jimbei, Franky, Brook y Chopper llegaron juntos (16-11-2026), igual que los de
la Colección de Naruto (originales en `PERSONAJES/COLECCION ONE PIECE/<NOMBRE>/`; en el juego,
`assets/characters/src/<id>/` tal cual): reposo, correr, ataque, golpe recibido y derrota en las 8 direcciones, sin
levitar (el ataque es su gesto al lanzar técnicas y su golpe como enemigos), sin caminar, sin celebración y sin efectos
propios. **Zoro no trae golpe recibido** (al recibir un golpe se queda en su animación); su ataque es `atacar` (se
agazapa con las tres espadas a la cintura). Su exportación traía otro, `ataque` (un empujón con la palma que en la mitad
de las direcciones parecía un golpe recibido, y abajo las espadas se le pegaban al brazo), que no se empaquetaba: se
borró de `assets/characters/src/zoro/` el 02-12-2026, con su entrada de `$PL_NAMES` y su bloque de `metadata.json`
(copia en `_retirado/limpieza-2026-12-02/`).
- **Fichas**: las de antes de retirarlos, con su hoja nueva (sus ataques básicos, también los de nombre propio como
  el Gomu Gomu no Pistol de Luffy, se quitaron el 02-12-2026; en la Colección, el ataque es «Ataque»). Rarezas:
  Usopp, Robin, Nami, Franky, Brook y Chopper, Épicos; Zoro, Sanji y Jimbei, Legendarios; Luffy, Único. Sin técnica de inicio: empiezan con la
  Bijudama. En su banner
  (con los 20 desde el 28-11-2026: ver **Nuevos de la Colección de One Piece**), un Épico sale en
  el 55,6 % de las invocaciones (7,9 % cada uno), un Legendario en el 39,7 % (4 %) y un Único en el 4,8 % (1,6 %).
  (Con solo estos diez: un Épico en el 77,9 %, un Legendario en el 19,5 % y Luffy en el 2,6 %.)
- **Escala**: `PL_K`, como todos, salvo Robin: su diseño sale mucho más alto (71 px del juego), así que va a
  `PL_K * 1.19` (60 px). Alturas (px del juego): Brook 67, Franky 65, Robin 60, Jimbei 58, Usopp, Nami y Zoro 54,
  Sanji 53, Luffy 48, Chopper 45.
- **Ataque** (del 2.º fotograma en adelante) y su fotograma de golpe (`hit`): Zoro, Sanji y Franky, el 5.º; Usopp,
  Robin y Chopper, el 6.º; Luffy, el 7.º (de lado, en el 9.º suelta el puño); Jimbei, el 6.º, y Nami y Brook, el 7.º,
  los tres sin el 9.º (en algunas direcciones se giran o saltan de golpe a otra pose). **Golpe recibido**: Usopp, hasta
  el 5.º (desde el 6.º, de lado se gira hacia la cámara); Franky, sin el 6.º ni el 7.º (de frente le sale un segundo
  tupé). **Derrota**: temblor al caer al suelo (el 7.º en Jimbei y Chopper, el 8.º en los demás). Los fotogramas que no
  se usan no se guardan en su hoja (`$PL_SKIP`, desde el 02-12-2026).
- **Arreglos de las exportaciones** (las 8 direcciones de cada animación revisadas fotograma a fotograma; ver
  `$PL_DIRFIX`). Ninguna traía direcciones cambiadas; sí direcciones que se giran o que se dibujan mal:
  - **Zoro**: su ataque hacia las diagonales de arriba se gira de perfil y lanza el brazo hacia atrás: el de lado.
  - **Usopp**: su ataque hacia las diagonales de arriba saca un tirachinas y un palo que no salen en ninguna otra
    dirección: el de lado. Su derrota hacia arriba se gira y cae enseñando la cara: la de arriba-derecha.
  - **Sanji**: su ataque hacia arriba-derecha se gira de perfil (arriba-izquierda, reflejado) y hacia la izquierda apenas
    se agacha (la derecha, reflejada). Su derrota hacia abajo-izquierda lleva una mancha blanca en la espalda y hacia
    arriba-izquierda cae hacia el otro lado (las de la derecha, reflejadas).
  - **Robin**: su derrota hacia arriba se gira y acaba boca arriba (la de arriba-derecha); al correr hacia
    arriba-izquierda se le va el cuerpo de perfil (arriba-derecha, reflejado).
  - **Nami**: su derrota hacia arriba cae de lado y hacia abajo pasa de golpe de agachada a tendida (las diagonales).
  - **Luffy** y **Franky**: su derrota hacia arriba se gira y cae enseñando la cara (Luffy) o se queda de pie y aparece
    tendido de golpe (Franky): la de arriba-derecha.
  - **Jimbei**: al correr hacia arriba-izquierda lleva motas sueltas alrededor (arriba-derecha, reflejado).
  - **Brook**: su ataque de lado le pone cara de persona en vez de calavera (el de las diagonales de abajo); al correr
    hacia arriba-izquierda se gira enseñando la cara (arriba-derecha, reflejado).
  - **Chopper**: su golpe recibido de lado se gira a medias hacia la cámara, con la cruz del sombrero deformada (el de
    las diagonales de abajo).
  - Detalles que se dejan como vienen: efectos dibujados en una sola dirección (anillos, chispas, tajos), el sombrero
    de Luffy al correr hacia arriba (más plano que en reposo), el pantalón de Zoro al correr en las diagonales de abajo
    (más claro), las diagonales de arriba del ataque de Jimbei (de perfil), y la derrota hacia arriba de Zoro, Jimbei,
    Brook y Chopper (acaban sentados o de rodillas).
- Como enemigos: los Épicos, desde el minuto 1,5; los Legendarios, desde el 4, y Luffy, desde el 8.

### Nuevos de la Colección de One Piece

Buggy, Crocodile, Kid, Law, Hancock, Mihawk, Sabo, Katakuri, Roger y Shanks llegaron juntos el 28-11-2026 (la Colección
de One Piece pasa a 20 personajes), igual que los nuevos de Naruto: exportaciones de PixelLab (originales en
`PERSONAJES/COLECCION ONE PIECE/NUEVOS PERSONAJES/<NOMBRE>/`; en el juego, `assets/characters/src/<id>/` tal cual, con
ids `buggy`, `crocodile`, `kid`, `law`, `hancock`, `mihawk`, `sabo`, `katakuri`, `roger` y `shanks`), empaquetadas con
`tools/pack-characters.ps1 -Only ...`. Reposo, correr, ataque, golpe recibido y derrota en las 8 direcciones, sin
levitar (el ataque es su gesto al lanzar técnicas y su golpe como enemigos), sin caminar, sin celebración y sin efectos
propios. El ataque de Kid y el de Katakuri se llaman como el principio de su prompt (`Lower_the_body_…`, que no
reconoce `$PL_KEYS`): van en `$PL_NAMES`.
- **Luffy y Robin no cambian**: esa carpeta trae también un Luffy (para sustituir al actual) y una Robin nuevos, pero su
  exportación solo tiene las 8 imágenes quietas de cada dirección (`rotations`), sin animaciones. Se quedan con su
  diseño actual hasta que se exporten sus animaciones (lo mismo que Jiraiya en la Colección de Naruto). (Desde el
  04-12-2026 tienen diseño nuevo, con sus animaciones: ver **Diseños arreglados (04-12-2026)**.)
- **Fichas**: los diez estaban antes del 16-11-2026 y conservan nombre, rareza, estadísticas y descripción de
  `_retirado/personajes-anteriores-a-pixellab/characters.js` (sus clanes, los de cada tripulación, y sus ataques
  básicos se quitaron el 02-12-2026). Rarezas: Buggy, Épico; Crocodile, Kid, Law, Hancock,
  Mihawk, Sabo y Katakuri, Legendarios; Roger y Shanks, Únicos. Buggy atrae los objetos desde más lejos
  (`magnet: 1.25`).
- **Técnicas favoritas** (`pool`): Buggy, Cartas de Póker (sus cuchillos de payaso); Crocodile, Black Hurricane (sus
  tornados de arena); Kid, Cañón de Relámpago (su Damned Punk); Law, Barrera Androide (su Room); Hancock, Rayo de Ira
  (su Mero Mero Mellow); Mihawk, Tajo Antimagia; Sabo, Aliento de Salamander (la Mera Mera); Katakuri, Bungee Gum (su
  mochi); Roger y Shanks, Destello Negro (su Haki del Rey); Brook, desde el 05-12-2026, Soul Parade, y Zoro, también
  desde el 05-12-2026, el Shishi Sonson (Ataque de teletransporte encadenado). Sin técnica de
  inicio: empiezan con la Bijudama.
- **Como enemigos**: todos son Épicos o más, así que todos lanzan el Tirador; Buggy, Mihawk y Sabo llevan fijo su
  proyectil (`foeSkill: 'tirador'`, `foeShot`: roca, viento y fuego). (Crocodile, Katakuri y Shanks llevaron fija la
  Onda; Law y Hancock, el Rayo, y Kid y Roger, el Meteorito, hasta que se quitaron el 02-12-2026.) Buggy sale desde el
  minuto 1:30, los Legendarios desde el 4 y Roger y Shanks desde el 8 (`FOE.from`).
- **Orden en la Colección** (`SS.CHAR_ORDER`): tras los Sombrero de Paja, por rareza.
- **Escala**: `PL_K`. Alturas (px del juego): Crocodile 59, Katakuri 58, Buggy 57, Sabo 56, Kid, Law y Mihawk 55,
  Roger 54, Hancock y Shanks 53.
- **Ataque**: del 2.º fotograma al 8.º; golpe (`hit`) en el 4.º (Crocodile, Hancock, Mihawk, Sabo y Shanks) o en el
  5.º (Buggy, Kid, Law, Katakuri y Roger). **Golpe recibido** y **derrota**, como los demás. Los fotogramas que no se
  usan no se guardan en su hoja (`$PL_SKIP`, desde el 02-12-2026).
- **Arreglos de las exportaciones** (las 8 direcciones de cada animación, revisadas fotograma a fotograma; ver
  `$PL_DIRFIX`):
  - **Hancock**: su derrota hacia arriba se da la vuelta y acaba sentada de frente (usa la de arriba-derecha).
  - **Crocodile**, **Kid**, **Roger** y **Sabo**: su derrota en las diagonales de arriba se gira de golpe hacia la
    cámara (Kid, además, sin el brazo de metal y con otra ropa; Roger, con otra cara, sin bigote): usan la de arriba.
  - **Mihawk**: al correr de lado se gira de frente en el 7.º y el 8.º fotograma y la espada desaparece (usa la carrera
    de las diagonales de abajo); su derrota en las diagonales de abajo pasa de golpe de pie a tendido y el sombrero
    cambia de color (usa la de lado).
  - **Katakuri**: su derrota no trae abajo-izquierda (abajo-derecha, reflejada).
  - **Shanks**: su ataque hacia arriba se queda sin ropa en los fotogramas 5 a 8, y su derrota hacia arriba lleva
    manchas azules en los hombros (los dos, los de arriba-derecha).
  - **Law**: su derrota hacia abajo pierde el gorro y le cambia la cara al caer (usa la de abajo-derecha).
  - **Buggy**: ningún arreglo.
  - Detalles que se dejan como vienen: casi todos, al atacar hacia arriba o en las diagonales de arriba, se giran de
    perfil (como los demás); el brazo de metal de Kid no se ve al correr hacia la izquierda; el garfio de Crocodile va
    en la mano de delante tanto a la derecha como a la izquierda; la nodachi de Law cambia de postura según la
    dirección; Kid saca un disco de metal en su ataque hacia arriba; algunas derrotas de lado o en las diagonales de
    abajo caen en dos fotogramas (Buggy, Kid).

### Personajes de PixelLab (Colección de Dragon Ball)

Yamcha, Chaoz, Krilin, Ten Shin Han, Roshi, Piccolo, Gohan, Trunks, Goku y Vegeta llegaron juntos (16-11-2026), igual
que los de One Piece (originales en `PERSONAJES/COLECCION DRAGON BALL/<NOMBRE>/`; en el juego,
`assets/characters/src/<id>/` tal cual): reposo, correr, ataque, golpe recibido y derrota en las 8 direcciones, sin
levitar, caminar, celebración ni efectos propios. Gotenks no ha vuelto. En estas exportaciones las direcciones de la
izquierda son las de la derecha reflejadas (salvo alguna suelta): un fallo de un lado está también en el otro. Ningún
ataque es un golpe: todos son una guardia o una carga de ki.
- **Fichas**: las de antes de retirarlos, con su hoja nueva (sus ataques básicos y su clan se quitaron el 02-12-2026;
  en la Colección, el ataque es «Ataque»). Rarezas: Yamcha y
  Chaoz, Comunes; Krilin y Ten Shin Han, Raros; Roshi, Épico; Piccolo, Gohan y Trunks, Legendarios; Goku y Vegeta,
  Únicos. En su banner, un Común sale en el 54,7 % de las invocaciones, un Raro en el 26,3 %, Roshi en el 6,6 %,
  un Legendario en el 9,8 % y un Único en el 2,6 %. Como enemigos, Yamcha, Chaoz, Krilin y Ten salen desde el
  principio (con Sakura); Roshi, desde el minuto 1,5; los Legendarios, desde el 4, y Goku y Vegeta, desde el 8.
- **Escala**: `PL_K`, salvo dos que PixelLab dibujó más grandes que el resto: **Chaoz** (71 px del juego, dibujado 1,35
  veces más grande, cabeza incluida) va a `PL_K * 1.5` (47 px, el más pequeño, con la cabeza como la de Krilin), y
  **Trunks** (72 px, con proporciones de adulto) a `PL_K * 1.2` (60 px). Alturas: Vegeta y Trunks 60 (Vegeta, por el
  pelo), Goku 58, Yamcha y Gohan 56, Piccolo 53, Krilin, Ten y Roshi 52, Chaoz 47.
- **Ataque** (del 2.º fotograma en adelante) y su fotograma de golpe (`hit`): Yamcha, el 6.º, sin el 7.º, el 8.º ni el
  9.º (de lado y en las diagonales se gira hacia la cámara); Chaoz, el 6.º, sin el 7.º ni el 9.º; Krilin y Ten, el 7.º,
  sin el 9.º; Gohan, el 6.º, sin el 8.º ni el 9.º (de lado salta hacia delante y se gira); Roshi, Piccolo, Trunks, Goku y
  Vegeta, el 6.º. **Derrota**: temblor al caer al suelo (el 7.º en Trunks y Vegeta, el 8.º en los demás); Ten, sin el
  9.º (en las diagonales de abajo le sale una mancha en la cabeza). Los fotogramas que no se usan no se guardan en su
  hoja (`$PL_SKIP`, desde el 02-12-2026).
- **Arreglos de las exportaciones** (`$PL_DIRFIX`):
  - **Chaoz**: al correr hacia abajo le sale un mechón de pelo que cambia de lado, y su derrota hacia abajo pasa de
    golpe de estar de pie a tendido: las de abajo-derecha.
  - **Krilin**: su derrota en las diagonales de arriba acaba flotando con la cabeza alzada: la de arriba.
  - **Roshi**: su derrota arriba-izquierda (dibujada aparte) cae de espaldas sobre el caparazón: arriba-derecha
    reflejada. Su carpeta de derrota se llama `derota` (la herramienta ya la reconoce).
  - **Piccolo** y **Goku**: su derrota hacia arriba acaba sentado o se gira de golpe, y hacia abajo pasa de golpe de
    agachado a tendido: las diagonales. **Gohan**: su derrota hacia arriba pasa de golpe de sentado a tendido de lado:
    la de arriba-derecha.
  - **Goku**: su ataque en las diagonales de arriba se lanza hacia la cámara y enseña la cara con otros ojos: el de
    arriba.
  - **Trunks**: su reposo arriba-izquierda y su correr abajo-izquierda están dibujados aparte, con la espada y el logo
    al otro lado que en el resto: los de la derecha reflejados. Su golpe recibido trae dos este: el `east-a8a47b69`, que
    va a juego con su oeste (el otro lanza el brazo como un puñetazo). Su derrota hacia arriba acaba sentado: la de
    arriba-derecha.
  - Detalles que se dejan como vienen: efectos dibujados en una sola dirección, la espada de Trunks y el lado de la
    banda de Ten, que cambian de hombro al girarse (por el reflejo), y la derrota hacia arriba de Roshi (acaba hecho una
    bola bajo el caparazón).

### Nuevos de la Colección de Dragon Ball

Mr. Satán, Videl, Dodoria, Raditz, Nappa, Zarbon, Recoome, Ginyu, Gotenks y Vegetto llegaron juntos el 03-12-2026 (la
Colección de Dragon Ball pasa a 20 personajes), igual que los nuevos de las otras colecciones: exportaciones de PixelLab
(originales en `PERSONAJES/COLECCION DRAGON BALL/NUEVOS PERSONAJES/<NOMBRE>/`; en el juego, `assets/characters/src/<id>/`
tal cual, con ids `satan`, `videl`, `dodoria`, `raditz`, `nappa`, `zarbon`, `recoome`, `ginyu`, `gotenks` y `vegetto`),
empaquetadas con `tools/pack-characters.ps1 -Only ...`. Reposo, correr, ataque, golpe recibido y derrota en las 8
direcciones, sin levitar (el ataque es su gesto al lanzar técnicas y su golpe como enemigos). Aquí la izquierda no
siempre es la derecha reflejada (Ginyu, Dodoria y Nappa traen su oeste dibujado aparte). El ataque de Videl se llama
como el principio de su prompt (`lowers_their_body_…`, que ya reconoce `$PL_KEYS`).
- **Trunks no cambia**: esa carpeta trae también un Trunks con diseño nuevo, pero su exportación solo tiene las 8
  imágenes quietas (`rotations`), sin animaciones. Se queda con su diseño actual hasta que se exporten (como Luffy,
  Robin y Jiraiya). (Desde el 04-12-2026 tiene ese diseño, ya con sus animaciones: ver **Diseños arreglados
  (04-12-2026)**.)
- **Fichas**: Gotenks estaba antes del 16-11-2026 y conserva nombre, rareza, estadísticas y descripción de
  `_retirado/personajes-anteriores-a-pixellab/characters.js`; los otros nueve no estaban y tienen ficha nueva, en el
  estilo y los márgenes de los demás. Rarezas: Mr. Satán, Videl y Dodoria, Comunes; Raditz, Nappa, Zarbon y Recoome,
  Raros; Ginyu y Gotenks, Épicos; Vegetto, Único. Así la colección queda en 5 Comunes, 6 Raros, 3 Épicos, 3
  Legendarios y 3 Únicos (las rarezas de los nuevos las eligió Claude: se cambian en su ficha).
- **Técnicas favoritas** (`pool`): Nappa, Onda Explosiva (la onda que arrasó la ciudad); Gotenks, Fantasmas Kamikaze;
  Vegetto, Kamehameha (su Final Kamehameha); Ten Shin Han, desde el 05-12-2026, Kiai. Los demás, ninguna.
- **Como enemigos**: Ginyu, Gotenks y Vegetto (Épico o más) lanzan el Tirador con un proyectil fijo en su ficha
  (`foeSkill: 'tirador'`, `foeShot`: sombra, relámpago y agua), así no cambia el de ningún otro personaje (`SS.foeShotOf`
  reparte por turnos los que no lo tienen: comprobado que ninguno de los 60 de antes cambia). Los Comunes y Raros salen
  desde el principio, Ginyu y Gotenks desde el minuto 1:30 y Vegetto desde el 8 (`FOE.from`).
- **Orden en la Colección** (`SS.CHAR_ORDER`): tras los diez de antes, por rareza.
- **Escala**: `PL_K` para todos (ninguno sale dibujado a otra escala; cabezas comparadas en el juego). Alturas (px del
  juego): Recoome 62, Nappa 59, Dodoria, Gotenks y Vegetto 57, Raditz y Zarbon 55, Mr. Satán y Videl 54, Ginyu 52.
  Gotenks, siendo un niño fusionado, sale tan alto como Goku: viene así del dibujo de PixelLab.
- **Ataque**: del 2.º fotograma al 8.º (en el 9.º vuelven de golpe al reposo o se quedan en otra pose); golpe (`hit`)
  en el 4.º (Dodoria), en el 6.º (Gotenks) o en el 5.º (los demás). **Derrota**: temblor al tocar el suelo (el 6.º; el
  7.º en Vegetto). Los fotogramas que no se usan no se guardan en su hoja (`$PL_SKIP`).
- **Arreglos de las exportaciones** (las 8 direcciones de cada animación, revisadas fotograma a fotograma; ver
  `$PL_DIRFIX`):
  - **Ginyu**: al correr en las diagonales de arriba la cabeza se le deforma en una melena morada (él es calvo): la
    carrera de lado. Su derrota hacia arriba se da la vuelta enseñando la cara y de lado se gira hacia la cámara: la de
    arriba-derecha y las diagonales de abajo.
  - **Dodoria**: su ataque hacia arriba se da la vuelta hacia la cámara (el de arriba-derecha); su derrota en las
    diagonales de arriba pasa de golpe de pie a tendido (la de arriba).
  - **Gotenks** y **Raditz**: su ataque hacia abajo se pone de perfil (el de abajo-derecha). La derrota de Gotenks en
    las diagonales de arriba se gira de cara (la de arriba); la de Raditz hacia arriba pierde la melena al arrodillarse
    y en las diagonales de arriba se gira de cara (la de lado).
  - **Mr. Satán**: su derrota hacia arriba pierde el afro y en las diagonales de arriba acaba sentado de cara: la de
    lado (cae de espaldas).
  - **Nappa**: su derrota en las diagonales de arriba se gira hacia la cámara (la de arriba).
  - **Vegetto**: su ataque hacia arriba se pone de perfil y ya no vuelve (el de arriba-derecha) y hacia abajo también se
    pone de perfil (el de abajo-derecha); su derrota en las diagonales de arriba se gira de cara (la de arriba).
  - **Videl**: su derrota hacia arriba acaba sentada de cara (la de arriba-derecha).
  - **Zarbon**: su ataque hacia arriba le pone la cara y las manos amarillas (el de arriba-derecha); su derrota de lado
    acaba sentado de cara (las diagonales de abajo).
  - **Recoome**: ningún arreglo.
  - Detalles que se dejan como vienen: casi todos, al atacar hacia arriba o en las diagonales de arriba, se giran de
    perfil para lanzar el golpe; efectos dibujados en una sola dirección (tajos, destellos, salpicaduras rojas al
    recibir un golpe); Dodoria, Nappa, Recoome y Gotenks giran un poco el cuerpo a mitad de la carrera de lado o en las
    diagonales (la cabeza no cambia de vista); Vegetto suelta unas chispas y un remolino blanco a los pies en su reposo
    de las diagonales de arriba; Videl lleva unas motas blancas entre los pies en su reposo de frente; la derrota de
    lado de Mr. Satán, Videl y Gotenks cae de espaldas en un fotograma.

### Personajes de PixelLab (Colección de Jujutsu Kaisen)

Panda, Nobara, Megumi, Nanami, Toji, Geto, Yuta, Yuji, Sukuna y Gojo llegaron juntos (17-11-2026), igual que los de
Dragon Ball (originales en `PERSONAJES/COLECCION JUJUTSU KAISEN/<NOMBRE>/`; en el juego, `assets/characters/src/<id>/`
tal cual): reposo, correr, ataque, golpe recibido y derrota en las 8 direcciones (la izquierda, la derecha reflejada),
sin levitar, caminar, celebración ni efectos propios. Su diseño no trae armas: Nobara sin martillo ni clavos, Nanami sin
su machete, Toji sin sus armas (solo el gusano a los hombros) y Yuta con la katana en su funda a la espalda.
- **Fichas nuevas** (no estaban entre los retirados): rareza, estadísticas y descripción, hechas para el juego (con
  clan y ataques básicos sin usar hasta el 02-12-2026, cuando se quitaron). Rarezas: Panda, Común; Nobara, Raro;
  Megumi y Nanami, Épicos; Toji, Geto y Yuta, Legendarios; Yuji, Sukuna y Gojo, Únicos (el protagonista, como Naruto, Luffy y Goku). En su banner, Panda sale
  en el 40,6 % de las invocaciones, Nobara en el 19,5 %, un Épico en el 19,5 %, un Legendario en el 14,6 % y un Único
  en el 5,8 % (1,9 % cada uno). Como enemigos, Panda y Nobara salen desde el principio.
- (Sus clanes, `jujutsu`, `maldicion` y `zenin`, con sus iconos en `js/sprites/icons.js`, se quitaron el 02-12-2026
  con todos los demás.)
- **Invocación** (hasta el 01-12-2026, cuando pasó a ser la Tienda): «¡Expansión de Dominio!», «Cada invocación trae
  un hechicero de Jujutsu Kaisen» (`BANNER_TXT` e `INTRO`). Hoy sus personajes salen de las cajas de Jujutsu Kaisen.
- **Escala**: `PL_K` para todos (ninguno sale dibujado a otra escala). Alturas: Megumi y Gojo 57, Panda 55 (y el más
  ancho), Yuji y Sukuna 54, Nanami y Geto 54, Toji y Yuta 53, Nobara 52.
- **Ataque** (del 2.º fotograma en adelante) y su golpe (`hit`): Yuji, el 4.º (se lanza con el puño y da otro directo
  en el 8.º); Sukuna, el 5.º; Panda, Nobara, Megumi, Nanami, Toji, Yuta y Gojo, el 6.º (Panda, Nobara y Megumi, sin el
  9.º: vuelven de golpe al reposo o saltan a otra pose); Geto, el 7.º. **Golpe recibido**: Sukuna, sin el 7.º (hacia
  arriba se le hunde la cabeza en los hombros). **Derrota**: temblor al tocar el suelo (8.º). Los fotogramas que no se
  usan no se guardan en su hoja (`$PL_SKIP`, desde el 02-12-2026).
- **Arreglos de las exportaciones** (`$PL_DIRFIX`):
  - **Derrotas hacia arriba** que se giran y enseñan la cara (Yuji, Megumi; Gojo, sin la venda; Sukuna, sin sus
    marcas) o en las que el pelo cambia (Nobara): la de arriba-derecha. **Hacia abajo**, las que pasan de golpe de
    estar de pie o de rodillas a tendido (Yuji, Gojo, Nanami, Yuta): la de abajo-derecha.
  - **Geto**: su derrota trae dos arriba: la `north-777d5246` (la otra acaba con una cara en la nuca). Su ataque en
    las diagonales de arriba gira 90° en dos fotogramas: el de arriba.
  - **Sukuna**: su ataque en las diagonales de arriba se gira y enseña una cara sin sus marcas (parece Yuji) y acaba
    de espaldas dando una patada: el de lado.
  - **Yuta**: en su ataque en las diagonales de arriba la funda de la katana se dobla como una goma: el de arriba.
  - **Nobara**: su golpe recibido hacia arriba le pone el pelo en púas: el de arriba-derecha.
  - Detalles que se dejan como vienen: efectos dibujados en una sola dirección, la bolsa que aparece y desaparece en la
    espalda de Nanami y la funda de Yuta al correr, el pelo de Megumi al correr hacia arriba, las gafas de Nanami que
    cambian de color en su derrota en diagonal, Toji y Geto que se giran un poco hacia la cámara de lado, y la derrota
    hacia arriba de Panda y Yuta (acaban sentados).

### Nuevos de la Colección de Jujutsu Kaisen

Toge Inumaki, Dagon, Hanami, Jogo, Maki Zenin, Aoi Todo, Choso, Kinji Hakari, Mahito y Yuki Tsukumo llegaron juntos el
03-12-2026 (la Colección de Jujutsu Kaisen pasa a 20 personajes), igual que los nuevos de Dragon Ball: exportaciones de
PixelLab (originales en `PERSONAJES/COLECCION JUJUTSU KAISEN/NUEVOS PERSONAJES/<NOMBRE>/`; en el juego,
`assets/characters/src/<id>/` tal cual, con ids `toge`, `dagon`, `hanami`, `jogo`, `maki`, `todo`, `choso`, `hakari`,
`mahito` y `yuki`). Reposo, correr, ataque, golpe recibido y derrota en las 8 direcciones. El ataque de Yuki y el golpe
recibido de Mahito se llaman como el principio de su prompt (`Lower_the_body_bend…` y `Snap_the_upper_body…`, que no
reconoce `$PL_KEYS`): van en `$PL_NAMES`.
- **Fichas nuevas** (no estaban entre los retirados), en el estilo y los márgenes de los demás. Rarezas (elegidas por
  Claude: se cambian en su ficha): Toge y Dagon, Comunes; Hanami, Jogo y Maki, Raros; Todo, Choso y Hakari, Épicos;
  Mahito y Yuki, Legendarios. La colección queda en 3 Comunes, 4 Raros, 5 Épicos, 5 Legendarios y 3 Únicos.
- **Técnicas favoritas** (`pool`): Toge, Discurso Maldito (su Habla Maldita); Dagon, Dragón del Mar; Hanami, Zarzas (sus
  raíces y flores); Jogo, Meteorito devastador; Choso, Rayo de Ira (su Sangre Perforante); Yuki, Júpiter (la masa de su
  Furia Estelar). Maki, Todo, Hakari y Mahito, ninguna.
- **Como enemigos**: Todo, Choso, Hakari, Mahito y Yuki (Épico o más) lanzan el Tirador con un proyectil fijo en su ficha
  (`foeShot`: viento, fuego, relámpago, sombra y roca), así no cambia el de ningún otro. Los Comunes y Raros salen desde
  el principio, los Épicos desde el minuto 1:30 y Mahito y Yuki desde el 4 (`FOE.from`).
- **Orden en la Colección**: tras los diez de antes, por rareza.
- **Escala**: `PL_K` para todos. Alturas (px del juego): Hakari 56, Toge, Dagon, Hanami, Jogo y Todo 55, Maki y Choso
  54, Yuki 53, Mahito 52. (PixelLab no sigue las alturas del manga: Hanami o Todo salen como los demás.)
- **Ataque**: del 2.º fotograma al 8.º; Maki, Hanami, Jogo, Hakari y Mahito, hasta el 9.º (vuelven poco a poco al
  reposo). Golpe (`hit`) en el 4.º (Maki, Todo, Choso, Hakari, Mahito y Yuki) o en el 5.º (Toge, Dagon, Hanami y Jogo).
  El de Toge no es un golpe: se inclina y se baja el cuello para hablar. **Derrota**: temblor al tocar el suelo (del
  5.º al 7.º según cada uno).
- **Arreglos de las exportaciones** (las 8 direcciones de cada animación, revisadas fotograma a fotograma; ver
  `$PL_DIRFIX`):
  - **Derrotas que se giran hacia la cámara**: en las diagonales de arriba (Todo, Choso, Maki, Yuki, Mahito y Hanami:
    la de arriba) y de lado (Todo, Choso, Mahito y Hanami: las diagonales de abajo). La de Todo en las diagonales de
    arriba, además, cae de golpe con las manos deformadas.
  - **Derrotas que pasan de golpe a tendido** de lado: Jogo (las diagonales de abajo) y Hakari (las diagonales de
    arriba, que se encogen poco a poco; las de abajo también caen de golpe, pero no hay otra mejor).
  - **Dagon**: su ataque hacia arriba le cambia la cabeza por la de un diablillo con cuernos (el de arriba-derecha); su
    derrota hacia arriba lo convierte en un diablo, en las diagonales de arriba se gira y le cambia la cara y de lado
    acaba de golpe tendido de cara: ninguna hacia arriba sirve, así que todas salen de las de abajo (de frente y las
    diagonales).
  - **Maki**: al correr de lado se cambia de ropa a media zancada (chaqueta y pantalones en vez de falda): las
    diagonales de abajo. **Toge**: al correr de lado el cuello alto le baja y le sube a cada paso: las diagonales de
    abajo; su golpe recibido trae dos south-east, y va el `e3266119` (el que va a juego con su south-west).
  - **Hanami**: su ataque hacia arriba se gira de cara y no vuelve (el de arriba-derecha); al correr en las diagonales
    de arriba el brazo blanco se le vuelve una manga oscura y le sale una bufanda (la carrera de espaldas).
  - **Mahito**: al correr hacia arriba se le queda el pelo corto y su ataque hacia arriba se retuerce de lado y no
    vuelve: los de arriba-derecha.
  - Detalles que se dejan como vienen: los ataques hacia arriba que se giran de perfil y vuelven; efectos dibujados en
    una sola dirección (tajos, anillos de sangre, salpicaduras rojas al recibir un golpe); la capa de Dagon, malva de
    espaldas y azul marino en las demás direcciones (viene así de sus rotaciones); Toge corre de frente con el cuello
    bajado; la cara de Mahito en los dos últimos fotogramas de su reposo de frente, algo emborronada; unas motas en el
    reposo de frente de Yuki.

### Personajes de PixelLab (Colección de Black Clover)

Los veinte primeros de Black Clover llegaron juntos el 03-12-2026 (hasta entonces la sección salía como «próximamente»):
Asta, Charmy, Finral, Fuegoleon, Gauche, Gordon, Grey, Henry, Julius, Luck, Magna, Mereoleona, Nacht, Nero, Noelle,
Vanessa, William, Yami, Yuno y Zora. Exportaciones de PixelLab (originales en `PERSONAJES/COLECCION BLACK CLOVER/<NOMBRE>/`,
sin subcarpeta de nuevos; en el juego, `assets/characters/src/<id>/` tal cual, con ids `asta`, `charmy`, `finral`,
`fuegoleon`, `gauche`, `gordon`, `grey`, `henry`, `julius`, `luck`, `magna`, `mereoleona`, `nacht`, `nero`, `noelle`,
`vanessa`, `william`, `yami`, `yuno` y `zora`). Reposo, correr, ataque, golpe recibido y derrota en las 8 direcciones. El
ataque de Charmy y el de Gordon se llaman como el principio de su prompt (`Lower_the_body_…`): van en `$PL_NAMES`.
- **Julius** solo trae 5 direcciones (arriba, arriba-derecha, derecha, abajo-derecha y abajo) en su ataque, golpe
  recibido, derrota y carrera: las del oeste salen de las del este reflejadas (la herramienta lo hace sola, con un
  aviso). Su diseño es simétrico (su reposo del oeste ya es el del este reflejado), así que no se nota.
- **Fichas nuevas**, en el estilo y los márgenes de las demás colecciones. Rarezas (elegidas por Claude: se cambian en
  su ficha): Charmy, Finral, Gordon y Grey, Comunes; Magna, Luck, Gauche, Vanessa y Henry, Raros; Noelle, Zora, Nero y
  Fuegoleon, Épicos; Yuno, Mereoleona, Nacht y William, Legendarios; Asta (el protagonista, como Naruto, Luffy, Goku y
  Yuji), Yami y Julius, Únicos. Nero es Secre Swallowtail en su forma humana.
- **Técnicas favoritas** (`pool`): Asta, Tajo Antimagia; Yami, Black Hole y (desde el 05-12-2026) Corte Dimensional;
  Yuno, Cuchillas de Viento; Noelle, Dragón del
  Mar; Fuegoleon, Aliento de Salamander; Mereoleona, Supernova y (desde la noche del
  05-12-2026, con la mecánica nueva del Ataque frontal) Calidus Brachium; Nacht, Jardín de Sombras; William, Zarzas (su Árbol del
  Mundo); Magna, Flecha de Fuego; Luck, Kanmuru; Gauche, Refracción de Espejos. Los demás, ninguna.
- **Como enemigos**: los Épicos o más lanzan el Tirador con un proyectil fijo en su ficha (`foeShot`), así no cambia el
  de ningún otro personaje (comprobado). Los Comunes y Raros salen desde el principio, los Épicos desde el minuto 1:30,
  los Legendarios desde el 4 y los Únicos desde el 8 (`FOE.from`).
- **Orden en la Colección**: por rareza.
- **Escala**: `PL_K` para todos. Alturas (px del juego): William 63 (por el penacho), Charmy y Magna 60 (Charmy, por el
  moño: su cabeza es como la de los demás), Vanessa 59, Grey y Henry 58, Asta, Mereoleona, Yami y Yuno 57, Luck, Nacht
  y Nero 56, Finral 55, Fuegoleon y Zora 54, Gauche, Gordon y Julius 53, Noelle 52.
- **Ataque**: del 2.º fotograma al 9.º (vuelven poco a poco al reposo); Vanessa, William, Yami y Yuno, hasta el 8.º (en
  el 9.º saltan a otra pose). Golpe (`hit`) del 4.º al 8.º según cada uno (en su ficha). Noelle, Finral y Julius no
  golpean: se plantan en una guardia amplia para lanzar su magia. **Derrota**: temblor al tocar el suelo (del 5.º al
  8.º).
- **Arreglos de las exportaciones** (las 8 direcciones de cada animación, revisadas fotograma a fotograma; ver
  `$PL_DIRFIX`):
  - **Derrotas que se giran hacia la cámara**: hacia arriba (Finral, Gordon —con otra cara y otra piel—, Henry y Nero:
    la de arriba-derecha), en las diagonales de arriba (Charmy, Fuegoleon —con otra cara—, Gauche y William —con una
    banda azul en vez de su máscara—: la de arriba) y de lado (Charmy, Henry, Mereoleona, Nacht y Nero: las diagonales
    de abajo).
  - **Derrotas que pasan de golpe a tendido**: Gauche, Magna y Luck hacia abajo (la de abajo-derecha), Henry y Noelle en
    las diagonales de abajo (la de abajo) y Yuno hacia arriba (la de arriba-derecha). Magna, además, lleva una franja
    verde en la ropa en las diagonales de arriba (la de arriba). Nacht hacia arriba se deforma la cabeza: la de
    arriba-derecha, la menos mala.
  - **Ataques que cambian el diseño**: hacia arriba, Fuegoleon (chaqueta azul celeste), Yuno (pantalón azul celeste y
    guantes amarillos), Henry (sin chaqueta) y Julius (la capa se vuelve unas alas): los de arriba-derecha; en las
    diagonales de arriba, William (sin máscara) y Nacht (camisa verde menta): el de arriba y el de lado.
  - **Ataques que se giran**: hacia abajo de perfil (Charmy, Mereoleona y Nacht: el de abajo-derecha); en las diagonales
    de arriba, Noelle se queda de perfil y salta, y Luck se da la vuelta hasta enseñar la cara (los de arriba).
  - **Otros**: el golpe recibido de frente de Charmy pierde el moño y le cambia la cara (el de abajo-derecha); al correr
    hacia arriba, a Henry la mano se le vuelve una bola parda y Nacht lleva las piernas pardas (las de arriba-derecha).
  - **Sin arreglos**: Asta, Grey, Vanessa, Yami y Zora.
  - Detalles que se dejan como vienen: los ataques hacia arriba que se giran de perfil y vuelven; efectos dibujados en
    una sola dirección (tajos, ráfagas, salpicaduras al recibir un golpe); la derrota de Asta y la de Grey, que pasan de
    rodillas a tendidos en un fotograma en todas las direcciones; Charmy corre de lado sin su bolso; la capa de Fuegoleon
    se hincha hacia arriba al recibir un golpe.

### Personajes de PixelLab (Colección de Hunter x Hunter)

Los veinte primeros de Hunter x Hunter llegaron el 03-12-2026, justo después de los de Black Clover y igual que ellos
(originales en `PERSONAJES/COLECCION HUNTER X HUNTER/<NOMBRE>/`; en el juego, `assets/characters/src/<id>/`, con ids
`alluka`, `biscuit`, `chrollo`, `feitan`, `ging`, `gon`, `hisoka`, `illumi`, `netero`, `killua`, `kite`, `kurapika`,
`leorio`, `meruem`, `pitou` (Neferpitou), `phinks`, `pouf` (Shaiapouf), `silva`, `youpi` (Menthuthuyoupi) y `zeno`).
Reposo, correr, ataque, golpe recibido y derrota en las 8 direcciones. El ataque de Pouf y el de Youpi se llaman como
el principio de su prompt (`Lower_the_body_bend…`): van en `$PL_NAMES`. El golpe recibido de **Gon** solo trae 5
direcciones: las del oeste salen de las del este reflejadas (su diseño es simétrico).
- **Fichas nuevas**. Rarezas (elegidas por Claude: se cambian en su ficha): Leorio, Phinks y Kite, Comunes; Feitan,
  Pouf, Biscuit y Alluka, Raros; Illumi, Ging, Youpi, Silva y Zeno, Épicos; Killua, Kurapika, Hisoka, Chrollo y Pitou,
  Legendarios; Gon (el protagonista), Meruem y Netero, Únicos.
- **Técnicas favoritas** (`pool`): Gon, Ráfaga de Ki (su Jajanken); Killua, Kanmuru y (desde el 05-12-2026)
  Thunderbolt; Kurapika, Cadena de Juicio;
  Hisoka, Bungee Gum; Netero, Palma Radial (su Bodhisattva de las Cien Manos); Zeno, Puño del Dragón (su Cabeza de
  Dragón); Illumi, Resonancia (sus agujas); Youpi, Rayo de Ira; Feitan, Supernova (el sol de su Dolor Abrasador). Los
  demás, ninguna.
- **Como enemigos**: los Épicos o más lanzan el Tirador con un proyectil fijo en su ficha (`foeShot`), así no cambia el
  de ningún otro (comprobado).
- **Orden en la Colección**: por rareza.
- **Escala**: `PL_K` para todos. Alturas (px del juego): Youpi 65, Gon 61 (por el pelo de punta: su cabeza es como la de
  los demás), Netero y Kite 60, Zeno 59, Hisoka 58, Alluka y Feitan 57, Phinks y Silva 56, Biscuit, Ging y Killua 55,
  Illumi, Leorio y Meruem 54, Chrollo, Kurapika, Pitou y Pouf 52.
- **Ataque**: del 2.º fotograma al 9.º (vuelven poco a poco al reposo); Gon, Ging, Killua y Leorio, hasta el 8.º (en el
  9.º saltan a otra pose). Golpe (`hit`) del 4.º al 7.º según cada uno. Kite no lleva su guadaña ni Chrollo su libro al
  atacar. **Golpe recibido**: Feitan, sin el 9.º (de lado le salen unos arañazos blancos). **Derrota**: temblor al tocar
  el suelo (del 5.º al 8.º); Youpi nunca llega a tumbarse (se hunde en cuclillas).
- **Arreglos de las exportaciones** (las 8 direcciones de cada animación, revisadas fotograma a fotograma; ver
  `$PL_DIRFIX`):
  - **Derrotas que se giran hacia la cámara** en las diagonales de arriba y de lado: Alluka, Biscuit, Feitan, Phinks,
    Pouf y Zeno (la de arriba y las diagonales de abajo); Meruem, solo en las de arriba; Silva, solo de lado; Netero, en
    las de arriba (la de arriba) y de lado (la de abajo-izquierda, que cae de espaldas). Hacia arriba: Chrollo (sin la
    cruz de la espalda), Killua, Leorio (sin las gafas), Pitou (sin cola y con otros ojos) y Silva (la melena se le
    vuelve una cresta): la de arriba-derecha.
  - **Sin ninguna derrota hacia arriba que sirva** (Hisoka, con otra cara, e Illumi): las tres de arriba salen de la de
    lado. **Kite**: de lado acaba sentado de cara y en las diagonales de abajo cae de golpe: esas cuatro, la de abajo.
    **Kurapika**: hacia abajo y en las diagonales de abajo pasa de golpe de rodillas a tendido: la de lado.
  - **Ataques**: hacia arriba, Kite (una chaqueta negra que no lleva), Pitou (de perfil sin volver) y Pouf (se gira de
    espaldas): los de arriba-derecha; en las diagonales de arriba, Hisoka se queda de perfil y acaba de cara: el de
    arriba.
  - **Otros**: al correr, Ging se cambia de ropa de lado (las diagonales de abajo), y Leorio e Illumi llevan otro
    peinado hacia abajo (la de abajo-derecha); el golpe recibido de frente de Kite le cambia la cara y el de lado de
    Kurapika retuerce el cuerpo (las diagonales de abajo).
  - **Sin arreglos**: Gon y Youpi.
  - Detalles que se dejan como vienen: los ataques hacia arriba que se giran de perfil y vuelven; efectos dibujados en
    una sola dirección (tajos, chispas, salpicaduras); un corazón rojo en el pantalón de Hisoka en su golpe recibido de
    lado y los símbolos de su espalda, que cambian al correr hacia arriba; la corbata roja de Pouf que asoma al correr de
    lado; la cola de Meruem y de Pitou, que no se ve al correr hacia abajo.

### Los 60 nuevos de la Colección (14-12-2026)

Diez más de cada anime, de la carpeta `Personajes/` que subió el usuario (exportaciones de PixelLab en zip, una carpeta por
anime). Sus exportaciones, descomprimidas tal cual, están en `assets/characters/src/<id>/` (la carpeta `Personajes/` se
quitó del repositorio: no se usaba y la web de GitHub Pages la habría publicado entera).
- **Naruto**: Rin (`rin`), Tenten (`tenten`), Konan (`konan`), Neji (`neji`), Rock Lee (`rocklee`), Guy (`guy`), Kakashi
  (`kakashi`), Obito (`obito`), Hagoromo (`hagoromo`) y Kaguya (`kaguya`). **One Piece**: Rosinante (`rosinante`, Corazón),
  Perona (`perona`), Diamante (`diamante`), Pica (`pica`), Trebol (`trebol`), Kizaru (`kizaru`), Doflamingo (`doflamingo`),
  Kuma (`kuma`), Aokiji (`aokiji`) y Akainu (`akainu`). **Dragon Ball**: Androide 16, 17 y 18 (`androide16`…), Shin
  (`shin`, el Supremo Kaiō), Bardock (`bardock`), Dabura (`dabura`), Majin Buu gordo (`majinbuu`), Super Buu (`superbuu`),
  Cell (`cell`) y Freezer (`freezer`). **Jujutsu Kaisen**: Miwa (`miwa`), Mechamaru (`mechamaru`), Mai (`mai`), Kamo
  (`kamo`), Mei Mei (`meimei`), Naobito (`naobito`), Gakuganji (`gakuganji`), Kashimo (`kashimo`), Higuruma (`higuruma`) y
  Uraume (`uraume`). **Black Clover**: Mimosa (`mimosa`), Langris (`langris`), Leopold (`leopold`), Rill (`rill`),
  Charlotte (`charlotte`), Jack (`jack`), Nozel (`nozel`), Dorothy (`dorothy`), Vetto (`vetto`) y Licht (`licht`, Patry).
  **Hunter x Hunter**: Shoot (`shoot`), Knuckle (`knuckle`), Shalnark (`shalnark`), Shizuku (`shizuku`), Knov (`knov`),
  Machi (`machi`), Morel (`morel`), Nobunaga (`nobunaga`), Razor (`razor`) y Uvogin (`uvogin`).
- **De las tablas del usuario**: sus dos tipos, el reparto de Ataque / Ataque Mágico (130/70 … 70/130), su voluntad
  innata, su desafío de ascenso (Prueba de Dominio: el nombre y lo que pide; las cantidades, las de los tres niveles de
  `SS.DOMINIO`, como los demás) y los pergaminos con los que pueden aprender técnicas de otro tipo (al final de cada lista
  de `js/data/pergaminos.js`; la tabla decía si cada una es Afín, Adaptada u Original, pero el juego no lo distingue).
- **De Claude** (se cambian en su ficha): rareza, vida, velocidad, Daño (Ataque y Ataque Mágico salen de él con el
  reparto), armadura, regeneración, crítico, técnica inicial (siempre una de su tipo), descripción y **habilidad pasiva**
  (`js/data/pasivas.js`), según cómo es cada uno en su anime y a la par de los de su rareza.
- **Como enemigos**: los Épicos o más lanzan el Tirador con un proyectil fijo en su ficha (`foeShot`), así no cambia el
  de ningún personaje de antes (comprobado: el de los 120 anteriores es el mismo que antes).
- **Orden en la Colección**: tras los de antes de su anime, por rareza.
- **Diseños**: reposo, correr, ataque (del 2.º fotograma al 9.º, golpe en el 5.º), golpe recibido (del 2.º al 9.º) y
  derrota (temblor en el 8.º), en las 8 direcciones, a `PL_K`. **Perona** no corre: flota (su animación de caminar). Se
  empaquetaron con `tools/pack-pixellab.py` (en Python, la misma salida que `tools/pack-characters.ps1`,
  `tools/pack-retratos.ps1` y `tools/pack-photos.ps1` juntos: hoja, retrato y foto del menú; `python3
  tools/pack-pixellab.py <id>...`). Sin arreglos de direcciones (`$PL_DIRFIX`): van como los exportó PixelLab.
- Textos traducidos a los 6 idiomas en `tools/i18n/*.part193.json`.

### Mismo tamaño y calidad para todos los personajes (03-12-2026)

Desde el 03-12-2026 todos los personajes se ven del mismo tamaño y con el mismo dibujo en todo el juego, aunque PixelLab
los dibujara a distinta altura (de los 47 px de Chaoz a los 65 de Youpi) y cada sitio los encuadrara a su manera. Las
alturas que dan las secciones de arriba son las de su dibujo (a `PL_K`), de antes de igualarlos.
- **En la partida, los menús y el fondo**: `SS.CHAR_SIZE` (56 px del juego, la altura de Naruto, en
  `js/data/characters.js`). Al cargar su hoja (`get` en `js/sprites/anim.js`), su `k` sale de lo que mide de pie (la
  mediana de la altura de sus fotogramas de reposo, como ya hacía el fondo del menú) para que mida eso, sea cual sea el
  `k` de su ficha (también Chaoz, Trunks y Robin, que tenían el suyo). Los jefes, no (van a `BOSS_SIZE`). En la partida
  se dibujan a ese tamaño exacto (`pxScale`, en `js/game.js`): el ajuste de hasta un 10 % para que cada píxel de la hoja
  ocupara un número entero de píxeles tocaba a unos sí y a otros no. Los recuadros animados de los menús (el
  protagonista de la pantalla principal, la ficha de la Colección…; `drawAnims` en `js/ui.js`) usan la misma escala
  para todos: su altura de pie llena `ART_SAME` (80 %) del recuadro, con los pies al 95 % (antes, un número entero de
  píxeles de la pantalla por píxel de su hoja, y unos salían más grandes que otros). Centrados en su reposo (la media
  del centro de cada fotograma del reposo): antes se centraban todas sus animaciones juntas y, si su ataque se lanza
  hacia un lado, quedaban desplazados hacia el otro (43 de ellos, hasta un 41 % de su ancho: Shikamaru, Vegetto, Choso,
  Maki…). Ahora, a menos de 4 px del centro en el recuadro de la pantalla principal (219 px).
- **Fotos de la Colección** (`drawPhoto`): ahora tienen foto los 120. Las que no traían GIF de PixelLab salen de sus 8
  imágenes quietas (`rotations/` de su exportación), que es justo lo que son esos GIF (mismo orden: de frente y girando
  hacia la derecha; 5 por segundo): `tools/pack-photos.ps1` las hace solo. Cada foto guarda también la caja de su primer
  fotograma (`front`), y su figura de frente llena `ART_SAME` de la tarjeta, con los pies al 95 %, centrada de lado en
  esa misma figura (al girar, los demás fotogramas giran sobre ese sitio). Antes, las que no tenían foto enseñaban su
  retrato, y unos llenaban el 59 % de la tarjeta y otros el 94 %; y centrarlas en la caja de sus 8 fotogramas desplazaba
  a 19 hasta un 18 % de su ancho (Pitou, Ino, Law, Kite…).
- **Retratos** (`assets/portraits`, los de las listas, la Tienda, la cara del HUD…): `tools/pack-retratos.ps1` los hace
  todos igual, desde su imagen quieta de frente: la figura mide 248 de los 288 px, con los pies a 284 (antes, el primer
  fotograma ampliado ×2 o ×3 según lo que cupiera: del 62 % al 93 %). `tools/pack-characters.ps1` lo llama al empaquetar.
- **Calidad**: el mismo dibujo en todas partes: ampliado sin suavizar al múltiplo entero siguiente y reducido con
  suavizado a su tamaño (píxeles cuadrados y nítidos, solo los bordes suavizados).
- **Volver a como antes**: la copia de los archivos de antes está en `_retirado/antes-de-igualar-tamano-y-calidad/`;
  `powershell -ExecutionPolicy Bypass -File "_retirado\antes-de-igualar-tamano-y-calidad\restaurar.ps1"` los pone otra
  vez, borra las fotos nuevas y `tools/pack-retratos.ps1`. (O, solo para la partida y los recuadros animados,
  `SS.CHAR_SIZE = 0`.) Ojo: copia los archivos enteros, así que también deshace lo que se cambió en ellos después; desde
  el 04-12-2026, entre otras cosas, las fichas (`sheet`) y las entradas de `tools/pack-characters.ps1` de los trece de
  **Diseños arreglados (04-12-2026)**, que no casarían con sus hojas nuevas.

### Diseños arreglados (04-12-2026)

Trece personajes cambian su diseño por una versión corregida de PixelLab (originales en
`PERSONAJES/DISEÑOS ARREGLADOS/<NOMBRE>/`; en el juego, `assets/characters/src/<id>/` tal cual): **Alluka**, **Chaoz**,
**Chopper**, **Illumi**, **Meruem**, **Luffy**, **Robin**, **Sai**, **Silva**, **Trunks**, **Naruto**, **William** y
**Youpi**. Conservan su ficha (nombre, rareza, estadísticas, descripción, técnicas, tipos); cambian su hoja de
animación, su foto de la Colección y su retrato. Lo que dicen de ellos las secciones de su colección, arriba (golpe,
derrota, alturas, arreglos), es de su diseño anterior.
- **Animaciones**: reposo, correr, ataque, golpe recibido y derrota en las 8 direcciones, como antes (ninguno trae
  levitar ni caminar). El ataque de Luffy, Robin y Naruto y el golpe recibido de Trunks se llaman como el principio de
  su prompt (`Lower_the_body…` y `Snap_the_upper_body_backward_and_flare…`): van en `$PL_NAMES`. **Meruem** no trae
  ninguna animación llamada golpe recibido, sino dos derrotas: la segunda (`derrota-eefc2a54`) es en realidad un golpe
  recibido (chispas en el 2.º fotograma, se echa hacia atrás y se recompone), y va como tal en `$PL_NAMES`. (El ataque
  de Youpi ya se llama `ataque`: su entrada de `$PL_NAMES` se quitó.)
- **Escala**: todos a la de los demás (`PL_K`). Chaoz, Trunks y Robin ya no salen dibujados más grandes que el resto
  (iban a `PL_K * 1.5`, `* 1.2` y `* 1.19`). En la partida y en los menús miden `SS.CHAR_SIZE`, como todos: comprobado
  en el juego junto a Sasuke y Goku (en la partida, el marco del menú, las fotos y la ficha de la Colección y los
  retratos).
- **Ataque**: del 2.º al 9.º fotograma (todos vuelven poco a poco al reposo: Chaoz, Sai, Naruto y William recuperan los
  últimos, que antes se saltaban). Golpe (`hit`): en el 4.º Meruem, Robin, Trunks, Naruto y William; en el 5.º Alluka,
  Chaoz, Chopper, Illumi, Luffy, Sai y Silva; en el 6.º Youpi. **Derrota**: temblor al tocar el suelo, en el 5.º
  (Chaoz, Luffy, Silva, Trunks y Naruto), el 6.º (Alluka, Illumi, Meruem y William) o el 7.º (Chopper, Robin, Sai y
  Youpi). Youpi, sin el 9.º (de lado pasa de golpe de agachado a tendido: `$PL_SKIP`); Naruto nunca llega a tumbarse
  (cae de rodillas y se encoge).
- **Arreglos de las exportaciones** (las 8 direcciones de cada animación, revisadas fotograma a fotograma; ver
  `$PL_DIRFIX`, donde se quitaron los de sus diseños anteriores):
  - **Derrotas de lado que se giran hacia la cámara** y acaban sentados o tendidos de cara: Alluka, Chopper, Illumi,
    Meruem, Sai y Trunks: las diagonales de abajo.
  - **Luffy** y **Robin**: su derrota hacia arriba y en las diagonales de arriba se da la vuelta hacia la cámara: la de
    lado, que cae de espaldas. La de Robin hacia abajo pasa de golpe de agachada a tendida: la de abajo-derecha.
  - **Chaoz**: al correr en las diagonales de arriba le sale una melena blanca por detrás (él es calvo): la carrera de
    lado. Su derrota en las diagonales de arriba se da la vuelta de golpe y cae boca arriba: la de arriba.
  - **Illumi**: su derrota hacia arriba se da la vuelta de golpe hacia la cámara: la de arriba-derecha.
  - **Silva**: su derrota hacia arriba se queda con el pelo corto y de punta: la de arriba-derecha.
  - **William**: su ataque hacia arriba le pone las mangas y las piernas verde menta: el de arriba-derecha. Su derrota en
    las diagonales de arriba le cambia la ropa (pantalones rojos o verde oliva) y se vuelve a levantar: la de arriba.
  - **Ataques hacia arriba que se giran de perfil y ya no vuelven**: Alluka, Sai y Trunks: el de arriba-derecha.
  - **Naruto** y **Youpi**: ningún arreglo de direcciones.
  - Detalles que se dejan como vienen: los ataques hacia arriba que se giran de perfil y vuelven; efectos dibujados en el
    golpe recibido y el ataque (chispas, tajos, estelas; Alluka, en su golpe recibido en las diagonales de arriba, un
    destello rojo grande en el 2.º fotograma); Naruto corre hacia abajo de tres cuartos, casi como hacia abajo-derecha;
    Chaoz y Luffy atacan de lado con el pecho algo girado hacia la cámara; la derrota de Illumi en las diagonales de
    arriba, que cae de espaldas rodando y acaba boca arriba; el sombrero de Chaoz, al que le asoman unas puntas al
    correr hacia abajo.
- **Fotos de la Colección**: de sus 8 imágenes quietas (`rotations/`), como las de los que no traen GIF. Los GIF de
  Chaoz, Chopper, Naruto y Trunks eran de su diseño anterior y se quitaron de `assets/fotos/src/` (ver abajo).
  **Retratos**: rehechos con el mismo encuadre que los demás (`tools/pack-retratos.ps1`, que llama
  `tools/pack-characters.ps1`).
- **Diseños anteriores**: en `_retirado/disenos-anteriores-2026-12-04/` (ver su `LEEME.txt`): sus exportaciones de
  PixelLab (`src/<id>/`), sus hojas, retratos y fotos (con los 4 GIF), y una copia de `js/data/characters.js`,
  `charsheets.js`, `photos.js`, `portraits.js` y `tools/pack-characters.ps1` de antes del cambio.

## Fluidez sin cortes (04-12-2026)

A petición: «que no haya ningún corte al realizar cualquier acción». Se midió cada acción de la web (abrir y cerrar
cada pantalla, pestañas y filtros de la Colección, la Tienda y sus cajas, comprar en el Entrenamiento, Novedades,
empezar una partida, subir de nivel, pausa, salir) con trazas de Edge a 1920 × 1080 (las mismas que el panel
Rendimiento de las herramientas de desarrollo: ver `tools/rendimiento/`) y en el navegador de verdad, a 240 Hz. Lo
que cortaba, de mayor a menor:

- **Esquinas en escalón** (`corner-shape: notch`): Chrome pinta esa forma muy despacio. Era lo que más pesaba en todas
  las pantallas: abrir la Colección, 150-250 ms; el desplegable de técnicas, 172; la Tienda, 91. Ahora, redondeo
  normal de 2 px (ver **Transparencias y esquinas en escalón**).
- **Empezar partida** (191 ms y otros dos fotogramas de 100 y 74):
  - el sonido: crear el `AudioContext` tarda de 20 a 70 ms (abre el dispositivo) y se hacía en el primer toque o al
    empezar la primera partida. Se crea al arrancar, con la pantalla de carga, y el primer toque solo lo reanuda; los
    efectos que sonaran antes se descartan (`sfx`), en vez de quedarse en cola;
  - el mundo: el primer fotograma generaba los sectores de alrededor y pintaba el suelo de todos los que se ven, de
    golpe. Ahora la semilla de la siguiente partida se elige antes y el menú lo va dejando hecho en ratos libres
    (`Game.prepareNext` en `js/game.js`, `prepNext` en `js/ui.js`; también tras cada partida y en los resultados): los
    sectores que se ven y los que necesitan los primeros enemigos, el suelo pintado y los dibujos y sombras de los
    objetos (`World.prototype.warmProps`). Lo que falte (otra ventana) se pinta al empezar, como antes. La cámara
    empieza ya sobre el personaje (antes llegaba desde 0, 0 en el primer fotograma, que tardaba tanto que no se veía);
  - la cara del HUD (`faceRect`) leía los píxeles de un lienzo de la tarjeta gráfica (7 ms): ahora, uno de CPU;
  - las hojas de los enemigos: si el archivo descargado ya se había soltado (a los 30 s), se descodificaba desde el
    `<img>`, en el hilo principal (unos 40 ms): ahora se vuelve a pedir y se descodifica aparte (`SS.Anim.prepare`).
- **Subir de nivel** (52 ms): medir el dibujo de las técnicas ofrecidas (`measureArt`, leyendo sus píxeles) lo hace ahora
  un Worker con `OffscreenCanvas`, y al empezar cada partida se miden todas (`SS.preloadAttackArt`).
- **El menú se recolocaba entero** (50-60 ms, unas 60 mediciones) cada vez que cambiaba una cifra: al comprar, abrir
  cajas, cobrar misiones… Ahora, si solo cambia lo que pone (ShuriKoins, llaves, contadores, récords), se redibujan
  los títulos y los récords y se recoloca el panel junto a la barra; entero, solo si algún recuadro cambia de tamaño
  (`fitHero` en `js/ui.js`).
- **Comprar en el Entrenamiento** rehacía la pantalla entera: ahora solo la tarjeta comprada.
- **La Colección** volvía a preparar todas las fotos a la vista al abrirse (el observador de tamaño avisa siempre al
  empezar): ahora solo si ha cambiado su colocación (`fitCol`).
- **La animación de las ventanas** preguntaba al navegador por sus animaciones (`getAnimations`), lo que le obligaba a
  calcular ya el estilo de toda la pantalla recién montada: ahora se guardan en la ventana (`el._win`).

Resultado (la tarea más larga del hilo principal, en caliente, trazas de Edge): abrir la Colección 155 → ~23 ms (la
primera vez tras arrancar, ~65), pestaña «Todos» 173 → 29, Tienda 91 → 24, contenido de una caja 58 → 15,
Entrenamiento 52 → 10, desplegable de técnicas 172 → 11, comprar una mejora 66 → 0, empezar partida 191 → 27 (la
segunda, 18), subir de nivel 52 → 8, elegir mejora 31 → 6; Misiones, Récords, Ajustes, pausa y salir, por debajo de 7.
Lo que queda (20-30 ms en las pantallas grandes) es montar sus 600-1.200 elementos, con la ventana ya creciendo.

**Medir otra vez** (con el servidor en marcha): `node tools/rendimiento/traza.mjs tools/rendimiento/acciones.mjs
--breve` abre Edge sin ventana, con un perfil aparte (una cuenta de prueba «Perfilado» solo ahí), y da por cada acción
lo que tarda su código, la tarea más larga del hilo principal (el corte) y lo que cuesta cada fotograma después. Sin
`--breve`, el desglose de cada tarea (código, estilo, colocación, pintado) y las funciones que más tardan; con las
trazas que guarda, `arbol.mjs` y `jsprof.mjs` (en la misma carpeta) enseñan una tarea por dentro. Las acciones están en
`acciones.mjs`. (El panel del navegador de la aplicación de Claude, si está oculto, no pinta fotogramas: ahí no se
pueden medir los cortes en tiempo real.)

## Cómo abrirlo

- **Opción 1:** abre `index.html` con doble clic (Chrome, Edge o Firefox).
- **Opción 2 (recomendada):** servidor local sin instalar nada:
  `powershell -ExecutionPolicy Bypass -File serve.ps1` y abre <http://localhost:8123>. Déjalo abierto mientras juegas:
  muchas imágenes se descargan sobre la marcha (ver abajo). Un error con una petición (el navegador que corta una
  descarga a medias) ya no lo para.
- **Prueba de la batalla final:** `powershell -ExecutionPolicy Bypass -File serve.ps1 -Port 8131 -PruebaJefeFinal` y abre
  <http://localhost:8131>: al empezar una partida, aparece directamente la cinemática del jefe final, Shenlong (ver
  **La partida**).

**Descargas sobre la marcha y qué pasa si fallan.** Para arrancar rápido, el juego no descarga todo al empezar: las
hojas de animación de los enemigos y de los jefes de las grietas, los diseños de las técnicas, los retratos, las fotos y
la animación de la Invocación se piden cuando hacen falta. Si una descarga falla (el servidor local se para un momento,
la red…), **se vuelve a pedir sola** pasados 4 s (`SS.IMG_RETRY`), con `?r=` para que no la sirva la caché, en vez de
quedarse rota hasta recargar la página como antes (un diseño que se quedaba en su forma provisional, un jefe que no
salía):
- Imágenes que se dibujan en un lienzo: `SS.img(src)` y `SS.imgOk(im)` (`js/dibujo.js`), que usan los diseños de las
  técnicas (`artImg` en `js/attacks.js`), los iconos ilustrados en los lienzos (`js/sprites/icons.js`), los retratos y
  las fotos (`js/ui.js`).
- Hojas de animación (`need` y `get` en `js/sprites/anim.js`): una que falló se vuelve a pedir la próxima vez que haga
  falta. Un enemigo cuya hoja falla sale del grupo de la partida y no se vuelve a elegir en 6 s; luego se repone (antes
  se quitaba para toda la partida, y un corte podía dejarla sin enemigos). Al jefe de una grieta, ver **Grietas**.
- La Invocación vuelve a pedir las imágenes de su animación que fallaron cada vez que se abre.
- Los diseños de todas las técnicas que salen en partida se piden al empezar cada partida (`SS.preloadAttackArt`), así
  ya están cuando se lanzan por primera vez.

Controles en partida: WASD/flechas para moverte · Esc: pausa · 1-4: elegir mejora (la E del definitivo se quitó con él
el 02-12-2026).
**Al subir de nivel se elige entre 4 mejoras** (20-11-2026; antes, 3: `LEVEL_CHOICES` en `js/game.js`, que las saca al
azar según su peso). **Desde el 30-11-2026 van en lista, una por fila** (`.lvcards.lvup`,
`lvOpt` en `js/ui.js`; antes, 4 cartas en columnas): a la izquierda, su icono en un recuadro; a la derecha, arriba, el
nombre (Galmuri11 negrita) con sus etiquetas (`.lvt`: «NUEVA» en amarillo o el nivel que sube, «Activa · <tipo>» en naranja o
«Pasiva · <mecánica>» en celeste) y, al final de esa línea, su nivel en rayitas o barra; debajo, lo que hace. (Las
evoluciones, que salían primero con su etiqueta «¡EVOLUCIÓN!» y su nota en naranja, se quitaron el 02-12-2026.) En
pantallas anchas pero bajas (un móvil tumbado), en dos columnas. Los números que decían qué tecla elige cada carta se
quitaron (las teclas 1-4 siguen eligiendo). Si la ventana no cabe a lo alto, empieza arriba y se desplaza entera
(`#modal > .mbox { margin: auto }`; antes se le cortaba la parte de arriba).
En móvil: arrastra en la mitad izquierda para moverte y usa el botón de la derecha (el dash del Super Saiyan, si lo
llevas).
**No hay dash para todos** (20-11-2026): el Kawarimi (Espacio/Shift o su botón: un salto corto con un instante de
invulnerabilidad) se quitó de la partida, con su botón, sus teclas y su animación (la animación de dash se quitó del
todo el 02-12-2026). El empujón de la onda de los jefes, que usaba lo mismo, sigue. **Desde el
21-11-2026 solo lo da la habilidad especial Super Saiyan** (ver Habilidades especiales): Espacio / Mayús o el botón
«Dash» (`#btn-dash`, que solo sale mientras se lleva).

## Qué incluye

- Interfaz completa: menú principal, cuentas, Colección, Tienda (hasta el 01-12-2026, Invocación), Entrenamiento, Misiones y logros, Récords y Ajustes.
  - **Estilo glass en toda la web** (08-12-2026, a partir de un vídeo de referencia del usuario: una barra de navegación
    de cristal con iconos y un círculo que se desliza entre ellos). Lo que está en vigor; lo de abajo (pixel art,
    transparencias…) describe cómo era antes:
    - **Cristal**: paneles, ventanas, píldoras y barras de un ahumado cálido translúcido que desenfoca lo de detrás
      (backdrop-filter), con un borde fino claro y una luz arriba. Solo desenfocan los de primer nivel (barra superior,
      protagonista, récords, dock, panel de las pantallas, ventanas, avisos); lo de dentro es un velo claro.
    - **Redondo**: esquinas grandes, píldoras en botones, filtros, pestañas y etiquetas; círculos en los botones de icono;
      puntos en vez de rombos de píxeles. **Acento azul acero, #215C8F** (desde la noche del 08-12-2026, a petición;
      hasta entonces, el verde azulado del círculo del vídeo, #2e6e62; esa noche se probaron antes el violeta #6A00FF,
      el lima #DCFF70, el naranja #FFA357, el rojo coral #FF5D57, el granate #85190F, el aguamarina #00FFC3, el cian
      #00BCD1, el azul #213A8F, el frambuesa #8F2151, el verde esmeralda #218F79, el ocre #8F7921 y el verde oliva
      #658F21, que no convencieron) en lo elegido, lo marcado y el botón principal: las variables
      `--acc*` de `css/glass.css` y
      cada tono suelto del acento en esa hoja (bordes, fondos suaves, brillos, barras de progreso, el círculo del dock,
      el joystick, el sello de detrás del protagonista), y las chispas del fondo Aurora (`js/fondo.js`; sus luces y
      cortinas no cambian). **Lo que va encima del acento** (el texto del botón principal y de «Abrir», el icono del
      círculo del dock, «En uso», los números de nivel, la marca de las casillas…) **va en blanco** (`--acc-on`;
      contraste de unos 7:1), y **las letras e iconos marcados sobre el fondo oscuro** (textos de énfasis, iconos de los
      récords, la opción marcada del dock…) van en un **azul claro del mismo tono, #8fc0ea** (`--acc-ink`): el azul tal
      cual casi no se distinguiría sobre el cristal oscuro. (Con los acentos claros
      que se probaron, lo de encima iba en oscuro y lo marcado, en el mismo acento.) El dorado,
      para cifras y monedas; el verde, para lo que está bien o en uso. Las rarezas, la vida y los tipos conservan sus
      colores.
      **Énfasis propios** (desde la noche del 08-12-2026, a petición: «cada color con su énfasis propio»; el resto
      sigue con el acento de arriba), con sus variables en `css/glass.css`:
      - **Jugar** (el círculo del dock en Jugar, el tinte de su icono al pasar el ratón y su nombre en táctil):
        **naranja #FFAE00**, con el icono oscuro encima (`--play-*`).
      - **Las demás opciones del dock** (Colección, Entrenamiento, Tienda, Misiones, Récords y Ajustes: igual):
        **verde azulado #27A199**, con el icono blanco (`--menu-*`). El círculo cambia de color al cambiar de icono, a
        medio camino entre una opción y otra, y se funde en 0,4 s (`orbSet` en `js/ui.js`; `.dk-orb.k-play` y
        `.k-menu`, con sus colores registrados con `@property` para poder animar el degradado).
      - **Comprar técnicas iniciales y pasivas** en el Entrenamiento (el precio de la tarjeta de cada técnica,
        «Comprar» de su ficha y el precio de cada mejora pasiva): **frambuesa #8F2151**, con letras blancas
        (`--buy-*`; unos minutos, azul #215C8F).
      - **Elegir personaje** en la Colección («Seleccionar» de su tarjeta y de su ficha): **amarillo #FFD000**, con
        letras oscuras (`--pick-*`).
    - **Letra**: Nunito (redondeada, de jsDelivr) en toda la interfaz, con `font-size-adjust` para que los tamaños de la
      rejilla de Galmuri (12, 24… px) se vean cómodos. Personajes, escenarios e iconos del juego siguen en pixel art.
    - **Iconos de línea** (trazos redondeados, `gi()` en `js/ui.js`) en la barra superior, el dock y los récords.
    - **Pantalla de inicio**: la barra superior en dos grupos (lo tuyo a la izquierda; Novedades, Donaciones y los botones
      de icono a la derecha); en el centro, encima del dock, una columna con el protagonista en un marco de
      cristal **cuadrado** (con su aura; desde la noche del 08-12-2026, a petición: antes era 4:5, más alto que ancho, y en
      móvil algo más ancho que alto; la proporción es `--hero-ar` en `css/glass.css`, y en móvil el lado es `--mfr`)
      y los récords en tres casillas (sin el logotipo encima desde la tarde del
      08-12-2026, a petición: el marco aprovecha su sitio; el título sigue en el `<h1>` para lectores de pantalla, y lo de
      antes está en `_retirado/logo-en-el-inicio/`. La pantalla de carga sí lo mantiene) (centrada desde la noche del 08-12-2026, a
      petición; al abrir una pantalla se desliza a la izquierda para dejar sitio a su panel, y vuelve al centro al
      cerrarla); y abajo en el centro, **el dock**: el menú en forma de iconos
      (Colección, Entrenamiento, Tienda, **Jugar** en el centro, Misiones, Récords y Ajustes). Un círculo del color de
      su opción (naranja en Jugar y verde azulado en las demás: ver **Énfasis propios**, arriba) flota
      sobre la barra, metido en una muesca curva, con el icono de su opción dentro, y **sigue al ratón** (desde la noche
      del 08-12-2026, a petición): al pasar por un icono, círculo y muesca se deslizan hasta él (el círculo encoge y se
      hunde por el camino y crece con un pequeño rebote al llegar), como en el vídeo; al salir del dock vuelven a la
      opción marcada. Es un muelle: si el ratón pasa por varios iconos seguidos, cambia de rumbo sin saltos. Sin pantalla
      abierta, la opción marcada es Jugar (tocarla empieza la partida); con una abierta, la suya. Con teclado, el círculo
      sigue al foco; en táctil, va a lo que se toca. Cada icono se tiñe al pasar por encima y muestra una burbuja con su nombre y lo de siempre
      («1 / 120 personajes…»); en táctil, el nombre va bajo cada icono. Aviso con número: las misiones por
      cobrar (la Tienda llevaba otro, amarillo, con las llaves que tienes: se quitó la noche del 08-12-2026, a petición;
      las llaves siguen en su burbuja y en la barra superior). El dock sigue a la vista con las pantallas abiertas (también en móvil, a pantalla completa) y se esconde en
      la partida y en Cuenta. Su forma (la muesca) es un trazado SVG que se calcula en cada fotograma (`Dock` en
      `js/ui.js`); su alto, círculo y distancias, en las variables `--dock-*` de `css/glass.css`.
    - **Fondo del inicio**: desde el 18-12-2026, solo los mapas de la partida recorridos por la cámara, **vacíos** (sin
      personajes paseando), en `#menu-bg` (`drawBg` en `js/ui.js`). El fondo «Aurora» (08-12-2026, `js/fondo.js`: luces de
      colores, cortinas de aurora, chispas y un sello que giraba detrás del protagonista), que era el de serie, y el
      ajuste **Ajustes → Gráficos → Fondo del inicio** (`settings.menuBg`) se quitaron a petición.
    - **Pantallas en ventanas emergentes** (escritorio, 18-12-2026): se abren en medio, encima del menú, que se queda
      detrás, quieto y oscurecido (`#scr-veil`; tocarlo cierra la ventana, como Esc o «Volver»). Hasta entonces eran un
      panel a la derecha de la columna del protagonista, que se apartaba a la izquierda.
    - **Mundos de cristal** (08-12-2026, `js/cristal.js`): los mapas de la partida (y del fondo «Mundo» del inicio)
      rediseñados con la misma estética: los siete escenarios de noche, con su luz de aurora, en vez del pixel art. El
      terreno (mesetas, charcos, sendas) y sus colisiones son los de siempre (`js/terrain.js` lo genera igual y llama a
      `SS.Cristal` para pintarlo); los elementos son otros, con su propio catálogo (ver **Elementos**).
      - Suelo (pintado al doble de resolución y ampliado con suavizado; ~1,5 ms por sector): dos tonos de su escenario
        según el tipo de zona, manchas de luz grandes, las **sendas** (la red de caminos sin mesetas) como bandas de luz
        tenue (puntos de luz en el Bosque, Namek y el Continente; carriles con su raya y pasos de cebra en los cruces en
        Shibuya; una incrustación en
        Marineford, el Palacio y el Coliseo) y el detalle de su temática: briznas y florecillas, musgo y esporas, losas,
        asfalto con grietas u ondas de arena. Las motas que brillan son pocas, pequeñas y nunca amarillas, para que no se
        confundan con el botín.
      - **Charcos y lagos** luminosos: agua turquesa con reflejos y destellos, magma con su núcleo encendido y placas de
        costra, plasma con pulsos de luz y rayos; con una orilla que brilla hacia dentro y un resplandor en la tierra.
        Desde la tarde del 08-12-2026, a petición: con **todas las esquinas redondeadas** (se sigue el contorno de la
        unión de sus rectángulos y se redondea cada esquina, de fuera o de dentro, con 16 px de radio o la mitad de sus
        lados si son más cortos) y **hundidos en el terreno**: el líquido queda 7 px más abajo que el suelo, así que su
        orilla de enfrente se ve como una pared de tierra en sombra (canto de luz arriba, vetas, más oscura abajo y
        alumbrada por el líquido), que, con la del lado izquierdo, da sombra al líquido. Los efectos de la partida siguen
        usando sus rectángulos.
      - **Mesetas**: bloques de cristal en relieve, con su sombra, su pared oscura con vetas, juntas casi invisibles,
        algún reflejo y destello, y un canto de luz del color del escenario donde empieza su pared. Con las **esquinas
        redondeadas** (08-12-2026, por la tarde): radio de 10 px en las de fuera y, en las de dentro, un relleno curvo
        igual (el dibujo; las colisiones siguen siendo sus bloques de 32 px).
      - **Arenas** (Coliseo Final, grietas): fuera, oscuridad; el borde, un marco de bloques de cristal con su línea dorada.
      - **Elementos** (08-12-2026, por la tarde; `js/cristal-elementos.js`): diseñados de nuevo para cada mapa, sin
        partir de los de antes (los primeros de cristal, que redibujaban los de pixel art, no gustaron y se retiraron:
        `_retirado/elementos-cristal-primeros/`). Cada escenario tiene su catálogo (qué hay, su tamaño, su caja de
        colisión, si se rompe, cuántos salen y dónde), que `js/terrain.js` reparte con su generador de siempre. Todos con
        la misma luz (la luna arriba a la izquierda, su sombra abajo a la derecha, la luz del escenario rebotando en el
        canto y un contorno oscuro suave), dibujados a 4 px por px del juego:
        - Bosque: árboles de copa redonda con farolillos colgando, rocas con musgo, setas que son farolillos, monolitos
          con una runa de luz, troncos caídos; flores, hojas y helechos.
        - Marineford: farolas de puerto, cristales y bloques de hielo, bolardos con su cabo, muros nevados, barriles;
          montones de nieve y grietas en el hielo.
        - Namek: árboles de esfera, pilares de roca, cristales turquesa, la casa-vaina, rocas; hierba alta y musgo de luz.
        - Shibuya: farolas LED, semáforos, carteles holográficos, máquinas expendedoras, barreras en fila, escombros,
          conos; charcos con el neón reflejado (y los pasos de cebra, en el suelo de los cruces).
        - Palacio de sombras: obeliscos, amatistas, braseros violetas, guardianes encapuchados, columnas rotas, un
          altar; círculos de runas y losas sueltas.
        - Continente: setas gigantes, plantas carnívoras, corales de luz, vainas, fósiles; flores gigantes, raíces y
          esporas.
        - Coliseo: en el borde de la arena, el pórtico con su portal, braseros, estatuas y estandartes; en el centro,
          el emblema (un círculo de luz); dentro, armas clavadas, escudos, columnas caídas, rocas, marcas y piedrecitas.
        Las rocas son cantos tallados (caras planas con esquinas redondeadas). Sin estrellas de varias puntas ni
        símbolos religiosos o de ningún anime. Sombras difuminadas.
      - Los personajes, los enemigos, los cofres y el botín siguen en pixel art. El Santuario Celestial (la batalla final,
        `js/cielo.js`) no cambia.
      - El de antes sigue entero: **Ajustes → Gráficos → Estilo de los mapas** (`settings.worldStyle`: 'cristal', de
        serie, o 'pixel'); al cambiarlo, lo ya pintado se repinta solo. Copia de los archivos de antes, en
        `_retirado/mapas-pixel-art-antes-de-cristal/`.
    - **Fluido**: transiciones que frenan suave y pequeños rebotes al pasar el ratón, pulsar y aparecer (botones,
      tarjetas, pestañas, avisos, el dock al volver al menú); los avisos grandes de la partida vuelven a entrar y salir
      desenfocándose.
    - Todo está en `css/glass.css`, que va encima de `css/style.css` (sin tocarla). La colocación del inicio
      (`fitHeroNow`), el dock y los iconos, en `js/ui.js`. Lo de antes (la hoja, `index.html` y `js/ui.js`), en
      `_retirado/pixel-art-antes-de-glass/`.
  - **Toda la web en pixel art** (18-11-2026): el diseño que estrenó la Colección (ver **Colección en pixel art y más
    fluida**), en todas partes: inicio (barra superior, menú, protagonista, récords, Novedades), las pantallas
    (Colección, Entrenamiento, Invocación, Misiones, Récords, Ajustes, Cuenta), las ventanas de la partida (subida de
    nivel, pausa, reliquias —ya quitadas—, resultados), el HUD y los avisos. Todo en el mismo sitio y del mismo tamaño (no cambia
    ninguna medida); cambia el acabado:
    - esquinas rectas; colores lisos con biseles de 2 o 3 px (luz arriba, sombra abajo) en vez de degradados y brillos;
      sombras escalonadas sin difuminar; ningún resplandor difuminado (los textos llevan sombra de 1-2 px);
    - paneles opacos, sin desenfocar lo de detrás (ni en el inicio, ni en las pantallas, ni en las ventanas de la
      partida, que ponen una trama de puntos sobre el juego); las pantallas, con una trama de puntos de 2 px de fondo
      (desde el 19-11-2026, translúcidos y con las esquinas en escalón: ver **Transparencias y esquinas en escalón**);
    - rombos píxel a píxel, barras a tramos, rayas de puntos, casillas y deslizadores de pixel art (tirador cuadrado),
      «Jugar» con su degradado a bandas, el definitivo cuadrado (hasta que se quitó el 02-12-2026; y el Kawarimi,
      hasta el 20-11-2026);
    - sin adornos que se mueven: nada sube al pasar el ratón (protagonista, récords, pestañas, filtros, cartas de
      subida de nivel) y nada late con un resplandor (el botón de Donaciones, la carta que evolucionaba). Siguen las
      animaciones que cuentan algo: la Invocación, los avisos de la partida (terreno, jefe de la grieta, ticket), el
      definitivo listo (con un aro amarillo; quitado el 02-12-2026), el reloj al final y el aviso de abajo, sin
      desenfoques.
    - **La excepción: la caja del protagonista.** Solo la caja del personaje de la pantalla de inicio lleva un fondo
      animado del color de su rareza (desde el 01-12-2026: aura, luz a sus pies con ondas y chispas; hasta entonces, un
      **pulso difuminado** por dentro del borde cada 2 s: ver **Fondo animado del protagonista** y **Marcos que laten**).
    - Todo está en «PIXEL ART EN TODA LA WEB», al final de `css/style.css`, encima de las reglas de antes (que siguen
      ahí, tapadas, salvo las que ya no hacían nada, como el desenfoque del cristal, el latido de las rarezas o las
      animaciones de las evoluciones, que se quitaron el 02-12-2026). La hoja de antes, con el cristal, en
      `_retirado/estilo-cristal/style.css`.
    - Lo de abajo (cristal, desenfoques, latidos) describe cómo era hasta entonces.
  - **Transparencias y esquinas en escalón** (19-11-2026): el mismo pixel art (colores lisos, biseles, contornos y
    sombras de píxel, letra VT323 y Pixelify Sans), con dos cambios en toda la interfaz (inicio, barra superior, menú,
    protagonista, récords, Novedades, las pantallas, las ventanas de la partida y el HUD). No cambia ninguna medida.
    - **Fondos semitransparentes**: paneles, ventanas, menús, barras, tarjetas, botones, pestañas, filtros, campos de
      texto y el desplegable de Novedades dejan ver lo que hay detrás (el fondo animado del inicio, el juego en la
      partida). Es el mismo color liso de antes con algo de transparencia (`color-mix(… , transparent)`), **sin
      desenfoque**: el desenfoque (`backdrop-filter`) se quitó el 18-11-2026 porque iba lento, y un fondo translúcido sin
      desenfoque casi no cuesta. Los biseles, los bordes, el contorno oscuro y la sombra escalonada siguen opacos (son
      los «píxeles» del dibujo), y las barras de vida, experiencia y jefe llenan con su color opaco (lo translúcido es
      su fondo vacío).
    - **Cuánto se ve lo de detrás**: la opacidad de cada tipo de fondo está en un solo sitio, las variables `--al-*`:
      el velo de puntos de las pantallas (`#screen`) al 62 %; paneles, ventanas, menús, tarjetas, pestañas, filtros,
      píldoras de la barra superior y HUD al 76 %; campos, barras vacías y recuadros hundidos dentro de un panel al
      70 %; botones de color y etiquetas al 86 %; lo que se abre encima de otras cosas (Novedades, avisos) al 88 %; y
      las cabeceras fijas (la de cada pantalla, la de cada rareza en la Colección) y la placa con el nombre del
      protagonista, que se monta sobre el borde de su marco, al 92 %, para que lo que pasa por debajo no les cruce el
      texto. Las ventanas de la partida siguen sobre su trama de puntos translúcida (`#modal`).
    - **Sin transparencia: la caja del personaje de la pantalla de inicio** (21-11-2026; `#hero-card .frame`): su fondo
      y su franja de suelo vuelven a ser opacos, y también la placa con su nombre y su rareza (`#hero-card .plate`, que
      era casi opaca, al 92 %). Solo ellas: los marcos y tarjetas de la Colección siguen translúcidos, y el pulso de la
      caja, del color de su rareza (`::after`, `pxPulse`), no cambia.
    - **Esquinas en escalón** («un 10 % más redondeadas»): hasta ahora eran rectas (`border-radius: 0`, y un 10 % más de
      0 sigue siendo 0), así que cada recuadro **pierde el píxel de su esquina**: un escalón de un píxel del dibujo
      (2 px, `--px-r`) con `corner-shape: notch`, que el borde, el contorno oscuro y la sombra siguen en escalera, sin
      curvas suavizadas. En los controles diminutos (casillas, el punto verde de la cuenta, el tirador de los
      deslizadores, «EN USO» de las tarjetas y las barras finas) el escalón es de 1 px (`--px-r-s`): con 2 parecían
      redondos. En navegadores sin `corner-shape` (Firefox y Safari, de momento) se ve un redondeo de 2 px. Los
      círculos (marcadores del mapa, joystick) no cambian.
      **Desde el 04-12-2026, sin escalón: redondeo normal de 2 px** (`border-radius` igual, sin `corner-shape`), a
      petición, porque Chrome pinta `corner-shape: notch` muy despacio: cada pantalla con muchos recuadros tardaba de 2
      a 5 veces más en salir (abrir la Colección, 150-250 ms de corte; con el redondeo normal, ~25). Ver **Fluidez sin
      cortes**.
    - En la Colección, el botón verde «En uso» (en la tarjeta y en la ficha) lleva solo el texto, sin el tick (✓).
    - Todo está en «TRANSPARENCIAS Y ESQUINAS EN ESCALÓN», al final de `css/style.css`, debajo de «PIXEL ART EN TODA LA
      WEB» (que sigue ahí, tapado en lo que cambia). La hoja de antes, opaca y de esquinas rectas, en
      `_retirado/pixel-art-opaco/style.css`.
    - Comprobado en el navegador a 1366×768 y en móvil (375×812): inicio, Novedades, Colección, Entrenamiento,
      Invocación, Misiones, Ajustes, la pausa y la subida de nivel, y el HUD; sin errores en la consola.
  - Toda la interfaz (inicio, pantallas, ventanas de partida, HUD y avisos) usa la **paleta del logo**
    (`assets/ui/logo.png`), definida en `:root` de `css/style.css`: contorno morado oscuro `--ink` (#1c0634), cristal
    violeta (`--glass`, `--pglass`, `--well`), lavanda como «SURVIVOR» (`--cream` para el texto, `--tan` para el texto
    suave, `--lilac`), amarillo y naranja como «ANIME» (`--gold`, `--yellow`, `--orange`) y el magenta neón de sus estelas
    (`--magenta`) para los acentos. Paneles de «cristal líquido» suave (translúcidos, con un brillo lavanda arriba) con
    bordes duros y sombra escalonada de pixel art. En el inicio, `.glass` desenfocaba el terreno animado del fondo; en las
    pantallas, el desenfoque lo hacía una sola vez `#screen` (en escritorio, el panel de la derecha; los `.panel`
    solo eran translúcidos, para no cargar el móvil) y en partida, `#modal` sobre el juego (el pixel art lo tapó el 18-11-2026 y esas reglas se quitaron el 02-12-2026).
    Se mantienen los colores con significado: rarezas, rangos de misión, territorios,
    barras de vida, experiencia y jefe, botones verde y rojo, y el dorado de las mejoras que evolucionaban.
    - Botones: el principal (`.btn`) va de amarillo a naranja como «ANIME», con borde y texto morado oscuro; el
      secundario (`.btn.blue`), en lavanda como «SURVIVOR»; `.btn.purple` y las etiquetas (`.tag`), en magenta neón.
      Donaciones sigue siendo de oro, con el borde morado. Al pasar el ratón por el menú, la opción se
      ilumina en magenta.
    - El velo que oscurece el fondo animado del inicio (`drawBg` de `js/ui.js`) también es morado oscuro.
    - Antes era la paleta cálida de los iconos ilustrados (contorno granate, cuero, naranja, crema y oro): la hoja de
      estilos de entonces está en `_retirado/paleta-calida/css/style.css`.
  - Barra superior, **arriba a la izquierda del todo, a 20 px del borde izquierdo y 20 px del de arriba** (el relleno
    de `#menu`, 20 px a los lados y 10 arriba, más 10 px de margen; en móvil, a 10 y 8 px, donde pasa a dos
    filas que también empiezan a la izquierda): ShuriKoins, llaves (desde el 01-12-2026, `#tb-keys`: cada tipo que tienes con cuántas; abre la Tienda; antes, los tickets), cuenta (con el icono `i_user` de `js/sprites/icons.js`:
    silueta blanca con contorno oscuro, copiada píxel a píxel, 16 × 16, del dibujo que nos pasaron; antes era una hoja
    verde), **Novedades** (desplegable con todas las novedades; un punto rojo avisa de
    que hay una nueva sin ver en este dispositivo), **Donaciones** (botón de oro: abre `DONATE_URL` de `js/ui.js`; mientras
    esté vacío, da las gracias y avisa de que llegarán pronto), sonido, **fondo animado**, pantalla completa y salir.
    Todos los botones miden lo mismo de alto (37 px; 31 en móvil; hasta el 03-12-2026, 36 y 30: con alto impar, su
    texto va en el centro exacto, ver **Texto centrado en los botones**): los que solo llevan texto (Novedades, Salir)
    se quedaban más bajos que los que llevan icono. Pantalla completa, desde el 03-12-2026, con un icono pixel art de
    cuatro esquinas (SVG 7 × 7), del tamaño de los de sonido, fondo y guardar.
    - **Guardar partida** (`#tb-save`, justo a la derecha del nombre del jugador): botón de icono con un disquete pixel
      art (SVG 8 × 8), del mismo tamaño que los de sonido y fondo animado (40 × 37 px; 38 × 31 en móvil). **De momento
      está inactivo**: al tocarlo solo avisa de que el guardado de partida llegará muy pronto (el progreso ya se guarda
      solo en este dispositivo). Su acción está en `boot` de `js/ui.js`.
    - **Fondo animado** (`#tb-bg`, justo después del de sonido y de su mismo tamaño: los dos miden 40 × 37 px, 38 × 31
      en móvil, aunque cambie su icono): pausa o reanuda el fondo animado del menú. Muestra lo que hará al tocarlo: dos
      barras (pausar) o un triángulo (reanudar), iconos pixel art en SVG como la flecha de Novedades; en pausa lleva el
      borde dorado (`.on`) y `aria-pressed`. Se guarda en la cuenta (`settings.bgPaused`), así que sigue en pausa al
      volver a abrir el juego. En pausa, el fondo se queda quieto en el último fotograma: no avanza el tiempo (ni la
      cámara, ni los personajes, ni el cambio de terreno de cada 5 minutos) y solo se vuelve a pintar quieto al cambiar
      el tamaño de la ventana y cada medio segundo (por si aún cargaban sus texturas), así que casi no gasta. El
      protagonista del menú sigue animado. Está en `uiLoop` de `js/ui.js`.
  - Debajo de cada opción del menú, una línea: Jugar «Entra en combate», Colección los personajes conseguidos,
    Entrenamiento «Habilidades y mejoras de tu personaje» (hasta el 05-12-2026, «Mejoras y técnica inicial de tu
    personaje»), Tienda «¡N llaves disponibles!» (todas las de la cuenta;
    «¡1 llave disponible!» si hay una; sin ninguna, «Cajas de personajes y llaves»; hasta el 01-12-2026, la Invocación,
    con los tickets), Misiones, Récords y Ajustes. En móvil no se muestran.
  - Fondo animado: uno de los **terrenos de la partida** (los 6, el Santuario Celestial, desde el 05-12-2026, centrado en
    su rosa de los vientos, y el Coliseo Final; `bgTerrains` en `js/ui.js`) recorrido por la cámara, elegido al
    azar al abrir el juego. **Cada 5 minutos cambia a otro distinto**, también al azar, con un fundido de 2 s (el anterior,
    suelo y objetos, se desvanece encima del nuevo); cada vez se genera con otra semilla. En los 30 s antes del cambio se
    preparan los dibujos y texturas del siguiente, como en la partida. Se dibuja a la resolución de la pantalla, con
    sus nubes y los brillos de sus charcos (el tinte y la oscuridad de cada terreno se quitaron con el clima el 02-12-2026). **Movimiento fluido
    a 60 fps** (a la misma velocidad de siempre):
    la cámara recorre el terreno muy despacio y antes se redondeaba a píxeles del juego (4-5 px de pantalla), así que
    daba saltos unas pocas veces por segundo. Ahora el terreno, sus objetos, las sombras, las nubes y los personajes se
    dibujan redondeados a píxeles del lienzo (`World.px()` con `subRs`, solo en los mundos del menú: la partida no
    cambia) y lo que falta, menos de un píxel, lo desplaza la tarjeta gráfica (`transform` del lienzo, con
    `will-change`; el lienzo mide 1 px del juego más por cada lado para cubrir ese desplazamiento): la cámara se mueve
    un poco en cada fotograma. Su recorrido depende solo del tiempo (`bg.t`), así que no va más rápido. Cuesta ~1,5 ms
    por fotograma. Está en `js/ui.js` (`BG_SWAP`, `BG_FADE`, `bgPick`, `bgSwap`; desde la
    consola, `SS.UI._bg.swapLeft = 1` fuerza el cambio). Antes era la aldea de Konoha en pixel art (el bioma `konoha` de
    `js/world.js`, que siguió para `dev/world.html` hasta que se quitó el 02-12-2026). **Con cada cambio de terreno cambia
    también todo el reparto:** los 5 personajes que había se desvanecen (1 s) mientras llegan 5 distintos, que no
    repiten ninguno de los que se van (`bg.recent`, hasta el siguiente cambio). El reparto nuevo se prepara en los 30 s
    anteriores al cambio, junto con el terreno, para que llegue entero y sin tirones. Los personajes que se van sueltan
    sus dibujos reducidos (`bgRelease`; menos el protagonista elegido, que usa el marco del menú): solo ocupan memoria
    los que están en pantalla y los de reserva. Desde la consola, `SS.UI._bgStep(dt)` avanza el fondo `dt` segundos.
    Encima pasean hasta 5 personajes de la Colección al azar (reducidos un 15 % dos veces respecto a la partida, 0,85 × 0,85 =
    `BG_SCALE`, con su sombra; todos del mismo tamaño: cada uno se ajusta para medir de pie `BG_H` px del
    juego, la mediana de sus fotogramas de reposo, en `bgK`) que caminan, corren, golpean o descansan y van cambiando de
    animación (`bgAnims`: hasta el 02-12-2026 también celebraban; con su sombra y orden de profundidad entre los
    objetos del terreno; chocan con ellos, al cambiar de terreno se apartan si caen dentro de uno, y no salen de la vista). Además, entre cambio y cambio, cada 16-30 s uno
    se desvanece y llega otro. Para que no haya tirones, cada personaje se prepara antes de
    salir, de uno en uno: se descarga su hoja (ver **Hojas bajo demanda**), se decodifica fuera del hilo principal
    (`createImageBitmap` desde el mismo archivo descargado, sin volver a pedirlo) y sus
    fotogramas reducidos se crean poco a poco (4 ms por fotograma) recortándolos en un lienzo de CPU. Está en `js/ui.js`
    (fondo animado del menú; `BG_MAX`, `BG_SPD`).
  - **Hojas bajo demanda** (`js/sprites/anim.js`): la hoja de animación de cada personaje (`assets/characters/<id>.png`,
    ~3000×3800 px y ~9 MB) se descarga la primera vez que se pide y se queda guardada. Antes se descargaban **todas al
    arrancar**: con 71 personajes, 679 MB antes de ver el menú (y las del fondo, dos veces). Ahora el menú sale en ~1 s y
    solo se descargan, poco a poco y sin bloquear nada, la del protagonista y las de los que salen en el fondo (5 y 2 de
    reserva: unos 75 MB); las demás, cuando hacen falta:
    - `SS.Anim.need(id)`: promesa que se cumple cuando ha cargado (con sus animaciones, o null si no tiene hoja o falló).
      `SS.Anim.get(id)` devuelve null mientras no ha cargado y, de paso, empieza a descargarla. `SS.Anim.has(id)` dice si
      tiene hoja (aunque aún no esté descargada) y `SS.Anim.ready(id)`, si ya lo está.
    - Se descarga con `fetch` y la imagen se crea desde ese archivo; el archivo se guarda 30 s (`SS.Anim.blob`) para que el
      fondo del menú lo decodifique sin pedirlo otra vez. Abriendo `index.html` con doble clic (sin `fetch`), la imagen se
      carga directamente, como antes.
    - **Protagonista del menú y ficha de la Colección:** mientras carga su hoja se ve su retrato, y en cuanto llega,
      animado. El ciclo de animaciones de la ficha sale de su ficha de personaje, así que está completo desde el principio.
      Las tarjetas de la Colección usan los retratos: abrirla no descarga ninguna hoja.
    - **Banner de la Invocación:** sus 5 personajes salen con su retrato y se vuelve a dibujar cuando llega cada hoja.
    - **Animación de invocación:** al tocar «Invocar» se piden las hojas de los que han salido (en local llegan en
      ~0,4 s, mientras se abre el sobre). Su preparación para el altar (`warmChar`) se hace al empezar el sobre si ya
      está, si no bajo el destello de la placa o en cuanto llegue antes de que aparezca; si llega aún más tarde, sale su
      retrato hasta entonces.
    - **Partida:** no empieza hasta tener la hoja del personaje elegido; si aún no está, avisa («Cargando a Piccolo…») y
      entra en cuanto llega.
  - **Marca: icono y logotipo** (18-12-2026, de las dos imágenes de Sergio, con fondo transparente:
    `assets/ui/src/marca/icono.png` y `assets/ui/src/marca/logotipo.png`; las prepara `tools/pack-marca.py`, en
    `assets/ui/marca/`). **Logotipo** («ANIME SURVIVOR» en pixel art: «ANIME» en blanco y azul hielo, «SURVIVOR» en
    amarillo y naranja; `logotipo.png`, 1200×410): pantalla de carga (`.boot-logo`, a `--bw` = `min(600px, 82vw,
    90vh)` de ancho) y página 404. En la pantalla de carga, **detrás del logotipo, el icono en grande** (18-12-2026, a
    petición: «Añade también el icono del juego por detrás del título en grande»; `icono-grande.webp`, 960×704, WebP
    calidad 90, 52 KB): los dos en la misma casilla de `.boot-marca`, el icono a todo el ancho y arriba, y el
    logotipo bajado un 32 % de `--bw`: la bola y sus estrellas asoman por encima del título y la nube a los lados y
    por debajo; con un resplandor naranja suave. **Icono** (una bola de dragón de dos estrellas sobre una nube dorada, más ancho que alto: se
    centra a todo lo ancho, sin estirar): `favicon.ico` (16, 32 y 48), `apple-touch-icon.png` (180, opaco: sobre el
    oscuro con el resplandor naranja que la imagen trae en lo transparente), `manifest.webmanifest` (Android:
    `icono-192.png`, `icono-512.png` y `icono-maskable-512.png`, este también con el resplandor; pantalla completa y en
    horizontal) y, a su tamaño (`icono.png`, 347×256), encima de «Bienvenido a la aldea» en la pantalla de la cuenta
    (`.lg-iso`). **Pantalla de carga en Pixel Glass** (18-12-2026, a petición: «Cambia el preparando mundo y dale una
    estética más pixel glass»; `css/pixelglass.css`, Pantalla de carga): bajo el logotipo, sueltos, «Preparando Mundo»
    (sin puntos suspensivos) y una barra hundida (marco sunk-s) de 16 celdas por la que corre a saltos una luz de tres
    celdas (`.boot-bar`). (Un rato fueron en una placa de cristal pixelado y el texto llevaba tres puntos de píxel
    animados; Sergio: «El preparando mundo no tendrá burbuja. Saldrá solo la barra y el texto» y «Quita los puntos
    suspensivos. Solo saldrá "Preparando Mundo"».) El fondo,
    con un tramado de píxeles de 3 px muy suave. Sin movimiento con «reducir movimiento». Sustituye al texto suelto y
    a la línea de luz de 3 px de `css/glass.css`. En `index.html` y la 404 los iconos llevan `?v=2`, para que el navegador no siga enseñando el de antes.
    **Antes** (del 17 al 18-12-2026), la marca era una sola imagen con tres piezas (un sol naranja con un torii delante
    de una montaña nevada): el icono en su cuadrado de marco naranja, el isotipo (en la pantalla de la cuenta) y el
    logotipo con el sol encima; su icono queda solo como miniatura de su novedad (`assets/ui/icono-anterior.png`). El
    logo morado de antes de eso (abajo), igual: `assets/ui/logo-anterior.png`.
  - **Logo** (desde la tarde del 08-12-2026 ya no sale en la pantalla de inicio, solo en la de carga: ver **Pantalla de
    inicio** en el estilo glass; lo que sigue describe cómo era; desde el 17-12-2026, tampoco en la de carga: ver
    **Marca**) (`assets/ui/logo.png`, 1536×1024 px en pixel art, con fondo transparente; es `Iconos menú\LOGOTIPO.png`
    tal cual, en PNG sin pérdida: la copia .webp pegada en el chat difería en un 7,5 % de los píxeles y Chrome no guarda
    WebP sin pérdida, así que pesa 1,6 MB en vez de 0,3): «ANIME» en amarillo y naranja
    y «SURVIVOR» en lavanda, con estelas y rayos magenta alrededor. **Profundidad** (30-11-2026): detrás, un degradado
    suave sin bordes (`.logo::before`), una elipse algo mayor que la caja (9 % más a los lados y 16 % arriba y abajo)
    del morado oscuro de los recuadros (`rgba(20,4,40,…)`: 0,78 en el centro, que se desvanece hasta 0 en el borde),
    que lo despega del fondo animado como a los recuadros su fondo; sobre los terrenos claros se nota más. Se eligió
    así, sin recuadro ni bordes, frente a un recuadro como los demás o un sombreado sobre el propio dibujo. La caja `.logo` mide lo que el dibujo con sus
    estelas (1492×882 px de la imagen, desde x 26, y 91; `aspect-ratio: 1492 / 882` y `LOGO_AR` en `js/ui.js`) y la
    imagen entera (`.logo-art`) solo la desborda por su margen transparente. Va **encima de los
    tres recuadros de la izquierda, centrado sobre ellos** (`.logo` es una celda de la rejilla de `#menu` que ocupa
    las columnas del menú y del protagonista, `grid-column: 1 / 3`, en la fila de arriba, con `justify-self: center`),
    y a lo alto **en el hueco entre la barra superior y los recuadros** (`align-self: center`, con márgenes de
    `--top-h` + 20 px arriba y 20 px abajo, así que nunca queda a menos de 20 px de la barra ni de los recuadros),
    **centrado y 5 px más arriba** si hay sitio (`top: −--logo-up`; `fitHero()` mide el hueco centrado y lo sube hasta
    5 px sin bajar de 20 px bajo la barra): así el hueco de arriba mide 10 px menos que el de abajo (63 y 73 px a
    1920×1080) y, cuando los recuadros pasaron de 40 a 50 px del borde de abajo, el logo subió con ellos los mismos
    10 px (centrado solo, habría subido 5).
    **Mide el 80 % de lo que medía** cuando iba arriba a la derecha: `22,4vw`, de 213 a 432 px de ancho (430×254 px a
    1920×1080; antes, 538×275).
    **También sale en la pantalla de carga** (21-11-2026; `#boot` en `index.html`, la de «Preparando Mundo...»):
    centrado, encima del texto, a `min(480px, 78vw)` de ancho, con márgenes negativos que le quitan el borde
    transparente de arriba y de abajo (`.boot-logo` en `css/style.css`). Se pide lo primero (`<link rel="preload">` en
    el `<head>`) y aparece con un fundido de 0,35 s en cuanto termina de cargar, para que no se vea cargando a trozos.
    En pantallas bajas, donde no caben a tamaño completo el logo, 20 px y el menú entre la
    barra y el margen de abajo, `fitHero()` de `js/ui.js` **los encoge a la vez y en la misma proporción**: el logo
    mide `--logo-w` = su ancho × `--k` / 1,378125, y `--k` se busca (cuenta proporcional y bisección) para que la
    suma quepa sin pasarse ni medio píxel. Medido: 1920×1080 y 2560×1440, logo de 430 y 432 px y recuadros a 1,378
    (escala entera); 1920×950, 414 px y 1,327; 1280×720, 220 px y 1,06; 1366×657, 208 px y 0,94; 1100×600, 167 px y
    0,94; 1280×520, 159 px y 0,76; 740×560, 121 px y 0,78. Si ni con los recuadros al mínimo (0,6) cabe el logo, se quita
    (`.no-logo`, `visibility: hidden`) y encogen solo ellos, como antes: pasa a 800×450. Nunca es más ancho que los
    recuadros (`min(…, 100%)`). En móvil, 213×126 (el 80 % de 266), centrado entre la barra y el protagonista. Antes iba
    arriba a la derecha, a 20 px del borde de arriba y 26 del de la derecha, y medía `clamp(266px, min(28vw, 95vh -
    300px), 540px)`. El título de texto sigue en el `<h1>` para lectores de pantalla (`.sr-only`). El logo ilustrado
    anterior (1672×941 px, con la caja en 1587×813 desde x 36, y 49) está en `_retirado/logo-ilustrado/`, y el animado
    que hubo antes (10 fotogramas con un remolino y un estallido de entrada), en `_retirado/logo-animado/`.
  - **Disposición** (rejilla de `#menu`: 3 columnas, menú | protagonista | resto, separadas 20 px, y 3 filas,
    `minmax(--nav-m, 1fr) minmax(0, auto) minmax(--bot-m, 0fr)`, con 10 px de relleno arriba y abajo y 20 px a los
    lados):
    - **Menú, protagonista y récords van a la izquierda del todo, a 20 px del borde** (el relleno de `#menu`; la
      barra superior también empieza ahí), **y abajo, con su base a 50 px del borde de abajo** en cualquier pantalla
      de escritorio (medido de 450 a 1440 px de alto: 2560×1440, 1920×1080, 1920×950, 1366×657, 1280×720, 1280×520,
      1100×600). Encima de ellos va el logo, centrado (ver Logo), y lo que sobra queda por encima y por debajo de él
      (70 y 80 px a 1920×1080). Primero iban centrados a lo alto, a la misma distancia del borde de arriba que del de
      abajo; luego, a 40 px del borde de abajo, y ahora, junto con el logo, 10 px más arriba.
    - **La fila del medio mide lo que el menú y va pegada a la de abajo**, que mide fijo `--bot-m`: 40 px, que con los
      10 px de relleno dejan la base de los recuadros a 50 px del borde. Es `minmax(--bot-m, 0fr)`: mide solo su
      mínimo, pero sigue siendo flexible para que el protagonista (que la ocupa también) no cuente para el alto de la
      del medio. **Excepción:** en ventanas de menos de 950 px de ancho el pie pasa a dos líneas (28 px) y necesita un
      poco más para que la sombra de los recuadros no le caiga encima, así que `fitHero()` sube la fila de abajo a lo
      que haga falta (pie + su sombra de 6 px + 8 px de aire): ahí la base queda a 52 px del borde (con el margen de
      40 px de antes, la subía de 40 a 52; ahora solo de 50 a 52). La de arriba se queda con el resto
      (`1fr`); su mínimo, `--nav-m` = lo que ocupa la barra superior bajo el relleno de arriba (`--top-h`, que
      `fitHero()` mide: su margen de 10 px y su alto, 46 px, u 89 cuando la barra pasa a dos filas) + 20 px
      (`--gap-y`), hace que el menú quede siempre al menos 20 px por debajo de la barra.
    - **En pantallas bajas los tres recuadros y el logo encogen para caber entre la barra y el margen de abajo**: si
      el logo, 20 px y el menú entero no caben (alto de la ventana − 10 px de relleno − `--top-h` − 20 px − 50 px),
      `fitHero()` baja la escala `--k` (desde 1,378125; como mucho hasta 0,6) lo justo para que quepan; el logo encoge
      en la misma proporción (ver Logo). Parte siempre de 1,378125 y solo baja, así el resultado es el mismo para un
      mismo tamaño de ventana; se recalcula al cambiar la ventana. Como la letra pixel redondea el alto de cada línea
      (y el hueco de 20 px no encoge), la primera cuenta (proporcional) no da justo; si con ella ya cabe, se vuelve a
      subir por bisección hasta la escala más grande que quepa (a 0,001). La escala entera necesita unos 985 px de
      alto de ventana a 1920 de ancho (con la barra en una fila); por debajo baja: a 1920×950 es 1,33, a 1280×720,
      1,06, a 1366×657, 0,94, a 1100×600, 0,94, a 1280×520, 0,76 y a 800×450 (sin logo, que no cabe), 0,72. Antes del
      logo encima, con solo los recuadros (a 40 px del borde), era 1,378 a 1280×720, 1,28 a 1366×657 y 1,04 a
      1280×520.
    - Arriba del todo, a la izquierda, la **barra superior** (`grid-column: 1 / -1`, encima de la primera fila).
    - **Escala de los tres recuadros** (menú, protagonista y récords): `--k` de `#menu` (1,378125 = 1,05 × 1,25 ×
      1,05) multiplica sus anchos, rellenos, huecos, iconos y letras, así que crecen **sin cambiar de proporción**:
      un 25 % y luego otro 5 % sobre la escala de antes (1,05). Sus bordes de 2 px no se escalan: lo que les falta
      (`--kb`) se suma a su relleno. Medido a 1920×1080: el menú pasa de 231×440 (1,05) a 289×545 (1,3125) y a
      303×584 px, el marco de 249 a 308 y a 333 px de lado y los récords de 249×128 a 308×159 y a 333×168 (a lo alto
      no crece justo en esa proporción: los bordes y el redondeo del alto de las líneas de la letra pixel). En móvil
      `--k` es 1.
    - **Menú** (izquierda, fila del medio, **a 20 px del borde izquierdo**, el relleno de `#menu`): 303 px de ancho
      (276 en pantallas medianas; desde el 30-11-2026, lo que haga falta para que quepa «Entrenamiento» con la letra
      del logo, de 263 a 309 px) y tan alto como sus 7 opciones (594 px), con iconos de 39 px y nombres dibujados al
      estilo del logo (ver **Tipografía**; antes, 24 y 30 px en Galmuri y, hasta el 29-11-2026, 25 y 32). **Su base queda
      a 50 px del borde de abajo.**
    - **Protagonista** (marco de cristal con el borde de su rareza y placa con nombre y rareza): **20 px a la
      derecha del menú** (el hueco entre columnas) y con **su parte de arriba a la altura de la del menú** (`#hero`
      empieza en la fila del medio y ocupa también la de abajo, así que no cuenta para el alto de la fila). Es
      **cuadrado**, del ancho de su columna (`--side-w`). La columna entera (marco, placa y récords) **mide lo mismo
      que el menú**, así que la base del recuadro de récords queda a la altura de la del menú: `fitHero()` de
      `js/ui.js` pone `--side-w` = alto del menú − lo que la placa sobresale bajo el marco − el hueco − el alto de los
      récords (se repite hasta que no cambia, porque la letra de los récords depende de su ancho). Se recalcula al
      volver al menú y cuando cambia el alto del menú o el de los récords (`ResizeObserver`: ventana, fuentes). Con el
      menú entero (603 px de alto con una cuenta de prueba: depende de en cuántas líneas se parten los
      subtítulos), el marco mide 352×352 px a 1920×1080 (en ventanas más bajas, menos, porque encoge con `--k`); sin
      JavaScript queda el valor del CSS, `clamp(200px, min(22.5vw, 37.5vh), 450px)`. En móvil no se toca. El personaje
      se dibuja de pie al fondo del marco.
    - **Animaciones del personaje** (17-11-2026): el marco del protagonista de la pantalla principal y el recuadro
      grande de la ficha de la Colección reproducen sin parar **las animaciones de la partida** del personaje elegido
      (su hoja: reposo, correr, ataque, golpe recibido, derrota…) **al azar**, sin repetir la misma dos veces seguidas
      (`showArt(..., random)`, `data-random` en `drawAnims`); cada una se ve un rato (las de una sola pasada, hasta el
      final y 0,8 s más; las que se repiten, 2,6 s). El de la ficha lleva debajo el nombre de la que se ve. Se dibujan
      de lado (la columna `side` de su hoja), como antes.
      - En el **marco de la pantalla principal** cambian mucho más despacio y **de base está el reposo**
        (`showArt(..., 'idle')`, `data-random="idle"`). Empieza en reposo y lo mantiene de 8 a 12 s al azar
        (`IDLE_REST` en `js/ui.js`). Luego hace una de las demás al azar, sin repetir la última, y vuelve al reposo.
        Comprobado con Naruto: reposo 9,8 s, correr 2,6 s y reposo 12 s. El recuadro grande de la ficha sigue
        cambiando de una a otra sin parar.
    - **Fotos de los personajes** (17-11-2026): las **tarjetas de la Colección** muestran la **foto** del personaje: un
      GIF de PixelLab de 128×128 en el que gira sobre sí mismo por sus 8 direcciones (8 fotogramas, 200 ms cada uno en
      el GIF; en el juego giran a la mitad de velocidad, 400 ms por dirección y una vuelta en 3,2 s: `PHOTO_SPEED` en
      `js/ui.js`). Están quietas en el primer fotograma (de frente) y solo giran mientras el ratón está sobre su tarjeta
      (clase `hov`; cuenta toda la tarjeta, `.ccard`, o enfocarla con el teclado), empezando de frente; al salir, vuelven
      a él. Originales en `PERSONAJES/FOTOS MENÚ DE INICIO/`;
      `tools/pack-photos.ps1 -From <esa carpeta>` los copia a `assets/fotos/src/<id>.gif` (reconoce el personaje por las
      palabras del nombre del archivo: UCHIHA SASUKE → sasuke, TEN SHIN HAN → tenshinhan), hace su tira
      (`assets/fotos/<id>.png`) y escribe `js/data/photos.js` (`SS.PHOTOS`: fotogramas, fps y la caja que ocupa el
      personaje contando todos sus fotogramas, para encuadrarlo sin saltos). Las dibuja `drawPhoto` en `js/ui.js`, con
      la misma regla de calidad que las hojas (abajo); en las tarjetas pequeñas, donde no caben ni a 1 píxel por píxel,
      reducidas con suavizado. **No se usan en la partida** (allí, su hoja; el retrato del marcador tampoco cambia).
      Sin foto todavía: Luffy, Robin y Nami, con su retrato en la tarjeta. Al llegar una nueva, basta volver a pasar la
      herramienta. (Del 17-11-2026, durante unas horas, las fotos también salieron en el marco del protagonista y en el
      recuadro grande, primero girando siempre y luego con el ratón o un botón de reproducir.)
    - **A máxima calidad** (17-11-2026): el personaje del marco (y el de la ficha de la Colección) se dibuja a la
      resolución real de la pantalla (hasta 3 píxeles por px de CSS) y, al ser pixel art, con **cada píxel de su hoja
      ocupando un número entero de píxeles de la pantalla**, sin suavizar: el mayor número con el que quepa en el 95 %
      del alto del marco (`ART_MAX` en `drawAnims`; si así quedara en menos del 60 %, como antes). Para eso el marco se
      reescala lo necesario (`fitHero`): un personaje de PixelLab de altura normal (`HERO_REF`: los 92 px de la hoja de
      Naruto) tiene que llenar entre el 84 y el 95 % de su alto (`ART_MIN`, `ART_MAX`), y su interior mide un número
      entero de píxeles de la pantalla. En pantallas normales (con `--k` al máximo) casi no cambia: 328 px de interior,
      con Naruto a 3 píxeles por píxel de su hoja. En ventanas bajas encoge, o crece si cabe en el hueco sobre los
      récords (a 1024×768, de 282 a 291 px, para pasar a 3 en vez de 2,76); la diferencia se resta o se suma a ese hueco
      (`--hero-dy`), así que los récords siguen acabando a la altura del menú. Cada personaje usa su propio número: los
      más altos (Brook, Robin) se ven a 2 y los más bajos (Chopper) a 3 o 4. Los pies van al 95 % del alto, algo más
      abajo si llena casi todo el marco (lo justo para que la cabeza no toque arriba).
    - **Tus récords** (`#hero-stats`, justo debajo del protagonista, 14 px bajo su placa y de su mismo ancho, con su
      base a la altura de la del menú): un
      recuadro de cristal con el **mayor tiempo aguantado** en una partida, los **enemigos derrotados** desde que se
      empezó a jugar (normales, jefes y jefes de las grietas: `stats.kills + stats.bossKills + stats.riftWins`) y el
      **nivel máximo** alcanzado en una partida («Mejor nivel», `stats.bestLevel`). Salen de `stats` del guardado, que suma cada
      partida al terminar, también al abandonarla (`Save.applyRun`); el nivel también mira las partidas guardadas
      (`d.runs`). (El récord de cada territorio de las cuentas anteriores pasó a `stats.bestTime` el 29-11-2026.) Sin partidas, tiempo y nivel muestran «—». Al tocarlo,
      abre Récords. Va con la letra del logo (desde el 30-11-2026: título y cifras dibujados como el logo, nombres en
      Galmuri11 (hasta el 02-12-2026, en Jersey 10); cifras y nombres, del mismo tamaño; si el recuadro es estrecho, título «Récords», «Enemigos» o solo icono y cifra: ver **Tipografía**). Antes, si el recuadro era
      estrecho, la letra bajaba de 15 a 13 px (× `--k`) y, en los más estrechos, «Enemigos
      derrotados» se queda en «Enemigos» (consultas `@container`, con los umbrales ya multiplicados por 1,378125: 386 y
      283 px, porque no admiten variables), para que cada récord quepa en una línea. En
      móvil va bajo el protagonista, de 300 px de ancho. Sus iconos son ilustraciones pixel art (ver Iconos
      ilustrados): un trofeo en el título, un reloj para el mayor tiempo, una calavera para los enemigos y una estrella
      para el mejor nivel (antes, los pixelados de 16 px dibujados por código).
    - **Resto, a la derecha:** el fondo animado con sus personajes (el logo va encima de los recuadros: ver Logo).
    - **Pie** (`#legal`, abajo del todo a la izquierda, a 20 px del borde izquierdo y 10 del de abajo, a lo ancho de
      toda la pantalla, letra de 12 px, Galmuri11; hasta la noche del 02-12-2026, 10 px de Galmuri9): «Proyecto fan sin
      ánimo de lucro | Naruto © - One Piece © - Dragon Ball © - Jujutsu Kaisen © - Black Clover © - Hunter x Hunter © |
      Creado por unos tíos muy frikis», en una línea si cabe y, si no, en dos (a 12 px mide unos 1090 px; antes iba
      siempre en una, con `white-space: nowrap`, salvo en ventanas de menos de 950 px), y en móvil en las que haga falta. Va en la fila de abajo, bajo los recuadros de la izquierda,
      que acaban 50 px por encima del borde y le dejan 26 px (con el pie en dos líneas, `fitHero()` los sube a 52 px
      para que su sombra no le caiga encima: le dejan 14). Antes decía «Proyecto fan sin ánimo de lucro · Naruto © Masashi Kishimoto / Shueisha · Juego con
      tus propias manos, ¡no con las de un clon!» y ocupaba solo el hueco de la derecha, en dos líneas.
    - Comprobado al píxel de 450 a 1440 px de alto: el menú y los récords acaban a 50 px del borde de abajo (52 con el
      pie en dos líneas), el logo queda centrado sobre ellos con al menos 20,0 px por arriba y por abajo (y 5 px por
      encima del centro de su hueco cuando sobra sitio), y el marco del protagonista empieza a la misma
      altura que el menú y 20 px a su derecha.
    - **Móvil:** una sola columna: barra, logo, protagonista (225×225 px, también cuadrado), menú en dos columnas y pie;
      lo que no cabe se desliza con la pantalla (el protagonista y el menú miden siempre lo que su contenido:
      `min-height: auto`, para que no se monten uno encima del otro).
    - Antes el protagonista iba a la derecha del todo y era 1,3 veces más alto que ancho (270×351 px a 1280×720), y el
      logo quedaba entre él y el menú. Comprobado de 740×600 a 1920×1080 y en móvil.
  - **Las pantallas (Colección, Entrenamiento, Invocación, Misiones, Récords y Ajustes) se abren en la propia pantalla
    principal**, en un panel que ocupa toda la parte derecha (`#screen.docked`, en `css/style.css`): **20 px a la
    derecha de los tres recuadros, a 20 px del borde derecho y a 50 px del de abajo**. Arriba, el borde iba a ir a
    50 px, pero ahí chocaría con los botones de la barra superior (llegan hasta x ≈ 858 y el panel empieza en x ≈ 715 a
    1920×1080 o en 561 a 1280×720), así que va **20 px bajo la barra: a 76 px** (119 cuando la barra pasa a dos filas).
    Si algún día la barra no llegara hasta el panel, subiría a 50 px. Lo coloca `fitHero()` de `js/ui.js` (paso 4:
    `--dock-l` = borde derecho de `#hero` + 20 px, y `--dock-t`), así que sigue a los recuadros cuando la ventana cambia
    y encogen.
    - **Ancho mínimo del panel: 300 px** (`DOCK_MIN`, desde el 02-12-2026). En ventanas de escritorio altas y estrechas
      (una tableta en vertical, 768×1024) el menú, que se escala por el alto, ocupa casi todo el ancho, y el panel se
      quedaba en 37 px con todos los botones fuera. Ahora, si no le quedan 300 px, las pantallas se abren **a
      pantalla completa, como en móvil** (y el menú se esconde). Lo decide `fitHero()` (`dockFits`); si la ventana
      cambia con una pantalla abierta, se vuelve a probar como panel y pasa de uno a otro sin cerrarla. A 1024×768 le
      quedan 335 px y sigue siendo panel; a 740×360 o 768×1024, pantalla completa.
    - El menú, la barra superior, el logo y el pie siguen a la vista y se pueden usar con el panel abierto: otra opción
      del menú (o el protagonista, que abre la Colección; los récords, que abren Récords; o la cuenta de la barra, que
      abre Ajustes) **sustituye** a la pantalla abierta (`goScreen`), y la opción de la pantalla abierta queda marcada
      en magenta (`.navi.on`; si desde una se abrió otra, como la Invocación desde la Colección, sigue marcada la
      primera). **Los botones abren y cierran:** volver a tocar la opción marcada (o el protagonista con la Colección
      abierta, los récords con Récords abierto o la cuenta con Ajustes abierto) cierra el panel (`dockRoot()` dice cuál
      es la marcada). «Volver» vuelve a la pantalla anterior o, si no hay, cierra el panel. **Esc hace lo mismo que
      «Volver»** (desde la noche del 08-12-2026, a petición), pero antes cierra lo que haya encima, una cosa cada vez: el
      desplegable de Novedades o una ventana (la tabla de tipos, el contenido de una caja, el QR, borrar la cuenta,
      colocar el joystick). No hace nada en Cuenta sin sesión ni en la partida (allí es la pausa); la apertura de una caja,
      cambiar una tecla en Ajustes y la búsqueda de la Colección usan su Esc antes. Jugar entra en partida
      aunque haya una pantalla abierta.
    - Con el panel abierto, el menú se redibuja al cambiar algo (tickets, colección, misiones pendientes, personaje en
      uso), pero el protagonista solo se rehace si cambia de personaje, para que su animación no vuelva a empezar.
    - El panel es de cristal (borde lavanda, contorno oscuro, fondo morado translúcido; ya no desenfoca el fondo
      animado: ver **Transparencias y esquinas en escalón**),
      se desliza por dentro con la cabecera fija arriba y no repite ShuriKoins y tickets, que ya están en la barra. El
      desplegable de Novedades sale de `#menu` al arrancar (`document.body`) para verse por encima del panel.
    - Su contenido se adapta al ancho del panel con consultas `@container scr`: por debajo de 760 px, la Colección pasa
      a una columna; por debajo de 560 px, lo mismo que en móvil (cabecera compacta, tres cartas por fila, botones que
      parten el texto…). Comprobado sin que nada se salga a 1920×1080 (panel de 1185 px de ancho), 1280×720 (701),
      1100×600 (632), 800×450 (424) y 740×560 (342).
    - En móvil (≤ 720 px) y en la pantalla de Cuenta (sin sesión) se abren como antes, a pantalla completa en lugar del
      menú; al cambiar el tamaño de la ventana con una pantalla abierta, pasa de una forma a la otra. Antes, en
      escritorio, también ocupaban toda la pantalla y tapaban el menú.
  - **Los personajes no tienen tipo característico.** Antes cada uno tenía uno (Shanks, Haki; Yamato, Hielo; Luffy,
    Goma…: el campo `element` de `js/data/characters.js`), que salía en la placa del protagonista del menú y en su
    ficha de la Colección; se quitó de los 37 personajes. La placa muestra ahora nombre y rareza, y la ficha, rareza y
    forma de pelear («Legendario · Cuerpo a cuerpo»). No afectaba a la partida.
  - **Tipografía de toda la web** (29-11-2026): **Galmuri**, pixel art (licencia OFL, de Lee Minseo), muy legible, con
    tildes, ñ, ¿¡, ō, ū, flechas y kanji, en **todo**: textos, títulos, botones, filtros, campos de texto, el HUD, las
    ventanas de la partida, los textos y números que se dibujan en el lienzo de la partida y los tres recuadros de la
    pantalla principal (sus títulos, dibujados al estilo del logo: ver abajo). **Solo una cara: Galmuri11** (desde la
    noche del 02-12-2026; esa mañana, Galmuri11 y Galmuri9, que pasó a Galmuri11: sus 10 px a 12 y sus 20 px a 24, con
    negrita donde la pide su regla, como los botones grandes; la hoja de antes, en `_retirado/galmuri9/`).
    - **Letra del menú principal, al estilo del logo** (30-11-2026): el menú de la izquierda, la placa del protagonista y
      sus récords. Sus títulos (los nombres del menú, el nombre del personaje, el título «Tus récords» y las cifras de
      los récords) se **dibujan como el logo** («ANIME» / «SURVIVOR»): letras gruesas y estrechas, **derechas** y con un
      píxel más de separación entre ellas, con
      **degradado** (Jugar y el título de los récords, el dorado de «ANIME»: de amarillo claro a naranja; lo demás, el
      lavanda de «SURVIVOR»: de blanco a lavanda), **bisel** claro arriba y oscuro abajo, **contorno** morado oscuro y
      **sombra**. Lo hace `js/logotext.js` (`SS.LogoText`), en pixel art de verdad, sin un píxel borroso:
      - **Forma**: la de **Galmuri11 negrita** (desde el 02-12-2026, para que toda la web vaya solo con Galmuri11 y
        Galmuri9; `LETTER` en `js/logotext.js`): 11 filas de mayúsculas, 3 de tildes sobre ellas y 2 bajo la base, con
        tildes, ñ, ¿¡ y kanji, kana y hangul. Se escribe muy grande en un lienzo aparte y se lee el centro de cada uno de
        sus píxeles (cuadrados, de 1/12 de su tamaño), así da igual cómo suavice el navegador el texto. Del 30-11 al
        02-12-2026 fue **Jersey 10** (OFL, de Sarah Cadigan-Fried; `@fontsource/jersey-10` en jsDelivr), pixel art
        estrecha y gruesa, de píxeles de 3/56 × 7/128 de su tamaño; copia en `_retirado/limpieza-2026-12-02/`.
      - **Separación**: un píxel de la letra más entre letra y letra que en la letra (`SPACING`; cada letra se escribe
        por separado, a un número entero de píxeles de la anterior). A 2 px por píxel de la letra, 2 px de la pantalla más.
      - **Derecha**. El 30-11-2026 estuvo un rato inclinada en escalones de un píxel entero (`SLANT` 3: cada 3
        filas, una columna a la derecha, unos 18°, como el logo) y se quitó a petición; el código de la inclinación
        (`SLANT`) se quitó el 02-12-2026 (copia en `_retirado/limpieza-2026-12-02/`). Inclinar con CSS (skew, italic)
        emborronaría todos sus bordes.
      - Se pinta a u × u píxeles de la pantalla por píxel de la letra (u = escala × `devicePixelRatio`, redondeado), así
        que en cualquier pantalla y con cualquier zoom cada píxel cae justo en uno de la pantalla (al cambiar de zoom, se
        vuelve a pintar). Todos los dibujos miden lo mismo de alto (de las tildes a lo que baja la «g», que sobresalen
        como en un texto) y su base cae a la misma altura. Se guardan (texto, estilo, escala), así que repetirlos no
        cuesta.
      - **Escalas**: los nombres del menú, a 2 px por píxel de la letra (en móvil, a 1; Jugar, a 2); el nombre del
        personaje, a 3, 2 o 1 (el mayor que no pase del 80 % del ancho del marco: «Naruto» a 3, «Orochimaru» a 2 o 1:
        `fitName`); el título de los récords, a 2 o, si no cabe, a 1 (`fitStats`).
      - **Cifras de los récords, del tamaño de sus nombres** (30-11-2026): a 1 px por píxel de la letra (como «Mayor
        tiempo», que va en Galmuri11 en el HTML a 12 px), con el estilo del logo y su base a la
        misma altura que la de su nombre (medido: 0 px de diferencia a 1366 × 768, 1920 × 1080 y en móvil). Así cabe
        siempre «Enemigos derrotados» entero, también a 320 px. Antes, un rato del mismo día: a 2 (20 px de alto) y luego
        a 2 pero **compactas** (estilo `num`, que se quitó de `js/logotext.js` con su `SQUEEZE` el 02-12-2026): como
        la escala solo puede ser entera, a cada cifra se le quitaban 2 de sus 10 filas (`SQUEEZE`), dos que repiten la de al lado (dos palos del
        «0», dos filas de la diagonal del «2»…), nunca la que la distingue de otra (el hueco del «6», del «9» y del «5»:
        sin él parecen un «8»), y quedaban de 8 filas (16 px de alto) con la misma forma y el mismo trazo.
      - **Nombre del personaje centrado en su placa**, para todos: el dibujo lleva solo sus márgenes de arriba y abajo
        (los de los lados, del CSS: `margin: 0 auto`; antes el dibujo los ponía a 0 y, en una placa más ancha que el
        nombre, quedaba a la izquierda) y la placa, el mismo relleno arriba y abajo (8 px × `--k`; antes, 6 arriba).
        Comprobado con los 60 personajes, cada uno con su rareza, a 1920 × 1080: el mismo hueco a izquierda y derecha
        del nombre y de la rareza, y de arriba de las letras al borde que de la base de la rareza al borde.
      - El texto sigue en la página (oculto a la vista cuando está el dibujo: `.lt-on > .lt-txt`), para lectores de
        pantalla; mientras llega la letra, se ve tal cual, y al llegar se dibuja y se vuelve a medir el menú.
      - **Textos pequeños** (subtítulos del menú, rareza del personaje, nombres de los récords): Galmuri11 en el HTML,
        a 12 px (`--logo1`; `--logo2`, 24 px, lo que se ve de los títulos mientras llega la letra), con su color y una
        sombra de 1 px. (Hasta el 02-12-2026, Jersey 10 a 128/7 px.)
      - **El sitio**: el nombre más largo del menú, «Entrenamiento», no cabe a 220 px × `--k` en pantallas bajas, así
        que `fitNav` (en `fitHero`, a cada escala que prueba) ensancha el menú lo que haga falta (`--nav-w` en `#menu`:
        de 263 a 309 px según la pantalla). Cada opción lleva 8 px (× `--k`) arriba y abajo: el menú mide a 1920 × 1080
        lo que medía (594 px) y el protagonista también (marco de 335 px). En los récords, `fitStats` prueba lo que quepa
        en una línea: título «Récords» (`.s-head`), «Enemigos» sin «derrotados» (`.s-short`), solo icono y cifra
        (`.s-nolbl`, con su nombre al pasar el ratón: `title`) y, si el título no cabe, a 1 (se mide otra vez con el
        ancho definitivo del marco, que `fitHero` ajusta al final para que el personaje se vea a escala entera). En
        ventanas muy bajas, donde ni con todo al mínimo y sin logo cabe el menú, van sin subtítulos (`.no-sub`; queda el
        aviso de Misiones). En móvil, por debajo de 360 px, icono, huecos y márgenes menores para que quepa «Entrenamiento».
      - `fitK` (la escala de los tres recuadros) se arregló a la vez: hacía 8 cuentas proporcionales (escala × alto libre
        / alto) y, como la letra ya no encoge con `--k`, se quedaba a 1 px y quitaba el logo sin hacer falta (a 1280 ×
        720). Ahora, unas cuentas rápidas, la escala mínima si hace falta y bisección hasta la más grande que cabe.
      - Comprobado (con Jersey 10) a 780×580, 1280×720, 1366×768, 1600×900, 1920×1080 y en móvil (375 y 320 px), con
        cifras grandes (30:27, 26.793, 170) y un nombre largo (Orochimaru): todos los títulos dibujados, a un número
        entero de píxeles de la pantalla, ninguno cortado, el logo en su sitio y el menú entero sin deslizarse. Con
        Galmuri11 (02-12-2026), a 1366 × 800 y en la ventana del navegador de la app.
      - Antes: un rato del 30-11-2026, **Press Start 2P** (la letra de las recreativas, a 8, 16, 24 y 32 px); del 29 al
        30-11-2026, Galmuri a tamaños que cambiaban con `--k` (`--fs0` en el CSS; `menuFonts` y `SS.pxFont` en
        `js/ui.js`, ya quitados): ver el punto «Los tres recuadros del menú», más abajo.
      - Los títulos se traducen antes de dibujarse (`SS.I18N.tr`). En japonés, coreano y chino se ven igual: Galmuri11
        tiene sus letras (hasta el 02-12-2026, con Jersey 10, que no las tiene, ahí se cambiaba a Galmuri11).
    - **Por qué así.** Una letra pixel art está dibujada en una rejilla de píxeles y **solo se ve nítida a su tamaño o a
      un múltiplo exacto** (cada píxel de la letra, 1 × 1, 2 × 2 o 3 × 3 de la pantalla); a cualquier otro tamaño sus
      píxeles salen desiguales y borrosos. Galmuri tiene varias caras dibujadas para tamaños distintos, así que entre todas
      hay muchos tamaños nítidos:
      - (**Galmuri9**, a 10 y 20 px, la letra pequeña y los títulos medianos, se quitó la noche del 02-12-2026: ahora
        todo va en Galmuri11, a 12 y 24.)
      - **Galmuri11** (`--galmuri11`): 12, 24, 36, 48 px (y múltiplos de 12). La de casi todo (12 px es la letra base de
        la web) y **la única con negrita de verdad**: botones, píldoras, filtros y pestañas van en Galmuri11 negrita a 12.
        Su negrita no trae ō, ū, − ni ≈: los toma de la normal (`Galmuri11 Regular`, solo para esos caracteres).
        También los textos destacados (nombres, cifras), en negrita a 12, los campos de texto y los avisos, a 12, y el
        título de las ventanas, en negrita a 24.
      - **Solo estas dos** en toda la web desde el 02-12-2026, también en el menú principal y en la partida. Hasta ese
        día había también **Galmuri14** (15 y 30 px: textos destacados, campos de texto, avisos y el título de las
        ventanas), **Jersey 10** (la letra del menú principal) y una letra propia de cifras de 3 × 5 píxeles para los
        números de daño; copia en `_retirado/limpieza-2026-12-02/`.
    - **Texto centrado en los botones** (03-12-2026): en todos los botones de la web (`button`, `.btn`, `.pill`,
      `.chip`, `.cc-act`, `.key`), el texto va en el **centro exacto, al píxel**, y los iconos a una distancia fija:
      - **Letra de los botones** (`Galmuri11 Btn`): los mismos archivos de Galmuri11 con `ascent-override: 113%` y
        `descent-override: 21%`. La de serie deja 3 px encima de las mayúsculas y 2 debajo de la línea base (a 12 px;
        a 24, 6 y 4), así que con el relleno igual arriba y abajo el texto quedaba medio píxel bajo (uno a 24). Con la de
        los botones, el mismo hueco arriba y abajo a todos los tamaños de la rejilla (12 → 3 y 3, línea de 17; 24 → 5 y
        5; 36 → 8 y 8; 48 → 10 y 10). Se pone cambiando `--galmuri11`/`--font` en esos elementos, sin tocar sus reglas.
        Lo que se centra es la altura de las mayúsculas: las letras con rabito (g, j, p, y) cuelgan por debajo.
      - **Sangría de 1/12 de la letra** (`text-indent`): la negrita dibuja cada palabra un píxel a la izquierda de su
        caja (dos a 24), así que el texto quedaba medio píxel a la izquierda.
      - **Altos**: unas mayúsculas de 11 px solo pueden ir en el centro exacto de un alto impar (las de 24, de 22, de
        uno par). Por eso la barra superior mide 37 px (31 en móvil; antes 36 y 30), la pausa de la partida 35 (antes
        34; el recuadro de ShuriKoins, 34, alineado con ella), las líneas de los filtros (`.chip`) 15 px y las del botón
        de las tarjetas de la Colección y las pestañas 13 (antes 1.2, 1.1 y 1: medio píxel o fracciones).
      - **Iconos**: a **6 px** del texto (12 en los grandes), lo que mide un espacio de la letra; sin el borde
        transparente de su imagen (márgenes negativos) para que el dibujo quede a la misma distancia del borde del botón
        que el texto del otro lado. Centrados en alto con las letras; un icono con un número par de filas (16 px, por
        ejemplo) no puede ir en el centro exacto de unas de 11: queda a medio píxel. El rombo de los filtros de rareza,
        a la altura exacta de las mayúsculas (antes 2 px más abajo y a 3 px del texto); la moneda del botón de
        Entrenamiento, a 21 px (antes salía a 44, la regla del icono de la tarjeta la cogía, y el precio quedaba 1,5 px
        más arriba); el icono de pantalla completa, dibujado en píxeles como los demás (antes ⛶, de otra letra, con un
        ancho de fracción de píxel que movía todo lo de su derecha); la flecha de Novedades, a 14 × 8 (2 × su dibujo).
      - Las pestañas de la Colección tienen el icono a 10 px del borde, como el texto del otro lado (antes 6 y 10), y
        en las tarjetas estrechas «Conseguir» pasa a «Obtener» (no cabía: se salía de la foto).
      - Comprobado al píxel con capturas (botones pintados de negro y su contenido de blanco) en la barra superior,
        Tienda, ventana de Contenido, final de la apertura, Colección, Entrenamiento, resultados y entrada; y midiendo
        la maqueta en todas las pantallas a 800 × 600 y 375 × 640. Donde un botón queda en media posición de píxel
        (centrado dentro de algo de ancho impar), puede quedar medio píxel a un lado.
    - **Regla de la hoja** (`css/style.css`, explicada al principio): **cada regla que pone un tamaño de letra pone también
      su cara** (`font-size: 12px; font-family: var(--galmuri11)`) y solo de esos tamaños. Los que cambian con la
      pantalla se redondean a la rejilla de su cara: `max(12px, round(clamp(…), 12px))`. Sin negrita inventada
      (`font-synthesis: none`: las caras sin negrita se quedan normales), sin espaciado entre letras en em (cada letra
      caería entre dos píxeles; donde hace falta, píxeles enteros) y, en Mac, sin suavizado (`-webkit-font-smoothing:
      none`). Los contornos de letra (`-webkit-text-stroke`) van a un número par de píxeles (`round(.16em, 2px)`) y las
      sombras, a píxeles enteros.
    - **Cómo se pasó** de VT323 a Galmuri: cada tamaño de antes, al de la rejilla con la altura de la x y el ancho más
      parecidos (VT323 era pequeña para su tamaño), así no cambian los anchos de nada: de 9 a 11 px → Galmuri9 a 10;
      12-15 → Galmuri11 a 12; 16-19 → Galmuri14 a 15; 20-23 → Galmuri9 a 20; 24-28 → Galmuri11 a 24; 29-33 → Galmuri14
      a 30; 34-42 → Galmuri11 a 36; más → Galmuri11 a 48. En negrita, de 12 a 19 → Galmuri11 negrita a 12. (El
      02-12-2026, lo de Galmuri14 pasó a Galmuri11: a 12, en negrita los textos destacados, y a 24 el de 30.)
    - **Los tres recuadros del menú** (placa, récords y menú), del 29 al 30-11-2026 (desde entonces, letra del logo: ver
      arriba): encogían con `--k` y cada texto llevaba su tamaño a escala 1 (`--fs0`); `fitHero()` ponía en `#menu` el de
      la rejilla de Galmuri más parecido a `--fs0 × --k`, con su cara (`menuFonts`, con el mismo reparto, `SS.pxFont`).
      En pantallas normales los nombres del menú iban en Galmuri11 a 24 y en las más bajas, hasta Galmuri9 a 10 (antes,
      `calc(18px * var(--k))`, a cualquier tamaño).
    - **Lienzos**: los textos y números de la partida (`FX.number` en `js/sprites/fx.js`: números de daño, avisos como
      «¡RAMEN!», los metros de la flecha de la grieta y las etiquetas de las flechas) se dibujan en píxeles de la
      pantalla con la letra del reloj de la partida (desde la noche del 02-12-2026): Galmuri11 en negrita, a la escala
      normal (3) a 16 px los normales y a 24 los críticos (`NUM_SIZE`; a otra escala, en proporción: × u / 3, con u la
      escala del juego redondeada; antes, a 36 y luego a 24 los normales, demasiado grandes), con su contorno oscuro de
      2 px y su sombra (1/9 de su tamaño, al 50 %), como el reloj; alineados desde un píxel entero. A 16 la letra no cae
      justa en su rejilla (de 12 px): algún trazo queda 1 px más ancho que otro. Cada texto se hace una vez, a todo o nada en cada píxel
      (nítido), y luego solo se copia. (Antes, Galmuri9 a 10 × u con una sombra; y hasta esa mañana, una letra propia de
      cifras de 3 × 5 píxeles con contorno); el nombre de la rareza
      de la invocación mientras carga su placa (`js/gacha.js`), Galmuri9 a 20.
    - Los tamaños que se ponen desde `js/ui.js` van con clases (`.t10`, `.t12`, `.t20`, al final de la hoja; `.t15`,
      sin uso, se quitó el 02-12-2026),
      no con `style="font-size:…"`.
    - Las caras salen de **jsDelivr** (paquete npm `galmuri`, versión fija 2.40.3; `@font-face` al principio de la hoja);
      `index.html` pide ya Galmuri11 normal y negrita (`preload`). Comprobado en todas las pantallas, la partida y la
      invocación a 780×580, 1366×768, 1920×1080 y en móvil (375 px): todos los textos a un tamaño de su rejilla y ninguno
      cortado.
    - En pantallas con escala de Windows no entera (125 %, 150 %) o con zoom del navegador, un píxel de la web no es uno
      de la pantalla y la letra no puede ser del todo nítida (pasa con cualquier letra pixel).
    - Hasta el 29-11-2026 era **VT323** (Google Fonts), pixel art de terminal de trazo fino, agrandada ~1,2× con
      `font-size-adjust: 0.48` y `letter-spacing: .02em`, así que casi nada salía a un tamaño de su rejilla (borrosa): la
      hoja de entonces, en `_retirado/letra-vt323/`. Antes de VT323, la invocación usaba **Pixelify Sans**.
  - **Ajustes** (30-11-2026): seis pestañas, cada una con su icono (`SET_TABS`, `renderSetTab` y `SCREENS.settings`
    en `js/ui.js`; los ajustes se guardan en la cuenta, `settings` en `fresh()` de `js/save.js`):
    - **Sonido**: volumen de la música y de los efectos y «Silenciar todo» (`muted`; el ♪ de la barra superior lo
      cambia también; `UI.applyVolume`).
    - **Gráficos**:
      - **Calidad**: Auto (según el dispositivo: `SS.qualityAuto`, por núcleos, memoria y si es táctil, y si la partida va
        a menos de 40 FPS durante 4 s, baja un escalón sola), Alta, Media y Baja (`SS.QUALITY` en `js/game.js`: hasta
        3, 2 o 1 píxel del lienzo por píxel CSS, con un tope de 5, 2,5 o 1,2 millones de píxeles; en Baja, sin viñeta;
        la niebla y los rayos del clima se quitaron el 02-12-2026).
      - Sí/No: **números de daño** (`dmgNums`), **menos sacudidas y destellos** (`lowFx`: sin sacudida de cámara ni
        destellos; sustituye al antiguo «Sacudida de cámara», `shake`), **barras de vida** de los enemigos
        (`hpBars`), **mostrar FPS** y **mostrar ping** (`showFps`, `showPing`: arriba a la derecha, justo debajo de lo que
        ya haya en esa esquina —la barra superior del menú, la pausa y el botín de la partida—: `place` en
        `js/perf.js`; hasta el 30-11-2026, un rato, abajo a la derecha; el
        ping es lo que tarda una petición HEAD a la página, cada 2 s, hasta que haya servidor; `serve.ps1` responde a HEAD
        desde entonces: antes daba error 500).
      - **Límite de FPS**: sin límite, 240, 144, 120, 60 o 30 (`fpsCap`, en `frame()`).
      - **Pantalla completa** sí/no (la misma que ⛶ de la barra superior).
    - **Controles**:
      - **Teclado**: cada acción (moverse, dash, pausa) con dos teclas, que se cambian pulsando su casilla
        y luego la tecla nueva (Retroceso o Supr la deja vacía; las teclas 1 a 4 no, que eligen mejora); si la tecla
        era de otra acción, se le quita. «Restablecer» vuelve a las de siempre (WASD o flechas, Espacio/Mayús,
        Esc/P). (El definitivo, con E/Q, se quitó el 02-12-2026.) `js/input.js` (`SS.Input`); la partida las lee de
        ahí (`onKey`, `held`) y los botones del HUD muestran la tecla elegida.
      - **Mando** (API Gamepad, mapeo estándar): joystick izquierdo o cruceta para moverse, A, LB o RB dash, Start
        pausa (Y o RT, el definitivo, hasta el 02-12-2026); **en las ventanas de la partida** (subir de nivel,
        pausa, resultados…) se elige con la cruceta o el joystick, A acepta y B vuelve (`UI.padModal`, con un marco en la opción elegida). **Vibración**
        sí/no (al recibir daño y con los golpes fuertes, si el mando vibra), con un botón para probarla.
      - **Joystick táctil** (móviles y tablets): tamaño grande, mediano o pequeño (150, 120 o 90 px: `JOY_SIZE`) y
        posición «Donde pulses» (aparece donde se pone el dedo, en la mitad izquierda) o «Fijo», en el sitio que se
        elige arrastrándolo en «Colocar» (`joyX`, `joyY`, en fracción de la pantalla).
    - **Accesibilidad**:
      - **Idioma**: español, English, Français, Português, 日本語, 한국어 y 中文 (ver **Idiomas**, abajo).
      - **Apuntar con el ratón** (solo en ordenador, con ratón): el **Proyectil recto** y el **Ataque distante en línea**
        salen hacia donde apunta el ratón en vez de hacia el enemigo más cercano (el rayo pasa justo por el puntero)
        (`mouseAim()` en `js/game.js` y `js/attacks.js`; hasta el 02-12-2026 dirigía también los golpes cuerpo a
        cuerpo, que se quitaron). Se siguen lanzando solo si hay un enemigo a su alcance; los clones, como siempre. En la
        partida, el puntero es una mira.
    - **Cuenta**: el apodo y el tipo de cuenta («Cuenta local», guardada en este navegador; Google o correo cuando haya
      servidor); **compartir el apodo** copiándolo o con un **código QR** (pixel art, con la librería
      `qrcode-generator` de jsDelivr, que se pide al abrirlo); los códigos de transferencia (hasta que todo se guarde
      en la nube); y dos botones grandes, **Cerrar sesión** y **Borrar cuenta** (pide escribir el apodo para
      confirmar; borra sus datos de este navegador: `Save.deleteAccount`). Las ventanas de Ajustes van en `#dialog`
      (fuera de la partida).
    - **Acerca de**: «Próximamente».
    - Se quitaron el **modo fácil** (menos enemigos y jefes con menos vida) y la opción «Sacudida de cámara» (ahora
      dentro de «Menos sacudidas y destellos»; quien la tenía desactivada, la tiene activada: `migrate`).
    - **También en la pausa de la partida** (30-11-2026): **Sonido**, **Controles** y **Accesibilidad**, en pestañas
      detrás de **Partida** (lo que llevas: habilidades activas, pasivas y especial; la pausa abre siempre en ella).
      Son las mismas filas (`setRender`, `setBind`): `renderSetTab` pinta en `#pz-body` si la pausa está abierta
      (`PZ_TABS`, `pzTab`, `pauseGameHtml`) y en `#set-body` si no. El contenido va en un recuadro de alto fijo, que
      se desplaza si no cabe; abajo siguen Continuar y Abandonar. Lo que se cambia vale al momento en la partida
      (`gameSettingsApply`: el joystick, el puntero en cruz y la tecla del botón de dash). **El idioma
      no sale en la pausa** (Accesibilidad, en la partida, solo tiene «Apuntar con el ratón»): cambiarlo vuelve a cargar
      la página y se perdería la partida; se cambia en Ajustes, fuera de ella. Con mando, la pausa abre con el foco
      en «Continuar». (Hasta entonces la pausa solo tenía Música y Efectos, debajo de las habilidades.)
  - **Idiomas** (30-11-2026): **todo el juego** (menús, pantallas, partida, avisos, Novedades, fichas y técnicas) en
    español, inglés, francés, portugués, japonés, coreano y chino simplificado. El juego sigue escrito en español y
    `js/i18n.js` (`SS.I18N`) traduce lo que se ve con el diccionario del idioma, `js/i18n/<idioma>.js` (un objeto
    { texto en español: traducción }):
    - en la página, un `MutationObserver` traduce cada texto que se pone o cambia (y `placeholder`, `title`,
      `aria-label` y `alt`), así que no hubo que tocar las ~1.500 frases del código;
    - lo que se dibuja en lienzos (títulos del menú, `js/logotext.js`; números y avisos de la partida, `num` en
      `js/game.js`; rareza de la invocación) llama a `SS.I18N.tr` (o `__`);
    - los textos que cambian llevan **huecos**: «Derrota a {} enemigos» casa con «Derrota a 250 enemigos», y lo que va
      en el hueco también se traduce. En la traducción, `{}` van en orden y `{0}`, `{1}`… eligen cuál (para idiomas
      con otro orden). Un hueco puede quedar vacío. Los plurales van en frases enteras («1 ticket» / «5 tickets»), y
      también lo que cambia según la colección («¡Nuevo ninja!», «¡Nuevo pirata!»…): una palabra suelta metida en una
      frase no se puede traducir bien.
    - Si no casa entero, se traduce por trozos lo unido con « · » («Activa · Área») y cada frase de las que van
      seguidas («+2 de armadura. Recibes menos daño de cada golpe.»).
    - **Contexto**: lo que en español se escribe igual y en otro idioma no lleva `data-ctx` en la página, y se busca antes
      con él: «serie|Naruto» es el anime (pestañas de la Colección y la Invocación: 火影忍者 en chino), «Naruto» el
      personaje (鸣人). Lo que ya está traducido o no se traduce lleva `translate="no"` (el texto de los títulos de
      `js/logotext.js`).
    - El idioma es **del dispositivo** (`localStorage` `shinobiSurvivors.lang`; sin elegir, el del navegador si es uno
      de estos, y si no, español); cambiarlo vuelve a cargar la página. Lo que no esté en el diccionario se queda en
      español.
    - En japonés, coreano y chino (`html.cjk`): Galmuri tiene sus letras (kanji, kana, hangul), también en negrita, así
      que todo se ve igual que en los demás idiomas (hasta el 02-12-2026 el menú principal cambiaba ahí de Jersey 10 a
      Galmuri; ver **Letra del menú principal**).
    - **Añadir o cambiar textos**: `node tools/i18n-extract.js` vuelve a sacar la lista (`tools/i18n-source.json`);
      las traducciones, en `tools/i18n/<idioma>*.json`; `node tools/i18n-build.js <idioma>` las comprueba (textos sin
      traducir, huecos que no cuadran) y escribe `js/i18n/<idioma>.js` (con `--missing`, saca los que faltan en JSON,
      listos para traducir). El extractor lee las cadenas, las plantillas (también lo de dentro de sus `${…}` y sus
      atributos `placeholder`, `title`…) y las sumas con + enteras, aunque empiecen por una variable («{} por nivel»).
    - **Comprobar un idioma en el navegador**: con el juego en ese idioma, en la consola,
      `await import('./dev/i18n-check.js').then((m) => m.crawl())` recorre el inicio, Novedades, cada pantalla y pestaña
      y una partida (subida de nivel, pausa y resultados) y devuelve lo que sigue en español (en japonés, coreano y
      chino, además, cualquier palabra en letras latinas que no sea un nombre). Comprobado el 30-11-2026 en los seis.
  - En móvil (≤ 720 px) nada se sale de la pantalla, probado de 320 a 414 px: la cabecera de cada pantalla muestra solo
    «←», el título a 22 px y, si no caben, las monedas bajan a otra línea; los botones largos parten su texto; las cartas
    de la Colección se encogen (tres por fila). (Los nombres del mapa en dos líneas y la tabla de últimas partidas
    compacta, de pantallas que ya no existían, se quitaron del CSS el 02-12-2026.) Los anchos mínimos de los paneles
    van como `min(Npx, 100%)` para no pasar del ancho disponible. Por debajo de 360 px hay un bloque extra con letra algo menor.
  - El juego se llamó *Shinobi Survivors*: las claves de guardado (`shinobiSurvivors.*` en localStorage), el prefijo
    `SS1-` de los códigos de transferencia y el espacio de nombres `SS` conservan el nombre antiguo para no perder cuentas.
  - **La moneda del juego: los ShuriKoins** (18-11-2026; antes, Ryō). Su icono es un shuriken dorado de cuatro aspas
    curvas con el agujero en el centro, en pixel art (original de 1254×1254 con fondo transparente en
    `assets/ui/src/icons/shurikoin.webp`; el icono, `assets/ui/icons/shurikoin.png`, 128 px, con `tools/pack-icons.ps1`).
    Sale en todo lo que lleva la moneda: la barra superior, el botín que se recoge en partida, el contador de la partida,
    los resultados, las misiones y los logros, el Entrenamiento, los rangos y los repetidos de la Invocación. Por dentro
    todo sigue llamándose `ryo` (la clave del icono en `ART`, el objeto del suelo, `ryo` en la cuenta guardada,
    `dupeRyo`…), así las cuentas no pierden lo que tienen: solo cambian el nombre que se ve y el dibujo. Mientras carga
    la ilustración, en los lienzos se ve un shuriken dorado pixelado (`ryo` en `list` de `js/sprites/icons.js`). La
    moneda de antes (una moneda naranja con una estrella) está en `_retirado/moneda-ryo/` (su icono y, en `src/`, su
    original).
  - Iconos ilustrados de `assets/ui/icons/` (grupo `icons` de `tools/pack-icons.ps1`): la moneda (`ryo`, ver arriba), las llaves de la Tienda (`k_normal`, `k_rara`, `k_legendaria`, `k_unica`, desde el 01-12-2026: `assets/tienda/llaves/<llave>-icono.png`, ver **Tienda**), hasta el 01-12-2026 el ticket de
    invocación (`ticket`: desde el 21-11-2026, un **sobre rosa** con el símbolo de la Hoja sobre una estrella amarilla y
    nubes, en ilustración y no en pixel art; original en `Iconos menú/Icono ticket.png`, copiado en
    `assets/ui/src/icons/ticket.png`. El de antes, un pergamino con sello naranja, está en `_retirado/ticket-pergamino/`),
    el de 10 tiradas (`ticket10`: desde el 21-11-2026, el mismo sobre en **morado con los bordes dorados**, a juego con el
    botón morado de «Invocar ×10»; sale de recolorear el original con `tools/recolor-image.ps1`, primero los bordes
    lavanda a dorado, `-H0 276 -H1 308 -T0 38 -T1 46 -Sat 2.6`, y luego el rosa a morado, `-H0 309 -H1 352 -T0 268
    -T1 290`, y está en `assets/ui/src/icons/ticket10.png`; el de antes, un pergamino con sello morado, también en
    `_retirado/ticket-pergamino/`; los dos, desde el 01-12-2026, en `_retirado/invocacion/iconos/`; el pixelado del
    ticket siguió para las entradas antiguas de Novedades hasta el 02-12-2026, que pasaron a `k_normal`), el corazón del botón de Donaciones (`heart`) y los cuatro del recuadro «Tus récords»: el trofeo dorado (`i_trophy`), el
    reloj rojo (`i_clock`), la calavera (`i_skull`) y la estrella (`i_star`), en pixel art (1254×1254 y 1536×1024, con
    fondo transparente). En `js/sprites/icons.js` (`ART`) sustituyen al icono pixelado de la misma
    clave en todo el juego: en la interfaz se usa la ilustración y en los lienzos (botín de la partida) una copia
    reducida a su tamaño (`SS.Icons.get(clave, px)`). Por eso el trofeo sale también en la lista de logros (Misiones) y
    la calavera en el contador de enemigos de la partida, encima del reloj (junto al de jefes, con el trofeo).
  - **Los iconos de los menús que dibujaba Claude, con los diseños del usuario** (07-12-2026; pixel art de 1254×1254 y
    1536×1024 con un resplandor semitransparente alrededor, que `tools/pack-icons.ps1` quita: `$HALO`; originales en
    `assets/ui/src/icons/<clave>.png`, copiados de `Downloads\DISEÑOS FALTANTES\Iconos\`): el candado dorado (`i_lock`:
    los personajes que no tienes en la Colección y las técnicas sin comprar en el Entrenamiento; ahora con la clase `mic`,
    suavizado, en vez de `px`); las pestañas de Ajustes y de la pausa, el altavoz (`i_sound`), la pantalla con barras
    (`i_screen`), el mando (`i_pad`), una persona en un círculo azul (`i_access`, Accesibilidad: hasta ese día, el globo
    `i_globe`), la «i» (`i_info`, Acerca de) y el pergamino (`i_scroll`, Partida); el álbum morado (`i_album`: la pestaña
    «Todos» de la Colección y de la Tienda); el pergamino con sello rojo (`i_mission`: Shizune en Misiones); el luchador
    en guardia (`i_ninja`: la pestaña Grupo de Récords); el Rinnegan (`i_vital`: Puntos Vitales en el Entrenamiento;
    antes, `p_sharingan`) y el dado (`i_dice`: Estrategia Nara); el rayo (`i_bolt`: el resumen de la partida) y el
    engranaje (`i_gear`), los dos también en Novedades. Sus pixelados de antes siguen en `list` (solo se verían en un
    lienzo mientras carga la imagen). Con ellos, la flecha del borde de la pantalla que señala la grieta (blanca) y,
    teñida de su color, las llaves del suelo y a Shenlong (ver **Grietas dimensionales**). Entrada de Novedades: «Iconos nuevos en los menús» (traducida: `tools/i18n/<idioma>.part139.json`).
  - El menú principal usa iconos ilustrados (`assets/ui/menu/<clave>.png`: play, collection, train, shop, missions,
    records y settings; shop, la caja legendaria de Naruto, desde el 01-12-2026: antes, gacha, la máquina de bolas de
    la Invocación, hoy en `_retirado/invocacion/iconos/`).
  - **Orbe de experiencia** (lo que sueltan los enemigos y los cofres): pixel art de PixelLab (16-11-2026; original
    en `PERSONAJES/ELEMENTOS/EXPERIENCE ORB/`, copiado en `assets/pickups/src/orbe/`): una esfera **azul celeste** en
    remolino, con un anillo y destellos, que **gira sobre sí misma** y sube y baja en bucle (10 fps, cada uno desde un
    fotograma al azar para que no giren todos a la vez) hasta que se recoge. La exportación trae la animación en las 8
    direcciones; se usa la de frente (`south`, la más luminosa, con el núcleo brillante y el anillo por delante). El
    original es verde: se pasa a azul celeste al hacer su tira (`assets/pickups/xp.png`, 9 celdas de 128×128) con
    `tools/pack-strip.ps1 ... -HueMap '65,175,188,206'` (los verdes, de 65° a 175°, pasan a azules de 188° a 206°: lo
    claro, celeste; lo oscuro, azul; la luminosidad de cada píxel no cambia). Hasta el 21-11-2026 era amarilla
    (`-HueMap '65,175,58,28'`; la tira y su icono, en `_retirado/orbe-xp-amarillo/`). Se dibuja con los píxeles
    nítidos (`FX.pixCell`). Para que resalte (desde el 21-11-2026), un **halo azul celeste que late** (un círculo
    difuminado que suma luz, `orbHalo`, algo mayor que la esfera) y, cada 2,2 s (`glint`), un **destello** en forma de
    estrella blanca arriba a la derecha de la esfera, como los ShuriKoins (cada orbe a su ritmo). `assets/pickups/xp-icono.png` (su primer fotograma) es su icono en Novedades. Es el mismo para todos los valores; solo cambia el tamaño de la esfera según lo que vale:
    7 px del juego (1), 8 (5), 10 (25) y 12 (100 o más), con el anillo algo más ancho. Se ajusta en `XP_ORB`, al
    principio de `js/game.js`. Mientras carga la imagen se ven los pergaminos de colores de antes (iconos `xp1`…`xp4`).
    El orbe anterior (ilustrado, en una cuadrícula de 5 × 2) está en `_retirado/orbe-xp-ilustrado/`.
  - **ShuriKoins del suelo** (21-11-2026; lo que sueltan los enemigos, los cofres y los jefes): el shuriken dorado de su
    icono (`assets/ui/icons/shurikoin.png`, 128 px) dibujado **directamente a su tamaño en pantalla** con los píxeles
    nítidos (`FX.pixCell`, como el orbe), en vez del icono de 16 px ampliado, que se veía borroso; y **más pequeño**: 11
    px del juego (antes, 16), 13 las bolsas de 20 o más. Para que resalte, un **halo dorado que late** (un círculo
    difuminado que suma luz, `coinHalo`) y, cada 1,6 s, un **destello** en forma de estrella blanca arriba a la derecha
    que crece y se apaga (cada moneda a su ritmo). Se ajusta en `COIN`, al principio de `js/game.js`. Mientras carga la
    imagen, el icono de antes.
  - **Ramen Ichiraku, Imán y Sello explosivo gigante** (21-11-2026; los objetos que sueltan los cofres y algunos
    enemigos): pixel art de ChatGPT (originales en `assets/pickups/src/`: `ramen.webp`, `iman.webp` y `sello.webp`, de
    1536×1024 con fondo blanco) pasado a sus píxeles de verdad con `tools/pack-pixel.ps1`: el **ramen**, un cuenco
    blanco con la greca roja, fideos levantados con palillos, alga, naruto y huevo (`-Per 21.5`, 43×42 en una celda de
    45); el **Imán**, un imán de herradura rojo con los polos plateados (`-Per 21.5`, 42×41 en una celda de 44); y el
    **sello**, una etiqueta de papel con borde rojo, el kanji 爆 («explosión») y un cordón rojo (`-Per 13`, más fino
    para que se lea el kanji: 72×76 en una celda de 78). Cada uno es un dibujo quieto en `assets/pickups/ramen.png`,
    `iman.png` y `sello.png`, dibujado nítido (`FX.pixCell`) a 18, 16 y 19 px del juego y meciéndose como los demás
    objetos; se ajusta en `ITEM_ART`, al principio de `js/game.js`. Su versión de 128 px (`-icono.png`) es el icono de
    Novedades, y la del ramen, también el de la carta de ramen del botín (`ART.ramen` en `js/sprites/icons.js`); la
    del sello (`sello-icono.png`), que no usaba nada, se quitó el 02-12-2026.
    Mientras cargan, sus iconos pixelados de antes (`ramen`, `p_byakugan`, `i_bomb`, dibujados por código en
    `js/sprites/icons.js`), y el ramen con su vapor. **El Byakugan pasa a llamarse Imán** (en el código sigue siendo
    el objeto `magnet`): al cogerlo, toda la experiencia y los ShuriKoins del suelo vuelan hacia ti, con el aviso
    «¡Imán: todo viene hacia ti!» en rojo (antes, «Byakugan: ¡lo ves todo!»).
  - **Iconos de los tipos** (`assets/ui/tipos/<id>.png`, grupo `tipos` de `tools/pack-icons.ps1`, desde el
    08-12-2026): los 11 del usuario; ver **Tabla de tipos**.
  - **Emblemas de los animes** (`assets/ui/anime/<clave>.png`, grupo `anime` de `tools/pack-icons.ps1`, también en
    `ART`): Naruto, la bandana ninja de Konoha con dos kunai, un shuriken y remolinos de chakra naranja (`a_naruto`,
    1254×1254 px; la primera versión, solo la cinta, está en `_retirado/emblema-naruto-cinta/`); One Piece, la bandera de los Sombrero de Paja con borde
    azul (`a_onepiece`); Dragon Ball, el kanji Kame con la bola de 4 estrellas y la nube Kinton (`a_dragonball`);
    Jujutsu Kaisen, el Reino Prisión con sus ojos rojos entre llamas moradas (`a_jjk`); Black Clover, el grimorio del
    trébol de cinco hojas en negro y oro (`a_blackclover`), y Hunter x Hunter, el logo con la caña de Gon, la licencia de
    cazador y los naipes de Hisoka (`a_hxh`). Salen en `icon` de `SS.ANIMES` (`js/data/characters.js`): en las pestañas
    de la Colección y de la Invocación, en la cabecera de la Colección, en el aviso de «Próximamente» y en el banner de
    un anime sin ilustraciones (dibujado a 64 px). Las ilustraciones vinieron ya con fondo transparente (1536×1024 px,
    la de Naruto 1254×1254) y están tal cual en `assets/ui/src/anime/`. Antes Naruto usaba `c_konoha` (la hoja de la
    aldea, que siguió como emblema de los de Konoha y en algunas novedades hasta que se quitó el 02-12-2026 con los
    demás iconos de clan) y los demás, emblemas pixelados de 32 px que siguen en
    `js/sprites/icons.js` solo para los lienzos, hasta que carga la ilustración.
  - El resto de la interfaz sigue con los iconos pixelados de `js/sprites/icons.js`.
  - Los animes sin personajes aparecen como «Próximamente» en la Colección y la Invocación. Si una cuenta no tuviera
    personajes, Jugar no deja empezar y el marco del protagonista se queda vacío (su placa «Sin personajes ·
    Próximamente» se quitó el 02-12-2026).
- Sin territorios desde el 29-11-2026 (ver **La partida**; eran 6: Konoha, País de las Olas, Sunagakure, Valle del Fin,
  Amegakure y la Cuarta Gran Guerra, en `_retirado/territorios/`). Las partidas se juegan en los terrenos de la partida
  (ver **La partida** y **Terreno de los mapas**): desde el 02-12-2026, todos con el mismo terreno generado (suelo de dos
  materiales con la paleta de cada uno, mesetas, charcos de agua, lava y electricidad, y elementos pequeños que se
  rompen). Su suelo, desde el 19-11-2026, es pixel art generado por código, y sus
  objetos, los elementos de pixel art de cada mapa (ver **Suelo en pixel art** y **Elementos de los mapas**).
  - Escenarios de pixel art: `js/world.js` solo dibuja ya los 7 terrenos de pixel art (los 6 de la partida y el
    Coliseo Final). La aldea de Konoha (manzanas de casas con la residencia del Hokage), que fue el fondo animado del
    menú, siguió en `js/world.js` para `dev/world.html` hasta que se quitó el 02-12-2026 (copia en
    `_retirado/limpieza-2026-12-02/`). Los de los demás territorios y las arenas de las grietas se retiraron antes
    (`_retirado/terrenos/js/world.js`).
- Mecánicas de partida listas para los nuevos personajes (`js/game.js`): movimiento con colisiones (el Kawarimi se quitó el 20-11-2026), partida por tiempo con jefe final, subida de nivel con pasivas, cofres con botín, grietas dimensionales (solo se abren las que tienen jefe) y habilidades especiales de los jefes (antes, reliquias).
  - Los enemigos son los personajes (ver **Enemigos**, en **La partida**: IA `foe` y `foeAI`, dibujados por `drawEnemy`). De jefes, los de las grietas (uno al azar en cada una), con su hoja de animación (`drawBoss`), sus patrones, sus avisos en el suelo (`drawTele`) y sus proyectiles (`drawEProj`). (La IA de los esbirros de `SS.ENEMIES`, el definitivo, `ult`, y los ataques básicos automáticos del jugador, `attacks` y `PLAYER_MELEE`, se quitaron el 02-12-2026.)
  - Caminar al avanzar despacio (joystick poco inclinado o un charco de agua), si el personaje tiene la animación `walk`.
  - La partida se dibuja a la resolución real de la pantalla: el pixel art se amplía nítido (ver **Pixel art en pantalla**) y caben ilustraciones en alta resolución.
    El lienzo ocupa exactamente sus píxeles reales (`resize`: en CSS mide `rs / devicePixelRatio` por píxel del juego), así
    que el navegador no lo reescala; antes, con pantallas al 125 % o 150 %, lo que se movía temblaba y se veía borroso.
    Solo en pantallas enormes (más de ~5 millones de píxeles) baja la resolución interna y se amplía con suavizado.
  - Sin desenfoque de movimiento: el Kawarimi no deja estela de copias y los tickets atraídos no dejan copia detrás. Y el
    personaje ya no tiembla respecto al suelo al moverse (se veía doble, como desenfocado): la cámara se dibuja con
    precisión de píxel real (la parte entera en px del juego y el resto moviendo el lienzo en píxeles de la pantalla), así
    que el mundo se desplaza tan suave como el personaje. La cámara le sigue igual a cualquier ritmo de fotogramas.
  - Fluidez y sin tirones (`render` en `js/game.js`, `drawGround` y `drawProp` en `js/world.js`):
    - El suelo y los objetos del terreno, en pixel art desde el 19-11-2026 (ver **Suelo en pixel art** y **Elementos de los
      mapas**, en **Terreno de los mapas**), se amplían sin suavizar. Antes, los objetos ilustrados se reducían una sola
      vez a la resolución de la pantalla y se pintaban tal cual (y antes aún, se reescalaban en cada fotograma); esa
      rama suavizada (`scaledSprite`) se quitó el 02-12-2026: todos tienen ya su dibujo de pixel art. El lienzo es opaco.
    - Cada sector de suelo se pinta píxel a píxel en un `ImageData`: desde el dibujo de las referencias (02-12-2026, a 1
      px del juego por píxel), ~5 ms de media (~9 ms el 5 % más lento, con mesetas y charcos), y desde que el mundo es
      cuadrado (esa noche: mesetas de bloques y charcos de rectángulos), ~3,4 ms (~7 ms); con el primer dibujo
      generado de esa mañana (a 0,5 px), ~10 ms y ~14-16 ms con mesetas o charcos. Construir el sector (sus elementos y sus
      casillas de meseta y de charco), ~1-2 ms. Hasta ese
      día (medido en el mismo equipo y a la vez, con la copia de _retirado/terreno-antes-de-mapas-procedurales/), ~10-11
      ms los de dos materiales (Bosque, Namek) y 5-8 ms los de un solo suelo o la ciudad (en notas más antiguas, de 2 a
      6 ms); antes, con texturas JPG copiadas a un lienzo (`texCanvas`, ya retirado), de 0,3
      a 3 ms más el trabajo de la tarjeta gráfica, y al principio, rellenando con la imagen JPG, unos 10 ms.
    - Los sectores de suelo nuevos se pintan con un presupuesto por fotograma (4 ms; al menos uno si hace falta, los demás
      en los siguientes) y los de alrededor, uno de cada dos fotogramas si sobra tiempo.
    - En los 30 s antes de cada cambio de terreno (y mientras hay una grieta abierta) se preparan las texturas de pixel
      art (de 3 a 11 ms cada una) y los dibujos del terreno que viene, uno por paso (`warmNext`); el resto del tiempo, los
      del terreno actual.
    - El difuminado del cambio de terreno se hace a media resolución.
    - Medido (sin contar el primer fotograma de la partida): caminando, ningún fotograma pasa de 7 ms de trabajo; en el
      cambio de terreno, uno de 12 ms y el resto, de menos de 4. Con el suelo en pixel art (19-11-2026, 600 fotogramas
      caminando por cada terreno): la mitad, por debajo de 0,2 ms; el 95 %, por debajo de 6 ms; el peor, 10 ms (el de un
      sector nuevo de césped y llano); ninguno de más de 16 ms.
  - Temblor de cámara suave: los `shake` (de los efectos, los jefes, la bomba…) se aplican al 10 % (`SHAKE` en `js/game.js`),
    en píxeles reales de la pantalla, sin pasar de 1 px del juego. El suelo se dibuja con 1 px de margen para que no asome el borde.
- 8 mejoras de subida de nivel acumulables, cada una hasta su nivel máximo (de 10 a 50; ninguna sin límite: perfiles de
  mejora en `js/data/jutsus.js`: ver **Perfiles de mejora**), entrenamiento con ShuriKoins (de cada personaje, con su
  técnica inicial) y rangos por personaje (Estudiante → Kage).
- Colección por anime, con pestañas: Todos, Naruto, One Piece, Dragon Ball, Jujutsu Kaisen, Black Clover y Hunter x
  Hunter (estos tres últimos, de momento, «Próximamente»; Black Clover y Hunter x Hunter se añadieron a `SS.ANIMES`
  con sus emblemas, y salen también como banners desactivados en la Invocación). Dragon Ball tiene ya sus primeros 11
  (ver **Dragon Ball: Goku, Vegeta…**).
  - Filtros por rareza (Común, Raro, Épico, Legendario y Único, combinables), Favoritos, Conseguidos y Faltan por conseguir, más un buscador por nombre.
  - Ordenar por rareza o por nombre; marcar favoritos con la estrella.
  - Cada personaje muestra su foto (si la tiene), su ilustración o, sin ninguna, un icono neutro (`noArt()`, con
    `i_user`; hasta el 02-12-2026, el emblema de su clan).
  - **Rediseño del 17-11-2026** (`SCREENS.collection` y sus funciones `col…` en `js/ui.js`; CSS en «Colección
    (rediseño…)» de `css/style.css`), para encontrar y ver a los personajes más fácilmente. Antes, la rejilla quedaba
    abajo, bajo la ficha y las técnicas, y había que deslizar para llegar a ella.
    - **Arriba** (`.cx-top`), las pestañas por anime en una sola fila, con lo conseguido debajo de cada nombre. Si no
      caben, se deslizan de lado (también con la rueda del ratón) y se difuminan por la derecha.
    - Debajo de las pestañas, una **barra** (`.cx-bar`) con:
      - el buscador, con lupa y ✕ para borrar (Esc también borra);
      - el orden (Rareza ↑/↓, Nombre A-Z/Z-A) y el progreso de la sección (8/40 · 20 % y su barra);
      - los filtros de rareza, cada uno con su color;
      - Favoritos, Conseguidos y Faltan, cuántos se ven («3 de 40») y «Quitar filtros».
    - Escribir o cambiar un filtro solo redibuja la rejilla: el buscador no pierde el foco.
    - **Debajo, la rejilla** (`.cx-list`), lo principal. Va agrupada por rareza, con «Común 3/4»… y una raya de su
      color, y **a su derecha, la ficha** del personaje que se ve (`.cx-detail`). La ficha lleva su animación, nombre,
      rareza, tipo y anime, descripción, el botón Seleccionar (o «En uso»), las estadísticas en casillas, el rango
      con 5 rombos y Ascender, y sus técnicas. Si falta, de qué cajas de la Tienda sale y su probabilidad en cada una, con «Ir a la Tienda» (hasta el 01-12-2026, la Invocación).
    - **Según el sitio** (`fitCol()`):
      - Con el panel de 640 px de ancho o más y alto para una fila de tarjetas entera (`.fit`), la Colección mide lo que
        le queda al panel. La barra se queda arriba, la rejilla y la ficha se deslizan cada una por su lado y la
        cabecera de cada rareza se queda fija arriba. Es lo que se ve a 1920×1080, 1920×950, 2560×1440 y 1280×720.
      - Ancho pero bajo (`.stick`, 1366×657 y 1280×520): se desliza el panel entero y la ficha se queda a la vista a la
        derecha, bajo la cabecera.
      - Estrecho (1100×600, 1024×768) o en móvil: una columna, con la ficha encima.
      - La ficha mide de 240 a 340 px (el 32 %).
    - Al entrar, la rejilla se desliza hasta la tarjeta del personaje que se ve; al redibujar la misma sección (p. ej.
      tras ascender), cada columna sigue por donde iba.
    - **Tarjetas** (`.ccard`): la foto en su marco, con el color de su rareza en una franja arriba, el borde y un
      brillo al fondo. Llevan el nombre, las estrellas de rango, «EN USO» o el candado arriba a la izquierda y la
      estrella de favorito arriba a la derecha. Las que faltan van en silueta. Al pasar el ratón la tarjeta se marca con
      el borde de su color, sin moverse (antes subía 4 px con un brillo; ver **Colección en pixel art**).
    - **Clic en una tarjeta**: muestra su ficha, ya en su sitio (antes entraba de abajo arriba por partes), sin redibujar
      la rejilla. En una columna, se va a la ficha de golpe.
    - **Botón al pasar el ratón** (`.cc-act`): aparece encima de la tarjeta, al pie de la foto, sin tapar al personaje
      (antes subía con un rebote, lo cruzaba un destello y un velo oscuro cubría la parte de abajo de la foto).
      En tarjetas estrechas (foto de menos de 112 px: en móvil, tres por fila) lleva menos relleno y dice **«Elegir»**
      en vez de «Seleccionar» (consulta de contenedor sobre `.cc-art`); en pantallas de menos de 360 px van dos
      tarjetas por fila. Hasta el 02-12-2026 era igual en todas y en móvil no cabía: se salía de la foto y se cortaba
      («Seleccionar», 103 px en una foto de 84).
      - **Seleccionar** pone el personaje en uso: cambian su tarjeta, la del que estaba, la ficha y el protagonista de
        la pantalla principal, sin redibujar la rejilla.
      - En el que está en uso pone «En uso» (verde; hasta el 19-11-2026, «✓ En uso», con un tick delante: ahora solo
        el texto, aquí y en la ficha). En los que faltan, **Invocar**, que lleva a su banner.
      - Con el teclado (Tab), igual al enfocar la tarjeta.
      - En pantallas táctiles sale en la tarjeta tocada, no al rozarla, así que tocar no pone a nadie en uso por
        error.
    - Comprobado en el navegador de 1920×1080 a 1024×768 y en móvil (375×812: tres tarjetas por fila de 100 px, sin
      desbordar a lo ancho).
  - **Colección en pixel art y más fluida** (18-11-2026). La misma Colección, con los mismos elementos en el mismo sitio
    y del mismo tamaño, con otro acabado y sin más animaciones que las de los personajes:
    - **Lo que se mueve**: solo los personajes. La foto de cada tarjeta gira al pasar el ratón por encima (o al
      enfocarla con el teclado) y la ficha reproduce las animaciones del personaje elegido. El protagonista del menú de
      la izquierda también sigue animado, con el pulso de su rareza en su caja (ver **Marcos que laten**). Las tarjetas y
      la ficha no llevan pulso.
    - **Lo que ya no se mueve**: el fondo animado del menú (se queda en su último fotograma mientras la Colección está
      abierta: `bgHold` en `js/ui.js`, y solo se repinta si cambia el tamaño de la ventana), la tarjeta que subía al
      pasar el ratón, el botón que salía con rebote y su destello, el velo que se fundía, la ficha que entraba por
      partes, el latido del marco de la ficha, las pestañas y filtros que subían un poco, todos los fundidos (una regla
      quita las transiciones y animaciones de CSS de toda la pantalla) y, mientras, el latido del marco del
      protagonista y el del botón de Donaciones (en pausa: `body.col-open`).
    - **Pixel art** (`#screen.scr-col` en `css/style.css`; la clase la pone `colMode` de `js/ui.js` al abrir la
      Colección y la quita al salir: las demás pantallas siguen igual):
      - esquinas rectas en paneles, pestañas, filtros, tarjetas, botones y casillas;
      - colores lisos con biseles de 2 o 3 px (luz arriba, sombra abajo) en vez de degradados;
      - sombras escalonadas sin difuminar, y sin resplandores difuminados (el texto Celestial y la estrella de favorito
        llevan sombra de 1 px);
      - el panel, opaco con una trama de puntos de 2 px, sin desenfocar el fondo;
      - las tarjetas con una franja de «suelo» bajo la foto, y sin velo al pasar el ratón (el velo oscuro de abajo, que
        pasó a ser una trama de puntos, tapaba al personaje detrás del botón: se quitó el mismo día);
      - la barra de progreso a tramos, la raya de cada rareza de puntos y el fundido de las pestañas a escalones;
      - los rombos (filtros de rareza y rangos de la ficha) dibujados píxel a píxel con dos capas (borde y relleno), del
        mismo tamaño que se veían los cuadrados girados de antes.
    - **Rapidez**:
      - el desenfoque en tiempo real del fondo animado era lo que más costaba a la tarjeta gráfica, y ya no está;
      - las fotos de las tarjetas ya no se miden en cada fotograma: su tamaño se mide una vez y otra solo si puede haber
        cambiado (`photoEpoch`, al cambiar el tamaño de la ventana o en `fitCol`), y la tarjeta bajo el ratón se sabe
        por eventos (`photoHov`), no preguntando a cada una;
      - medido con la Colección abierta: de 39 medidas de la página por fotograma (unos 2 ms) a 2 (los dos personajes
        animados), sin animaciones de CSS en marcha, sin desenfoque y con el fondo quieto. En el inicio y en las demás
        pantallas, el fondo sigue moviéndose como antes.
    - Comprobado en el navegador a 1600×900 (dos columnas), 1100×700 (una columna) y en móvil (375×812, sin desbordar).
- **Celestial pasa a llamarse Único** (30-11-2026), y su color, a **rojo ennegrecido**. Es la rareza más alta (4):
  14 personajes: Naruto, Pain, Itachi, Minato, Hashirama y Madara (Naruto), Luffy, Roger y Shanks (One Piece), Goku y
  Vegeta (Dragon Ball) y Yuji, Sukuna y Gojo (Jujutsu Kaisen).
  - `SS.RARITY[4]` (`js/data/characters.js`): `name: 'Único'`, `color: '#8e0e14'` (rojo ennegrecido) y
    `text: '#e0383e'`: el color de sus **letras**, algo más claro, porque
    el rojo oscuro no se lee sobre el fondo morado (`SS.rarityText(r)`; en la animación de la Invocación, `R.text ||
    R.color` en el nombre de la rareza y en los nombres de los resultados ×10). Su `glow` (`#4a0509`, que teñía el
    fondo de su placa en la Invocación) se quitó de todas las rarezas el 02-12-2026.
  - En `css/style.css`: `--r4: #8e0e14` (marcos, bordes, tarjetas, rombos, filtros, el pulso del protagonista…) y
    `--r4t: #e0383e` (sus letras: `.rtext`, la etiqueta de la ficha `.rtag`). En los filtros de la Colección, «Único»
    elegido lleva el fondo rojo oscuro con las letras y el rombo claros. El pulso del protagonista sube a `--pa: 2.2`
    (el rojo ennegrecido, a tope: con el del blanco apenas se veía).
  - **Placa de la Invocación** (hasta el 01-12-2026, cuando se quitó la Invocación: hoy, la placa y su herramienta están
    en `_retirado/invocacion/`; en la Tienda, el color de Único es el de la caja única y su llave): `assets/gacha/unico.png`, hecha con `tools/make-unico-badge.ps1` a partir de la blanca
    de Celestial (`_retirado/celestial-blanco/`): la pasa a rojo ennegrecido por su luminosidad (un mapa de degradado),
    le pinta encima un cartel nuevo del mismo tamaño (que tapa «CELESTIAL») y escribe **ÚNICO** en letras de cómic
    (Segoe UI Black inclinada, relleno de rojo claro a rojo oscuro, relieve y contorno negro), todo en la rejilla del
    pixel art (8 px). Si llega una placa dibujada («ÚNICO» en `Animaciones Invocación/`), basta con ponerla en su lugar.
  - **Textos**: Novedades («como Único», «(Únicos)», «los Únicos desde el 8»…; la de la animación de invocación dice
    «Único en rojo ennegrecido»; «Torre Celestial», el lugar de Hunter x Hunter, no cambia), comentarios del código y
    traducciones: inglés y francés «Unique», portugués «Único», japonés «ユニーク», coreano «유니크» y chino «独特»
    («唯一» se leía como «el único»).
  - Comprobado en el navegador: el protagonista (Naruto) con su marco rojo ennegrecido y «Único», la Colección (filtro,
    cabecera, tarjetas y ficha) y una invocación Única forzada (placa, rayos y el nombre de la rareza).
- **Color de Celestial** (17-11-2026): **blanco**. Hasta entonces era cian (#7ff0ff). Ese mismo día fue unas horas
  blanco con amarillo y dorado de secundario y luego se dejó solo blanco.
  - En `css/style.css`, `--r4` es #ffffff, y todo lo que usa el color de la rareza (`--rc`) sale blanco:
    - las tarjetas de la Colección y su franja;
    - el filtro, la etiqueta de la ficha y la raya de la cabecera del grupo.
    Las demás rarezas no cambian.
  - Su texto («Celestial», en la placa del protagonista, la ficha, las cabeceras…) va blanco con un resplandor blanco,
    para no confundirse con el texto normal, que es crema.
  - Los marcos Celestiales (protagonista, ficha, resultados ×10) tienen borde blanco y laten en blanco, como todos los
    marcos con el color de su rareza (ver **Marcos que laten**).
  - En `SS.RARITY` (`js/data/characters.js`): `color: '#ffffff'` y `glow: '#a9a6b8'`, un gris plateado que teñía el
    fondo de su placa en la Invocación (`glow` se quitó el 02-12-2026). Los rayos, ondas y destellos de la Invocación
    salen blancos.
  - La **placa de Celestial** de la Invocación era blanca con detalles azules; se le quitó el color a sus azules y
    lavandas (tonos de 140° a 320°, saturación a 0) y quedó en blanco y gris plata.
    - Lo hizo `tools/recolor-image.ps1 -H0 140 -H1 320 -Sat 0`, que lee cualquier formato que lea Windows (también
      WebP), cambia el tono y la saturación de una franja de colores y escribe PNG.
    - Fue `assets/gacha/celestial.png` (hasta el 30-11-2026, cuando Celestial pasó a ser Único: hoy está en
      `_retirado/celestial-blanco/`). La azul está en `_retirado/celestial-azul/` y la dorada de esas horas, en
      `_retirado/celestial-oro/`.
    - La de pixel art (19-11-2026) también llegó blanca con detalles azules y se le quitó el color igual
      (`-H0 140 -H1 320 -Sat 0`); la azul, en `assets/gacha/src/celestial.png`.
  - Comprobado en el navegador: Colección con el filtro Celestial, protagonista Celestial y una invocación Celestial
    forzada (placa, rayos y destellos).
- **Fondo animado del protagonista** (01-12-2026, a petición del usuario: en lugar del pulso de abajo, «más diferente y
  espectacular, pero no demasiado cargante»). Solo la caja del personaje de la pantalla de inicio (la Colección se queda
  igual), detrás del personaje y del color de su rareza (`--fx`: el de siempre; en Único, el rojo de sus letras, `--r4t`,
  porque el ennegrecido apenas brilla sobre el morado). Son capas de `heroFx` (`js/ui.js`), con sus estilos en «Fondo
  animado del protagonista» (`css/style.css`):
  - (Ese mismo día llevó también **rayos** que giraban muy despacio detrás de él, una vuelta en 48 s, `.hc-rays`: al
    usuario no le gustaron y se quitaron; el resto se quedó.)
  - Un **aura** redonda detrás de él que respira: crece y se apaga un poco cada 4 s (`.hc-aura`).
  - Un **óvalo de luz a sus pies** (`.hc-floor`, a la altura de los pies, por encima de la placa del nombre) del que
    salen **ondas**, una cada 1,8 s (`.hc-ring`).
  - **Chispas** cuadradas de píxeles que suben desde el suelo y se desvanecen, cada una a su ritmo y algo ladeada
    (`.hc-sp`): **6 en Común y 2 más por rareza** (14 en Único), así las más raras lucen más. Sus sitios y ritmos son
    fijos (sin azar): la caja se ve igual cada vez.
  - `--fa` sube la fuerza de los colores que se ven menos sobre el morado (×1,25 el verde, ×1,5 el azul y el morado,
    ×1,3 el rojo de Único; el dorado, ×1), como hacía `--pa` con el pulso.
  - Todo se mueve solo con tamaño, posición y transparencia: la tarjeta gráfica lo hace sin volver a pintar nada.
  - No se para con «reducir movimiento» del sistema (en el equipo del usuario está activado y el resto del juego
    tampoco lo sigue): por eso mismo se quitó también ese día de los rayos de la apertura y de las cajas que flotan de
    la Tienda, que se quedaban quietos.
- **Marcos que laten** (17-11-2026; desde el 01-12-2026, en su lugar, el fondo animado de arriba): todos los marcos de
  personaje laten con el color de su rareza, cada uno el suyo:
  verde Común, azul Raro, morado Épico, amarillo Legendario y blanco Celestial. Antes solo latían los Celestiales.
  - **Solo el pulso del protagonista** (del 18-11 al 01-12-2026): con toda la web en pixel art se quitaron los latidos, y el
    mismo día volvió **solo a la caja del personaje de la pantalla de inicio**, por dentro, con el color de su rareza
    (`--rc`): **blanco** Celestial, **dorado** Legendario, **morado** Épico, **azul** Raro y **verde** Común. Crece y
    mengua cada **2 s**, también con la Colección abierta (la caja sigue a la vista a su izquierda).
    - **Todas las rarezas laten igual** (18-11-2026): las mismas medidas y el mismo tiempo, y además **la misma
      intensidad y distancia a la vista**, con el Celestial de referencia, y cada una **con su color de siempre**
      (`--rc`): verde Común, azul Raro, morado Épico, dorado Legendario y blanco Celestial. Con la misma opacidad, el
      blanco se veía fuerte y hondo, el dorado algo menos, y el morado, el azul y el verde apenas asomaban en el borde
      (un color oscuro brilla poco sobre el fondo morado). Ahora `--pa` sube la opacidad de cada color hasta que se
      distingue del fondo de su caja lo mismo que el blanco (la misma diferencia de color percibida, en OKLab, igual con
      poca o mucha opacidad): ×1,33 el verde, ×1,77 el azul, ×1,85 el morado y ×1,15 el dorado, sin pasar del 100 %.
      (Unos minutos fue con los colores aclarados a la misma luminosidad que el blanco, pero el azul y el morado
      quedaban casi pastel.)
    - Por dentro del recuadro: entra desde el borde hacia el personaje (que se dibuja encima) y no sale fuera.
    - Dos capas fijas, debajo del personaje: `::before`, un resplandor pequeño pegado al borde (10 px de difuminado al
      45 % del color, que se recoge 11 px, más 30 px al 15 % recogido 9 px) que está siempre, y `::after`, uno grande y
      hondo (28 px al 90 % recogido 7 px, y 60 px al 40 % recogido 1 px) que aparece y se apaga (`pxPulse`); los
      porcentajes, del Celestial (en las demás, por `--pa`). Así parece
      que crece y mengua, y solo cambia la transparencia de una capa: la tarjeta gráfica lo hace sin volver a pintar nada.
    - En «Pulso del protagonista», en «PIXEL ART EN TODA LA WEB» de `css/style.css`.
    - Se ha ido estrechando bajando la extensión de cada capa, 4, 4 y 5 px: ese mismo día fue primero cada 2,6 s y
      13 px más ancho, luego cada 2 s y 9 y 5 px más ancho. Antes aún, cada 1,6 s, primero por fuera del recuadro y luego por
      dentro, animando el tamaño de la sombra (`--pulse`). Unas horas
      estuvo también en las tarjetas y la ficha de la Colección y en los resultados ×10. La Colección vuelve a no tener
      ninguna animación aparte de los personajes.
  - Cómo era hasta entonces (antes del pixel art; sus reglas, `rarPulse`, `--pulse`, `--glow`, `cdIn` y `celestial`,
    tapadas desde el 18-11-2026, se quitaron de `css/style.css` el 02-12-2026):
  - Es un resplandor por fuera y por dentro que crece y mengua cada 1,6 s: de 5 a 18 px y del 55 al 100 % del color.
  - Cómo funciona (`css/style.css`, junto a las rarezas):
    - `--pulse` va de 0 a 1 y vuelta con `@keyframes rarPulse`. Está registrado con `@property` para que el navegador
      pueda animarlo.
    - `--glow` es el resplandor, calculado con `--pulse` y el color de la rareza (`--rc`).
    - Cada marco lo suma a su propia sombra. El del protagonista conserva así su contorno oscuro y su sombra
      escalonada, que el latido de antes tapaba.
  - En la ficha de la Colección, el marco entra con la animación de la ficha (`cdIn`) y además late: las dos van
    juntas, porque si no, una sustituía a la otra.
  - `@keyframes celestial` (resplandor blanco) quedó para la mejora que evolucionaba al subir de nivel (se quitó con
    las evoluciones el 02-12-2026).
  - No se paran aunque el sistema tenga activado «reducir animaciones»: el navegador de este equipo lo tiene, y así
    no se verían ni el latido ni el rebote del botón Seleccionar de la Colección. El resto del juego tampoco lo tiene
    en cuenta.
  - Comprobado en el navegador: el del protagonista (Sakura, verde) y el de la ficha (Krilin, azul; Gojo, blanco)
    laten, también al cambiar de personaje en la ficha.
- **Rapidez de la web** (17-11-2026): la web responde y arranca más rápido sin que cambie nada de lo que se ve.
  Medido en el navegador a 1920×1080, mediana de 5 a 7 veces:
  - **Arranque** (en este equipo, con `serve.ps1`):
    - el menú salía a los 457 ms, tras descargar 14,3 MB en 238 archivos; ahora sale a los 324 ms;
    - el evento `load` de la página pasa de 516 a 143 ms.
    - Antes se esperaba a todo el terreno ilustrado de todos los escenarios (unos 13 MB).
    - Ahora `js/terrain.js` crea sus imágenes sin pedirlas (`_src`). `boot()` elige ya el terreno del fondo, pide y
      espera solo sus imágenes (`SS.Terrain.load([id])`) y pide las demás justo después, con el menú ya a la vista.
    - La flecha de las grietas (`assets/fx/flecha.webp`, 0,5 MB) también se pide después (`SS.FX.preload`).
    - Para que nunca se dibuje un terreno sin sus imágenes (sus sectores de suelo y sus objetos reducidos se guardarían
      en blanco):
      - `SS.Terrain.ready(id)` y `loaded()` dicen si ya están;
      - el fondo no cambia a un terreno ni prepara sus dibujos hasta que lo están (`terrReady`, en `bgSwap` y
        `bgWarmTerrain`);
      - la partida espera a todos (`startGame`, como ya esperaba la hoja del personaje, con el aviso «Preparando el
        mundo…»), aunque en la práctica ya están al pulsar Jugar.
    - No se espera a `img.decode()`: Chrome solo la resuelve al pintar un fotograma, y en una pestaña en segundo plano
      el arranque se quedaba parado.
    - El primer fotograma del fondo (pinta de golpe todo el suelo a la vista: de 40 a 90 ms) se hace aún con la
      pantalla de carga, así el menú no da un tirón nada más salir.
  - **Abrir pantallas y tocar botones** (lo que tarda el navegador, código y colocación incluidos):

    | Acción | Antes | Ahora |
    | --- | --- | --- |
    | Volver al inicio | 6,6 ms | 2,7 ms |
    | Abrir la Colección | 48 ms (máximo 88) | 12 ms (máximo 26) |
    | Cambiar de pestaña de anime | 10,4 ms | 3,7 ms |
    | Ver un personaje (clic en su tarjeta) | 5,4 ms | 3,3 ms |
    | Seleccionar | 13,8 ms | 6,4 ms |
    | Abrir la Invocación | 32 ms (máximo 66) | 10 ms (máximo 13) |
    | Abrir Misiones y Ajustes | 18-19 ms | 6 ms |

    - `openScreen` quita ya el contenido de la pantalla anterior: si no, el navegador lo volvía a medir entero al
      colocar el menú y el panel (`fitHero`) y al subir el panel arriba, para tirarlo justo después.
    - La Colección apunta por dónde iba cada columna al salir de ella (`colSave`, en `colPos`). Así al volver a abrirla,
      al volver de la Invocación o tras ascender sigue donde estaba, como antes, sin necesitar la pantalla anterior.
    - La Colección se mide una sola vez (antes, tres):
      - sale ya con la colocación de la última vez (`colFit`: `.fit` / `.stick` y sus medidas);
      - `fitCol` mide primero y solo escribe lo que cambia;
      - el contador «X de Y» ya va en el HTML, y la barra solo toca lo que cambia.
      - `fitCol` no hace nada con el panel cerrado (si no, borraba `colFit` al volver al inicio).
    - El menú, los récords y la barra superior solo se rehacen si cambia algo (`setHTML`, `setText`, `setAttr` al
      principio de `js/ui.js`). Antes se rehacían en cada pantalla que se abría y en cada compra. La opción marcada del
      menú va aparte, con su clase.
  - Lo que ya iba bien y no se tocó: el fondo animado gasta 0,2-0,5 ms por fotograma (4-5 ms mientras prepara los
    personajes que van a salir, con su presupuesto de 4 ms), los recuadros animados de 0,1 a 2 ms y el guardado
    automático de cada 15 s, 0,1 ms.
- **Invocación con tickets (hasta el 01-12-2026: ver **Tienda**; todo lo suyo está en `_retirado/invocacion/`)**: un banner por anime, cada invocación daba un personaje del anime elegido. Así era:
  - La probabilidad de cada personaje depende solo de su rareza, con pesos 12,5 · 6 · 3 · 1,5 · 0,6 (de Común a Único) en `SS.GACHA.charW`, calculada dentro de cada banner.
  - Los repetidos se convierten en ShuriKoins. Los banners sin personajes aparecen como «Próximamente».
  - **Colocación de la pantalla** (como la referencia que nos pasaron, con el aspecto de siempre): arriba, las
    pestañas de los banners; debajo, dos columnas (`.gacha-layout`). **A la izquierda**, el banner, con su título, su
    frase y «Tienes X de Y» arriba a la izquierda sobre el cielo (`.gacha-head`, HTML encima del lienzo) y el reparto
    abajo; debajo, los botones **Invocar x 1** (amarillo, como todos) e **Invocar x 10** (**rojo ennegrecido**,
    `.btn.blood`, desde el 23-11-2026; antes, magenta, `.btn.purple`) en fila, del mismo ancho (`.gacha-btns`). Su
    texto (desde el 23-11-2026; `invLabel` en `js/ui.js`, el mismo en los botones de la animación): «**Invocar x 1 · 1**»
    y «**Invocar x 10 · 10**» con el **icono del ticket** en los dos (antes «Invocar ×N · N», y el ×10 con el del lote
    de 10), **centrado del todo** en los dos ejes (`.btn.g-inv`: flex centrado, en dos trozos que no se parten por
    dentro). La letra, igual en los dos: **blanca con contorno oscuro** del color de su borde (antes el amarillo la
    llevaba morada oscura). Para que quepa en una línea, su tamaño sale del ancho de la fila (`container-type` y
    `cqw`: de 14 a 22 px; 15 px a 1024×768, 14 en un móvil de 375 px), con 56 px de alto como mínimo; si aún así no
    cabe, «N + icono» baja a una segunda línea, también centrada. Debajo,
    cuántos tickets tienes (texto normal que corta entre palabras si no cabe; antes, en flex, la segunda mitad bajaba
    entera a otra línea), y después el resultado de la última ×10. **A la derecha**, un panel tan alto como la columna
    izquierda (`.gacha-odds`) con las **Probabilidades** (una fila por rareza: total de esa rareza · cuántos
    personajes tiene) y debajo las notas en lista: la probabilidad de cada personaje según su rareza, que cada banner
    es independiente, lo que da cada repetido en ShuriKoins y cómo conseguir tickets. Antes había una tabla de
    probabilidades y un panel aparte de «Repetidos» bajo el banner, con el título y los botones dentro de la imagen.
    En un panel de menos de 760 px de ancho (1280×720) y en móvil, una sola columna: las probabilidades bajan bajo los
    botones.
  - **Imagen de cada banner** (`drawBanner` de `js/ui.js`, 320 × 165 en coordenadas lógicas: más alta que antes, para
    que el texto de arriba no tape a nadie): **5 personajes de su propia colección** (`SS.gachaPool`
    del anime), **uno de cada rareza** que tenga ese banner, con el de más rareza en el centro (el más grande, 102 de
    165 de alto), los dos siguientes a sus lados (90) y los dos de menos rareza fuera (80), mirando hacia el centro.
    En Naruto, de izquierda a derecha: Raro, Legendario, Único, Épico y Común. Si un banner tiene menos de 5 rarezas, se completa con otros personajes
    distintos empezando por la segunda rareza más alta: One Piece, que solo tiene Épicos, Legendarios y Únicos,
    sale con un Único, dos Legendarios y dos Épicos. Quién sale de cada rareza se elige al azar una vez por sesión
    (`castOf`), así no cambia al invocar ni al volver al banner. Detrás de cada uno, un resplandor del color de su
    rareza y su sombra en el suelo.
    - **Máxima calidad:** el lienzo se dibuja a la resolución real de la pantalla (su tamaño en CSS ×
      `devicePixelRatio`; se redibuja con un `ResizeObserver` si cambia el ancho del panel o de la ventana), con el
      fondo en vectores, **el mismo en todos los banners** (`bannerSummon`: cielo de noche, estrellas, círculo de
      invocación y brillo de chakra, con el color del anime; Naruto, en rojo). Hasta el 23-11-2026 One Piece tenía el
      suyo, un mar al atardecer (degradados, sol, reflejo, olas, gaviotas y su bandera arriba a la derecha), que no
      encajaba con el resto: en `_retirado/banner-one-piece-atardecer/`. Los personajes se dibujan con
      `SS.Anim.draw` desde su hoja de alta resolución (el primer fotograma de reposo, reducido por mitades hasta su
      tamaño en pantalla, como en la Colección), no con el retrato de 288 px. Comprobado: lienzo de 799×412 px a
      1920×1080, 651×336 a 1280×720 y 538×277 en móvil, siempre igual a su tamaño en pantalla; el texto de arriba acaba
      antes de la cabeza del personaje más alto (a 33-44 de 165, y su cabeza empieza en 59).
    - Antes: lienzo fijo de 320×130 px ampliado (pixelado), hasta 5 personajes con retrato de los de más rareza
      (Naruto salía con cuatro Celestiales y un Legendario) dibujados con su retrato de 288 px ampliado. Está en
      `_retirado/banner-invocacion-pixel/`.
  - **Animación de invocación** (`js/gacha.js`, `SS.GachaAnim`), en tres partes por cada personaje invocado, todas
    delante del **fondo de su colección**:
    - **Fondos** (`assets/gacha/fondos/<anime>.webp`, lista en `BG`): Naruto (Konoha con el monte de los Hokage),
      One Piece (un puerto con el Thousand Sunny), Dragon Ball (Capsule Corp. y la casa de la Tortuga), Jujutsu Kaisen
      (desde el 21-11-2026: un templo de noche con su pórtico rojo, farolillos de piedra, arces rojos, la luna llena y
      un remolino de energía maldita en el cielo, con la ciudad detrás; 1672×941 como los demás), Black Clover
      (el castillo del reino del Trébol) y Hunter x Hunter (la Torre Celestial y dirigibles). Cubren toda la pantalla,
      apoyados abajo (si sobra, se recorta el cielo y los lados). Se ven en penumbra durante el sobre, teñidos del color de la rareza durante la placa, y en segundo plano
      en el altar (ver abajo). Mientras carga un fondo (o si una colección no tuviera), se dibuja un degradado oscuro con
      el color de la colección.
    - **Pantalla completa:** el lienzo ocupa toda la ventana, a la resolución de la pantalla (como mucho ~4,2 millones
      de píxeles). Lo importante va en una escena de 240×160 unidades centrada, que cabe a lo alto y de la que siempre
      caben a lo ancho las 180 del centro (en un móvil en vertical se amplía y se recortan los lados, donde solo hay
      rayos y destellos). Antes era un lienzo de 3:2 con barras oscuras alrededor.
    - **Diseños en pixel art** (19-11-2026): el sobre, las cinco placas y el altar se cambiaron por versiones en pixel
      art de los mismos dibujos (mismos fotogramas y mismo orden, así que tiempos, sonidos y efectos no cambian). Los
      originales, tal como llegaron (`Animaciones Invocación/` en el escritorio), están en `assets/gacha/src/`; los
      anteriores (ilustrados, en WebP), en `_retirado/invocacion-ilustrada/`.
      - Las hojas de ChatGPT no traen una cuadrícula exacta: las del sobre tienen las filas cada ~229 px y no cada
        221,75, así que los fotogramas 9-12 se cortaban por abajo y ese trozo asomaba arriba de los 13-16; y el sobre
        cerrado saltaba 18 px de lado del fotograma 1 al 2, y las cartas, hasta 12 px. `tools/pack-sheet.ps1` las
        rehace en una cuadrícula exacta (ver **Hojas de ChatGPT en una cuadrícula exacta**), y limpia el alfa: estas
        imágenes guardan colores en lo transparente, que no se ven.
      - Se ven del mismo tamaño que las anteriores: el sobre mide 70 de alto (de 160) y el altar, ~113 de ancho.
      - Ahora son PNG (Windows no escribe WebP): ~10 MB entre todas, que se descargan al abrir la Invocación (antes,
        ~3,5 MB).
      - En Novedades: «Invocación en pixel art», con el sobre de icono (`assets/gacha/sobre-icono.png`).
      - Siguen dibujándose suavizadas: su «píxel» mide 5-7 px de la imagen y no cae en una cuadrícula exacta, así que
        ampliadas sin suavizar quedarían píxeles de distinto ancho; ampliadas ~2,4 veces (a 1080 de alto) siguen
        viéndose como pixel art.
    1. **El sobre** (`drawPack`): `assets/gacha/sobre.png`, una hoja de 4×4 fotogramas (celdas de 420×274 px, fondo
       transparente; el centro de cada celda es el centro del sobre) en orden de lectura: el sobre aparece creciendo
       (1), se agita con un «!» (2), da vueltas (3), brilla (4), se rasga (5-7), salen tres cartas (8-12), destellan
       (13) y se deshacen en chispas (14-16). Se dibuja a 0,35 unidades por px (`PACK.scale`). Cada fotograma dura lo
       que dice `PACK_T` (2,5 s en total; en la ×10, la mitad). Mientras se agita, el sobre flota y se balancea cada vez
       más, y al rasgarse tiembla. Detrás, un resplandor y unos rayos dorados que crecen (sumando luz: en dorado normal
       salían marrones sobre el fondo oscuro) y destellos de cuatro puntas; al deshacerse, el fondo se tiñe del color de
       la rareza. Suenan el redoble (al empezar), un rasgado (5), el cofre al abrirse (8) y un destello (13).
    2. **La rareza** (`drawRarity`): su placa (`assets/gacha/<comun|raro|epico|legendario|unico>.png`, recortadas
       a lo que se ve: verde, azul, morada, dorada y rojo ennegrecido) entra de golpe desde pequeña y ladeada, se pasa un poco de tamaño y vuelve,
       y luego respira. Con un destello blanco, una onda expansiva (dos desde Legendario), rayos y destellos de su
       color, y rayos blancos en Legendario y Único, que además hacen temblar la escena. Todas salen del mismo alto
       (`BADGE_H`): cada placa trae márgenes distintos, así que se dibuja solo su recuadro visible (`BOX`, medido de
       nuevo al cargar por si se cambia una imagen; abriendo `index.html` con doble clic el navegador no deja leer los
       píxeles y se usan las medidas guardadas). Dura 1,5 s + 0,2 s por nivel de rareza (en la ×10, 0,85 + 0,1).
    3. **El altar** (`drawReveal`): `assets/gacha/altar.png`, una hoja de 4×2 fotogramas (celdas de 423×439 px, fondo
       transparente; se dibuja a 0,28 unidades por px): un pórtico con farolillos sobre una plataforma de piedra con un
       círculo de invocación; el círculo se enciende y suben chispas de chakra (2), un remolino (3), una columna de luz
       (4), que se apaga entre remolinos (5-6), queda un brillo (7) y el círculo encendido (8, que se queda).
       Duraciones en `ALTAR_T` (1,4 s hasta quedarse; en la ×10, ×0,6).
       Al empezar la columna de luz (`APPEAR_F`, a los 0,51 s) **aparece el personaje sobre el círculo**: de cuerpo
       entero, desde su hoja de animación (`SS.Anim`), primero en blanco y con un destello de luz encima, luego
       **celebra** (su animación `cheer`, con sus efectos) y se queda **en reposo**. Mide `CHAR_H` (70 de 160) y pisa
       el centro del círculo (`ALTAR.fx`, `ALTAR.fy`: px 210, 320 de la celda). Detrás, un resplandor y rayos del color
       de su rareza; el círculo late con ese color y hay destellos alrededor. La columna de luz sigue por encima de la
       celda (que la corta arriba). Sin hoja de animación saldría su retrato o el emblema de su clan.
       - **Centrado, con el nombre debajo** (`revealView`): el altar con el personaje (`GROUP`: 75 unidades por encima
         de sus pies, hasta el tejado y la cabeza, y 31 por debajo, hasta la base) y, debajo, el bloque del nombre van
         juntos, centrados en la pantalla (un poco por encima del centro). El altar mide lo de siempre (alto / 160 por
         unidad), salvo que no quepa a lo ancho (caben las 150 unidades del centro; el altar mide ~113) o, con el
         nombre debajo, a lo alto (en pantallas bajas, como un móvil en horizontal, se reduce). Antes iba abajo, con los
         pies al 80 % de la altura y el nombre arriba. Comprobado a 1280×720, 375×812 (móvil en vertical) y 844×390
         (móvil en horizontal).
       - **El fondo pasa a segundo plano:** mientras el altar se enciende, el fondo de la colección se desenfoca y se
         oscurece un poco hasta que aparece el personaje (0,6 s; en la ×10, 0,43), y se queda así, con una viñeta.
         `FOCUS` en `js/gacha.js`: `blur` es el radio del desenfoque en fracción del alto de la pantalla (0,005: ~5 px
         a 1080 de alto, un desenfoque suave) y `dim`, la opacidad del velo oscuro (0,3). Desenfocar en cada
         fotograma costaría demasiado, así que `focusBg` hace una copia desenfocada y oscurecida del tamaño de la
         pantalla una sola vez por fondo y tamaño (~80 ms a 1280×720; se prepara al abrir la animación) y se funde con
         el fondo nítido. Para que el desenfoque no oscurezca los bordes, se desenfoca con un margen alrededor relleno
         estirando los bordes de la imagen. Sin filtros en el lienzo (Safari antiguo) se desenfoca reduciendo la imagen
         y volviéndola a ampliar.
       - **Sin tirones al aparecer:** las hojas de los personajes son PNG enormes (~3000×3800 px) y el navegador las
         vuelve a descodificar cada vez que se reduce un fotograma nuevo (~0,1-0,17 s): al aparecer y en cada
         fotograma de la celebración se notaba. `warmChar` reduce de una vez todos los fotogramas de su celebración
         (con su silueta blanca), los de reposo y sus efectos a su tamaño en el altar (así solo cuesta el primero), al
         empezar el sobre de ese personaje, justo tras tocar «Invocar» o pasar al siguiente, donde no se nota.
       - **Bajo el altar** (`#gacha-info`, HTML encima del lienzo; `infoHTML`): el **nombre** en grande y blanco, con
         contorno oscuro y un resplandor del color de su rareza; debajo, la **rareza** en una píldora de su color (con
         su resplandor) junto a «¡Nuevo ninja!» / «¡Nuevo pirata!» en amarillo o «Repetido · +N ShuriKoins»; y más abajo,
         «**Toca para continuar**», que late (el aviso de abajo del todo se oculta en el altar). Sale al aparecer el
         personaje: el nombre salta, la rareza sube y el aviso llega medio segundo después. El bloque se prepara oculto
         al empezar el sobre para medir su alto (del que depende el tamaño del altar) y en el altar se coloca cada
         fotograma justo bajo la base (`textTop`), así sigue en su sitio si cambia la ventana o un nombre largo ocupa
         dos líneas.
       - **Letra:** la de toda la web, **Galmuri** (desde el 29-11-2026; ver **Tipografía**), para toda la animación:
         el texto del sobre y el nombre en Galmuri11 negrita (de 24 a 48 y de 24 a 60 px), la rareza en Galmuri11
         negrita a 12 o 24, los avisos en Galmuri14 a 15 y los botones de volver a invocar en Galmuri9 a 10 o 20. Los
         tamaños se ajustan a la pantalla (`clamp`) redondeados a la rejilla de su cara (`round(…, 12px)`). Al abrir la
         Invocación se piden ya sus caras (`preload` de `js/gacha.js`). Contorno con `-webkit-text-stroke` dibujado
         detrás del relleno (`paint-order: stroke fill`), de un número par de píxeles (`round(.16em, 2px)`: asoma la
         mitad, entera), limpio también en las diagonales (antes, cuatro sombras desplazadas). Del 23 al 29-11-2026 era
         **VT323** con su `font-size-adjust`; hasta el 23-11-2026, **Pixelify Sans** (Google Fonts, pesos 400-700), que
         se pedía al abrir la Invocación.
       - Suenan una subida de chakra al empezar y la fanfarria al aparecer.
    - Tocar la pantalla salta del sobre a la rareza y de la rareza (pasados 0,3 s) al altar; en el altar, si el
      personaje aún no ha salido, sale ya, y si ya ha salido, pasa al siguiente. En la ×10, los Comunes y Raros pasan
      solos 1 s después de aparecer (menos el último).
    - **Volver a invocar:** con el último personaje (el único de la ×1, el décimo de la ×10), bajo su nombre salen los
      botones **Invocar x 1** e **Invocar x 10** (los mismos de la Invocación, con el mismo texto, `again.label`, y el
      ×10 en rojo ennegrecido; apagados si no
      llegan los tickets), y debajo «Tienes N tickets · Toca fuera para salir». Al tocar uno con tickets suficientes se
      cierra la animación (la Invocación se actualiza, con el resultado de la ×10 si lo era) y empieza otra en el mismo
      banner; sin tickets suficientes avisa, como en la Invocación, y la animación sigue abierta. Tocar fuera de los
      botones sale, como antes. Se pasan desde `js/ui.js` en `SS.GachaAnim.play(resultados, alAcabar, { again })`
      (`again`: tickets que quedan, el texto de cada botón y la función que invoca); sin `again`, no salen.
    - Las imágenes se cargan al abrir la Invocación (`SS.GachaAnim.preload(anime)`: la del fondo, solo la de ese banner,
      y al invocar, la de cada personaje); si aún no han llegado, se dibujan el sello y el ticket de antes en vez del
      sobre, el nombre de la rareza en vez de su placa y una plataforma de piedra en vez del altar.
    - Antes: un sello de invocación con el ticket ardiendo, una nube de humo y el emblema del clan girando, y el
      personaje salía con su retrato sobre un círculo de pixel art. Está en `_retirado/animacion-invocacion-kuchiyose/`.
- Mesa de misiones diaria (rangos D–S): solo propone misiones posibles con lo que existe (sin enemigos ni personajes no
  hay misiones de técnicas; las de derrotar enemigos de un tipo o a un jefe, `killsType` y `boss`, y las de evolucionar
  una técnica se quitaron el 02-12-2026 y las que quedaban en las cuentas se descartan en `migrate`) y 19 logros (los
  dos de evoluciones, «Jutsu prohibido» y «Maestro de mil jutsus», se quitaron ese día).

## Terreno de los mapas

> **Mapas nuevos (09-12-2026, tarde).** Los del usuario (su carpeta «NUEVOS MAPAS», ahora en `assets/terrain/src/`),
> preparados con `python3 tools/pack-mapas.py` (deja en `assets/terrain/suelo/`, `liquidos/` y `elementos/` las imágenes
> al tamaño del juego). `js/terrain.js` (`MAPS`) define cada mapa:
> - **Partida** (`SS.TERRAINS`, uno cada 5 minutos): Aldea de Konoha, Wano Kuni, Planeta Namek, Shibuya Town, Palacio
>   Negro y Continente Oscuro. **Batalla final** (`SS.FINAL_TERRAIN`): Arena Final (suelo de mármol, arena cerrada de
>   992 px de lado, sin elementos). **Grietas** (`SS.RIFT_TERRAIN`): Grieta Dimensional (alguna roca).
> - **Suelo**: la textura de cada mapa en mosaico (repetida en espejo para que no haya costuras).
> - **Elementos**: árboles de cada mapa (obstáculos, solo choca el tronco; Wano Kuni no tiene), rocas (las mismas en
>   todos) y matas de hierba de cada mapa (se pisan; el Palacio Negro no tiene). Las técnicas rompen las rocas y la
>   hierba, que a veces sueltan un objeto (`PROP_BREAK` en `js/game.js`).
> - **Charcos**: agua (frena) en Konoha, Wano, Namek y Shibuya; lava (quema) en el Palacio Negro; lava y agua en el
>   Continente Oscuro. **Baldosas de curación**: en los seis mapas de la partida; encima, cada segundo se recupera
>   **+5 de vida**, siempre lo mismo (`ZONES.heal` en `js/game.js`; desde el 16-12-2026, Sergio: «los recuadros que hay
>   en el suelo que suben la vida solo subirán un +5»; antes, un 4 % de la vida máxima, que con mucha vida eran +10 o
>   +20); brillan con un halo verde que late y chispas que suben (`drawHealGlow`).
> - **Luz del personaje**: en los mapas oscuros (`dark` en `MAPS`: el Palacio Negro y la Grieta Dimensional) el
>   personaje ilumina su alrededor con una luz cálida y lo lejano queda en penumbra (`drawPlayerLight` y `LIGHT` en
>   `js/game.js`).
> - Del 09-12-2026 por la mañana a este cambio no hubo mapas (solo el bioma vacío `vacio`, ya quitado). Lo que sigue
>   describe los mapas de antes del 09-12-2026: está en el historial de git.

Los escenarios por los que pasa la partida: 6 terrenos (uno cada 5 minutos) y uno más para el jefe final y las grietas
(ver **La partida**). Desde el 02-12-2026 **todos tienen el mismo terreno**, generado por código (`js/terrain.js`; lo que
hace cada parte en la partida, en `js/world.js` y `js/game.js`): de un escenario a otro solo cambian los colores de su
suelo (`SUELOS`) y sus elementos (los objetos de su temática, en pixel art: ver **Elementos de los mapas**). (Hasta ese
día cada escenario salía de su ilustración, con su forma como zona de aparición, suelos de un solo material, la ciudad
de Shibuya y las grietas, cráteres y resplandores pintados en el suelo; todo eso, con `js/data/terrain.js` y
`tools/pack-terrain.ps1`, está en `_retirado/terreno-antes-de-mapas-procedurales/`. Las ilustraciones,
`assets/terrain/src/<escenario>.webp`, siguen ahí como referencia de cada temática, pero ya no las usa nada.)

**El dibujo del suelo es el de las referencias del usuario** (02-12-2026, por la tarde; `assets/terrain/src/suelo/`):
`cesped.webp` (césped con matas y florecillas y un desnivel: franja de hierba lima en el borde, pared de bloques de
tierra y su sombra), `agua.webp`, `lava.webp` y `electricidad.webp`. El primer dibujo de este terreno generado, de esa
misma mañana (suelo de dos materiales de 4 tonos, mesetas de roca con vetas, charcos con ondas, costra y rayos
dibujados por código, y sus brillos animados, `drawZoneFx`), está en `_retirado/terreno-procedural-antes-de-referencias/`.

**Un mismo terreno para todos los mapas** (02-12-2026). Se genera a medida que se explora, por sectores de 256 px, y
siempre igual para la misma semilla (cada terreno de la partida usa la suya: aunque compartan diseño, no salen
iguales). Empieza alrededor del origen de su mundo (`world.origin`: donde empieza la partida o, al cambiar de terreno,
donde está el personaje), que queda despejado (en un cuadrado): sin elementos a menos de 120 px (`CLEAR`), sin charcos
a menos de 208 ni mesetas a menos de 224. **El mundo es cuadrado** (desde el 02-12-2026, por la noche): las mesetas,
los charcos, los lagos, los caminos y la arena tienen los lados rectos, horizontales y verticales, y las esquinas en
ángulo recto (lo de antes, con formas de ruido de borde curvo, charcos ovalados, caminos ondulados y la arena redonda,
está en `_retirado/terreno-curvo/`). Solo al pintarlas, las **esquinas** de las mesetas y de los charcos y lagos se
**redondean un poco** (`CORNER`: 5 px de radio en las mesetas y 4 en los charcos; `roundCorners`), hacia fuera y hacia
dentro; su forma de verdad (dónde se choca, dónde quema la lava…) sigue siendo la de los bloques y los rectángulos.
Tiene cuatro capas:
- **Suelo**: el césped de la referencia en todos los escenarios (ver **Suelo en pixel art**), con los colores de su
  temática (`SUELOS`: el color que toma la base del césped y el de los bloques de la pared): el Bosque de Konoha, los de
  la referencia (verde vivo y tierra marrón); Planeta Namek, turquesa y tierra anaranjada; el Continente Oscuro, musgo
  oscuro y tierra roja; Marineford, empedrado gris lila y piedra azulada; Shibuya Town, acera lila y asfalto; el Palacio
  de las Sombras, morados; y el Coliseo Final, arena anaranjada y arcilla. `SUELOS` es también la lista de escenarios
  generados: `js/terrain.js` registra cada uno como un bioma con su nombre (`SS.BIOMES[id]`, el que usan `SS.TERRAINS`
  y `SS.RIFT_TERRAIN`). El de la batalla final (`SS.FINAL_TERRAIN`), desde el 05-12-2026, no está aquí: es el
  Santuario Celestial, dibujado aparte por `js/cielo.js` (ver **Santuario Celestial**, más abajo).
- **Segundo nivel: mesetas** (`HIGH`): terreno elevado que no se puede atravesar, con caminos entre medias.
- **Charcos y lagos** (`ZONE`): de agua, lava y electricidad, una mancha en el suelo.
- **Elementos** (`KINDS`): obstáculos sólidos y decoración plana, nunca en una meseta ni en un charco. Los pequeños se
  rompen. Se reparten por dos tipos de zona (`field`: claros grandes y pequeños, ruido a escalas de 430, 150, 38 y 11
  px, con el umbral `DIRT`, 0,6): hasta el dibujo de las referencias eran el césped y la tierra del suelo; ya no se ven,
  pero cada tipo de elemento sigue saliendo más en una o en otra (pesos `grass` y `dirt`).

**Segundo nivel: mesetas** (`HIGH` en `js/terrain.js`; 02-12-2026): islas de terreno elevado que cierran el paso y dejan
caminos entre ellas.
- **Bloques**: las mesetas se hacen con **bloques de 32 px** (`block`, una rejilla fija al mundo), así que sus lados
  son rectos y sus esquinas, en ángulo recto (en escalera donde el ruido va en diagonal). Un bloque es meseta donde un
  ruido (a escalas de 300 y 90 px: `scale` y `fine`), mirado en su centro, pasa del umbral `from`, 0,7, que baja hasta
  0,56 (`dense`: 0,14 menos) en las **zonas más cerradas**, manchas de unos 1400 px (`denseScale`) con más mesetas por
  las que cuesta más avanzar. Luego se limpian (`highBlock`): fuera los bloques del ruido con menos de 2 vecinos de lado
  (trozos sueltos y puntas), y dentro los huecos con 3 o 4 vecinos de meseta. Cubren del 14 al 21 % del mapa (medido en
  4 semillas de 4000 × 4000 px).
- **Red de caminos**: nunca hay meseta sobre ella, así que siempre hay por dónde cruzar el mapa. Caminos **rectos**, uno
  cada 576 px (18 bloques) en cada sentido (`road`, contados desde el bloque del origen), de 64 px (2 bloques) de ancho
  (`roadW`). Tampoco hay mesetas junto a un lago (a menos de 56 px de su recuadro).
- **Bloquean al personaje, a los enemigos y a los proyectiles** (`collide` y `solidAt` en `js/world.js`; los
  proyectiles, desde la noche del 02-12-2026: antes pasaban por encima). Los rayos en línea se cortan en ellas
  (`rayClip`). Las técnicas de área (meteoritos, círculos) no se ven afectadas. Cada sector guarda, en casillas de 4 px del juego (`TC`),
  cuáles son de meseta (`cells` en `js/terrain.js`; `highCell` en `js/world.js`): cada una es una caja de colisión. Se
  bloquea la meseta entera tal como se ve: sus bloques, su pared y su lado (`highAt`).
- **Aspecto** (el desnivel de la referencia, pintado en el suelo de cada sector; ver **Suelo en pixel art**): los
  bloques son su **cara de arriba**, el mismo césped que el suelo, con la **franja de hierba lima** en el borde; es
  alta y la cámara la mira un poco desde la derecha, así que debajo se ve su **pared**, de bloques de tierra, de 10 px
  (`H`), y a la derecha su **lado**, de 4 px (`HX`), los dos en ángulo recto: cada meseta se ve como una caja. Debajo y
  a la derecha, su **sombra** en el suelo.

**Charcos y lagos** (`ZONE` en `js/terrain.js`; lo que hacen, `ZONES` en `js/game.js`; 02-12-2026): rectángulos (o
varios juntos) repartidos al azar, con los lados en una rejilla de 16 px (`snap`). Se alternan charcos pequeños y lagos
mucho más grandes, y unos y otros pueden ser de **agua** (40 %), **lava** (30 %) o **electricidad** (30 %).
- **Charcos**: el mapa se reparte en casillas de 320 px (`grid`) y cada una tiene uno con un 50 % de probabilidad
  (`chance`): un rectángulo de 48 a 144 × 48 a 112 px (`w`, `h`) y, el 55 % de las veces (`extra`), otro más pequeño que
  asoma por una de sus esquinas. Nunca junto a una meseta (ni a su pared o su lado) ni a un lago.
- **Lagos**: en casillas de 1280 px (`lakeGrid`), uno con un 45 % de probabilidad (`lakeChance`): un rectángulo de 256 a
  544 × 192 a 384 px (`lakeW`, `lakeH`) con de 2 a 4 brazos (`arms`) que salen de sus lados (de 96 a 256 px, `arm`).
  Las mesetas se apartan de ellos.
- Ninguno a menos de 208 px del origen (`clear`, en un cuadrado). Entre los dos cubren del 5 al 11 % del mapa. Cada
  sector guarda el de cada casilla de 4 px (`zone` en `cells`; `zoneAt` en `js/world.js` dice el de un punto:
  `'water'`, `'lava'`, `'elec'` o nada).
- **Qué hacen**:
  - **Agua**: frena a quien la pisa a 0,55 de su velocidad (`WATER_SLOW` y `slowAt`, en `js/world.js`), al personaje y
    a los enemigos; el personaje camina en vez de correr (si tiene la animación `walk`).
  - **Lava**: quema al personaje mientras la pisa y **3 s después de salir** (`burn.dur`): cada 0,5 s pierde el 3 % de
    su vida máxima, al menos 2 (`burnPlayer`), sin armadura y sin que lo pare la invulnerabilidad de después de un golpe
    (ni la da), con el número en naranja. Mientras se quema le suben llamas de píxeles sueltos (`drawPlayerZone`).
  - **Electricidad**: el personaje va **×1,4 más rápido** mientras la pisa (`spd`), con chispas a sus pies.
  - A los enemigos solo les afecta el agua. Los cofres (normales y malditos) no salen en un charco.
- **Aspecto** (pintado en el suelo de cada sector): las **texturas de sus referencias**, tal cual y iguales en todos
  los escenarios, para reconocerlos al momento: el **agua**, azul con ondas cian; la **lava**, placas rojas y naranjas
  con grietas amarillas; la **electricidad**, fondo añil con rayos cian y destellos. **Sin profundidad**: son una
  mancha del líquido en el suelo, sin orilla ni sombra, con las esquinas un poco redondeadas. (Hasta la noche del
  02-12-2026 estaban hundidos, con una orilla de bloques de tierra por dentro de su borde de arriba y de la izquierda y
  la franja de hierba lima alrededor: en `_retirado/terreno-curvo/` está la versión con sus formas de antes.) Sin
  brillos animados (los de antes, `drawZoneFx`, se quitaron con el dibujo nuevo).

**Sin mesetas ni charcos en los mundos cerrados**: la arena de las grietas (el Coliseo Final; hasta el 05-12-2026,
también la de la batalla final) solo tiene su suelo, su borde y sus elementos. El Santuario Celestial (la batalla final
desde entonces) tampoco tiene: se dibuja aparte (`js/cielo.js`).

**Elementos rompibles** (02-12-2026; `MEDIUM_AREA` en `js/terrain.js`; `PROP_BREAK`, `updateBreakables` y `breakProp`
en `js/game.js`): los elementos pequeños y, desde esa noche, también los medianos, los obstáculos de hasta 2600 px² del
juego (ancho × alto de su dibujo; antes, 800; `brk` en su tipo de `SS.PROPS`), se rompen con las técnicas: arbustos,
cajas, rocas, piedras y cascotes, muros bajos, postes y pilares, troncos, vallas, barreras, bolardos, conos, cañones,
anclas, cristales, huesos, setas, el barril… Los grandes (árboles, casas, ruinas, coches, farolas, puertas, estatuas…)
no se rompen y **los proyectiles los atraviesan** (antes los frenaban). Los del borde de la arena del Coliseo (la
puerta, los braseros, las estatuas y los estandartes, `ring`) tampoco se rompen.
- Los que hay a menos de 420 px del personaje (se miran cada 0,25 s) son objetivos de las técnicas, como los cofres (en
  la rejilla de objetivos, con un radio según su ancho), pero **nunca se apuntan**: ni la puntería de las técnicas, ni
  el rebote del rayo, ni los Meteoritos los eligen; se rompen si les pilla.
- **Un golpe los rompe**: desaparecen entre humo y un anillo claro, dejan de chocar (`world.breakProp`) y no vuelven
  aunque se rehaga su sector (`world.broken`). Se cuentan en `stats.props`.
- Un **20 %** de las veces sueltan un objeto: Ramen Ichiraku (peso 50), Imán (25) o Sello explosivo gigante (25).
- No paran los proyectiles como un obstáculo (`solidAt` los ignora): si les dan, los rompen. Los demás elementos siguen
  frenando los proyectiles, y todos, también los pequeños, al personaje y a los enemigos.
- **Los objetos grandes paran todos los ataques en todos los mapas** (18-12-2026, Sergio: «todos los objetos del mapa
  como árboles y demás deben parar los ataques»; como ya pasaba en la grieta desde el 17-12): árboles, pinos, rocas
  grandes, troncos… (los que tienen caja y no son planos ni rompibles) paran los tuyos y los de los enemigos y jefes,
  con su caja para los ataques (`tapaBox` en `js/world.js`: la del tronco, al menos `TAPA_ANCHO` 18 px de ancho; en
  `index`, `it.w`, y `solidAt` la mira). Moverse no cambia.
- **Las rocas se rompen con dos golpes** (18-12-2026, Sergio: «las rocas se podrán romper con dos golpes»; `golpes` en
  su tipo, `js/terrain.js`; `ROCA`, `breakProp` y `golpeTope` en `js/game.js`): las rocas con musgo, las grandes y las
  medianas aguantan un golpe de tus técnicas (tiemblan y sueltan polvo) y se rompen con el segundo. Las grandes siguen
  parando todos los ataques hasta que se rompen: el golpe que se para en ellas también cuenta (`world.tope`, el elemento
  con el que ha chocado `solidAt`). Dos golpes en menos de 0,1 s cuentan como uno. En la grieta no se rompen: son la
  cobertura de los especiales del jefe (`world.tapan`).

**Cantidad de elementos** (desde el 02-12-2026, **la mitad que antes**): `DENSITY` = 0,52 en `js/terrain.js` (antes,
0,775) multiplica la probabilidad de que cada celda de 64 px tenga un obstáculo; las mesetas y los charcos, que también
quitan sitio, ya cuentan en ese número. Un escenario puede tener la suya (`density` en `TUNE`): el Continente Oscuro
0,58, el Coliseo Final 0,17, Marineford 0,44, el Palacio de las Sombras 0,5 y Shibuya Town 0,49 (sus filas son varios
objetos cada una). La decoración plana, también a la mitad: × `FLAT_K`, 0,75 (y su propio factor, `flat` en `TUNE`:
el Coliseo 0,6, Shibuya 1,4). Medido en 4 semillas de 4096 × 4096 px en los 7 escenarios: de 0,49 a 0,50 de los
obstáculos de antes. Los adornos del borde de la arena del Coliseo, uno cada 140 px (antes, 70). Bajar la densidad
quita algo menos de lo que dice (dos obstáculos grandes no se pegan, y con menos candidatos se descartan menos).

**Y un 30 % menos** (la noche del 02-12-2026; los cofres y los cofres malditos, que pone la partida, no cambian):
`DENSITY` 0,35; en `TUNE`, el Continente Oscuro 0,4, el Coliseo Final 0,12, Marineford 0,28, el Palacio 0,33 y Shibuya
0,33; `FLAT_K` 0,52 (y el `flat` del Coliseo, 0,55); los adornos del borde de la arena, uno cada 200 px (`RING_GAP`).
Medido igual (4 semillas de 4096 × 4096 px, con el mundo cuadrado): de 0,69 a 0,71 de los obstáculos de justo antes en
los 7 escenarios, y de 0,71 a 0,72 de la decoración plana.

**Los escenarios** (su orden en la partida, sus colores y sus elementos; los tamaños, en px del juego, son los de su
pixel art):

**Bosque de Konoha** (`bosque`, el primer terreno de toda partida): los colores de la referencia, césped verde vivo y
tierra marrón.
Sus elementos (18): 3 árboles, 3 arbustos, 2 rocas, 2 muros, 3 de cajas, 3 postes y 2 troncos; los árboles y los
arbustos, en el césped, y lo demás sobre todo en la tierra. Tamaños: los árboles, unos 80 x 88; los arbustos, de 24 a
38 de ancho; las rocas, 51 y 56; los muros, 47 y 29; las cajas, de 23 a 38; los postes, 28 de alto; los troncos, 48.

**Marineford** (`marineford`, el segundo terreno): empedrado gris lila y piedra azulada. Sus elementos (14): un cañón,
dos montones de cajas con barril, 3 postes con la bandera de la Marina, 2 muros en ruinas con su emblema, 2 muros rotos,
un montón de rocas, una grieta de hielo, pinchos de hielo y un ancla. Como su suelo era de un solo material (`one` en
`TUNE`), sus elementos salen con los pesos de `dirt` de `KINDS` en los dos.
- **Tipos nuevos** en `KINDS`: `canon`, `ancla`, `hielo` (pinchos), `ruina` (muro en ruinas) y `escarcha`, la grieta de
  hielo, que es **plana**: va tumbada en el suelo, por debajo de todo, y se pisa (no es un obstáculo; ver **Cómo se
  genera**). Los cajones con barril son `cajas`; los postes, `poste` (en filas); los muros rotos, `muro`; las rocas,
  `roca`.
- Tamaños: el cañón, unos 50 de largo; las cajas con barril, 52 y 58; los postes, 34 de alto; las ruinas, 80 y 98 de
  ancho; los muros, 62 y 50; las rocas, 59; los pinchos, 80; el ancla, 36 de alto; la grieta de hielo, 80.

**Planeta Namek** (`namek`, el tercer terreno): césped turquesa y tierra anaranjada. Sus elementos (22): 4
árboles azules, un arbusto azul, 2 montones de cajas metálicas, la casa de cúpulas namekiana, 6 postes con un orbe
verde, una roca y 3 piedras y 4 rocas altas con césped encima. Sus 6 manchas planas del suelo (2 de tierra, 3 de césped
o matas y una mixta: los tipos `tierra`, `hierba` y `mixta`), redondeadas, se quitaron la noche del 02-12-2026 con el
mundo cuadrado (sus dibujos y lo que se cambió, en `_retirado/manchas-planas-namek/`; siguen en su hoja): Namek ya no
tiene decoración plana.
- **Tipos nuevos** en `KINDS`: `casa` (pocas) y `meseta` (la roca alta con césped encima: un obstáculo grande, no el
  segundo nivel).
- Tamaños: el árbol grande, unos 80 de alto; la casa, unos 96 de ancho; las cajas, 34 y 42; los postes, 26 de alto; las
  rocas con césped, de 40 a 112 de ancho; las manchas planas, de 25 a 110.

**Shibuya Town** (`shibuya`, el cuarto terreno): acera lila y asfalto oscuro en la pared de los desniveles. Sus
elementos (25): un taxi destrozado, 2 vallas rojas y blancas, las máquinas expendedoras, una farola entre cascotes, 6
bolardos, un quitamiedos, la parada de autobús, un panel publicitario roto, 2 conos, un montón de escombros, 3 barreras
de hormigón, 3 montones de cascotes y 2 grietas de energía morada (planas: se pisan).
- **Tipos nuevos** en `KINDS` (aquí `grass` era la acera y `dirt` el asfalto: hoy, los dos tipos de zona de `field`):
  `coche` (solo en el asfalto), `valla`,
  `barrera` y `bolardo` (en filas: `row` con su separación y cuántos), `maquinas` y `parada` (solo en la acera),
  `farola`, `guarda` (quitamiedos), `cartel`, `cono`, y la grieta morada `grieta`, plana. Los escombros son `roca` y los
  cascotes, `piedra`.
- Una fila entera (bolardos, vallas, barreras) cuenta como un obstáculo de su ancho para que no se le pegue otro
  grande. Los postes del Bosque y de Marineford van en filas de 2 o 3 (ver **Cómo se genera**).
- Tamaños: el taxi, unos 73 de largo; las máquinas, 63; la parada, 86; el quitamiedos, 82; los escombros, 78; las
  barreras, unos 39 cada una; las vallas, 36; la farola, 76 de alto; el panel, 58 de alto; los bolardos, de 24 a 26 de
  alto; los conos, de 13 a 18.

**Palacio de las Sombras** (`palacio`, el quinto terreno): suelo morado y pared morada oscura. Sus elementos (24): la puerta del
palacio con su portal, unos arcos en ruinas y un arco suelto, un muro con ventanas encendidas, una columna rota, 2 muros
bajos de bloques, escombros, 4 cristales morados, 2 rocas con el trébol, 3 pilares con estandarte, 3 cajas o montones de
cajas, 2 columnas caídas y 2 montones de cascotes. Como Marineford, era de un solo suelo (`one` en `TUNE`).
- **Tipos nuevos** en `KINDS`: `puerta` (pocas: es muy ancha), `arco`, `cristal` (los grandes) y `cristalito`. Los
  muros son `muro`; la columna rota, `ruina`; los escombros y las rocas, `roca`; los pilares, `poste` (en filas de 2 o
  3); las columnas caídas, `tronco`; los cascotes, `piedra`.
- La puerta es tan ancha que otro obstáculo grande podía montarse en ella: con uno de más de 160 px de ancho (`WIDE`),
  la regla de que dos grandes no se peguen mira también a 2 y 3 celdas de lado. En los demás mapas no cambia nada.
- Tamaños: la puerta, 216 x 86; los arcos, 90 de ancho; el arco, 53; el muro con ventanas, 95; los muros bajos, 65 y
  46; los cristales grandes, 66 y 46; las rocas, 46 y 32; los pilares, 42 de alto; las cajas, de 26 a 41; las columnas
  caídas, 56 y 58.

**Continente Oscuro** (`continente`, el sexto terreno): musgo oscuro y tierra roja. Sus elementos (21): dos setas gigantes y una palmera; plantas de tentáculos, la rafflesia y una mata; un cráneo,
costillas, un espinazo, colmillos y vértebras; 2 nidadas de huevos, 2 grupos de setas que brillan, un tronco hueco, 3
rocas (una es un termitero) y 2 montones de piedras. No tiene decoración plana (ver **Elementos de los mapas**).
- **Tipos nuevos** en `KINDS`: `hueso` (cráneo, costillas, espinazo, colmillos y vértebras), `huevos` y `seta` (las
  pequeñas que brillan). Las setas gigantes y la palmera son `arbol` y aquí también salen en la tierra (`kinds` en
  `TUNE`: pesos propios de un escenario); las plantas de tentáculos, la rafflesia y la mata, `arbusto`; las rocas y el
  termitero, `roca`; el tronco hueco, `tronco`; las piedras, `piedra`.
- Tamaños: las setas gigantes, 115 y 109 de ancho (unos 97 de alto); la palmera, 88; la rafflesia, 78; las plantas de
  tentáculos, 65 de alto; el cráneo, 64; las costillas, 58; el tronco, 52; las rocas, de 38 a 60; los huevos, 40 y 42;
  las setas que brillan, 21 y 22.

**Coliseo Final** (`coliseo`, `SS.RIFT_TERRAIN`: el terreno de las grietas; hasta el 05-12-2026, también el del jefe
final, que desde entonces es el **Santuario Celestial**): arena anaranjada (sin desniveles: es una arena). Sus
elementos (33): la puerta del coliseo, 2 estatuas de guerrero, 2 braseros, 2 estandartes, cajas, un barril, columnas
rotas, una columna caída, un muro, el emblema de laurel, 10 trozos de enlosado, 2 rocas, 4 piedras y 4 piedrecitas.
- **Una arena cerrada y cuadrada** (`arena` en `TUNE`, `ARENA` en `js/terrain.js`): un cuadrado alrededor del origen
  del mundo, de 992 px de lado (`world.bound` es la mitad, 496: el del escenario, el de la batalla contra Calamidad
  Inmortal cuando era aquí) o el que le dé la partida (656 en las grietas, `RIFT_R` 328). Hasta el 02-12-2026 era un círculo (de 560 y 370 px de radio): el
  cuadrado tiene su misma superficie. Fuera, oscuro y sin poder pasar (`collide` frena cada eje por separado). Su borde
  es un marco de bloques de piedra pintado en el suelo (los bloques, a lo largo de cada lado), con su sombra hacia
  dentro. **Sin mesetas ni charcos.**
- **El borde del coliseo:** la puerta arriba (al fondo) y, repartidos por el resto del perímetro cada 200 px
  (`RING_GAP`; hasta el 02-12-2026, 70, y esa tarde, 140), braseros, estatuas (la de la izquierda en la mitad izquierda y la otra en la
  derecha: miran hacia dentro) y estandartes. En el centro, el emblema de laurel, donde aparece el personaje.
- **Dentro, pocos obstáculos** para tener sitio en la batalla (`density` 0,17, y solo a más de 70 px del borde,
  `RING_IN`): cajas, el barril, columnas, el muro, rocas y piedras, con los pesos de `dirt` en todas partes (`one`). Los trozos de enlosado y las piedrecitas son planos (se pisan; `flat` 0,55).
- **Tipos nuevos** en `KINDS`: `portico` (la puerta), `estatua`, `brasero` y `estandarte` (solo en el borde: pesos 0),
  y los planos `emblema`, `losas` y `guijarro`.
- Tamaños: la puerta, 146 x 108; las estatuas, 76 de alto; los braseros, 48; los estandartes, 60; el emblema, 160 x
  130; las cajas, 42; las columnas, 66 y 78; el muro, 68; los trozos de enlosado, de 16 a 58.

**Santuario Celestial** (`cielo`, `SS.FINAL_TERRAIN`: el terreno de la batalla final desde el 05-12-2026; el nombre lo
eligió Claude; `js/cielo.js`): una plataforma de mármol blanco y oro flotando entre nubes, con una gran rosa de los
vientos en el centro, dos columnas con bloques caídos, una fuente, dos muros en ruinas, un cristal y otra columna. Su
diseño es el de una ilustración del usuario (`ANIME SURVIVOR\Terrenos\Terreno Batalla Final\Santuario celestial.webp`);
**desde la noche del 05-12-2026, a petición, está dibujado por código en pixel art, como los demás terrenos** (esa
tarde se dibujaba la ilustración tal cual, 1 px de la imagen por px del juego, y ampliada 3-4 veces en pantalla se veía
pixelada y borrosa: está en `_retirado/santuario-ilustrado/`, con su herramienta y su `LEEME.txt`). No usa los colores ni
el césped de `js/suelo.js`: tiene su propia paleta (`C`). Todo, en px del juego respecto al **centro de la rosa de los
vientos**, que está en el origen del mundo (el sitio del personaje al llegar al minuto 30).
- **El suelo**, 1 px del juego por píxel, por sectores (`paint`, como los demás; de 1 a 6 ms cada uno):
  - **El cielo**: azul (`SKY`, `#5da6fd`) con manchas apenas más claras, tramadas en su borde, y **nubes**: en cada
    casilla de 270 × 190 px, con probabilidad 0,8, de 5 a 9 bolas en fila con la base plana, cada píxel del tono de lo
    alto que está en su bola (de blanco arriba a azulado abajo, más en la base). Cerca de la plataforma (a menos de 230
    px), siempre y una vez y media más grandes: los **bancos de nubes** que la rodean, como en la ilustración. No se
    acaba nunca: la cámara va libre (esa tarde no salía de la imagen).
  - **La plataforma** (`FLOOR`): una unión de rectángulos simétrica, con las esquinas en escalera, los lados más anchos
    en el medio y salientes arriba y abajo. **Baldosas de mármol** de 32 px: juntas con un punto lavanda en los cruces,
    bisel claro arriba y a la izquierda y oscuro abajo y a la derecha, algunas algo más oscuras y **vetas** finas de 1 px
    (donde un ruido pasa por 0,5, a la distancia que da su pendiente) solo en algunas zonas; junto a la barandilla de
    arriba y de la izquierda, su sombra (3 px).
  - **La barandilla dorada** alrededor (`RW`, 10 px; las esquinas de fuera redondeadas): canto oscuro, brillo con
    destellos, cuerpo, sombra y contorno; **postes** dorados con su gema en cada esquina de fuera y un **rombo** dorado
    con estrella en el medio de cada lado. Por delante (abajo), la **cara de piedra** de la plataforma (`SIDE`, 16 px:
    canto claro y dos hiladas de bloques) y su sombra en el cielo (`SHADOW`, 10 px).
  - Encima del suelo: la **rosa de los vientos** (anillos de oro, discos de lavanda, una estrella de 8 puntas con su
    mitad iluminada, cuatro lunas, los ejes finos con una gema en su punta), los **cuatro rombos** del suelo (borde de
    oro, estrella) y las **incrustaciones** de las esquinas (cuartos de círculo de lavanda con su borde de oro).
  - Rapidez: el ruido del cielo y de las vetas se calcula en una rejilla gruesa y se interpola, la estrella va sin
    trigonometría y lo que es suelo se mira en una máscara del sector (si no, cada sector costaba 15-20 ms).
- **Los objetos** (`OBJS`) son **elementos** (`SS.PROPS` «cielo_…»), dibujados también por código **a doble
  resolución** (`K` = 0,5 px del juego por píxel, como los de los demás terrenos), con su contorno: **columnas** (capitel
  con su banda de oro, cuello, anillos de oro, fuste estriado con luz de cilindro, toro y plinto; con una **enredadera**
  que las rodea por delante y musgo al pie), **bloques** de mármol (cara de arriba, de delante y en sombra, una esquina
  mellada, una grieta, musgo), la **fuente** (escalón ovalado, pilón con piezas de oro, agua con ondas y el surtidor con
  cuatro arcos de agua) y el **cristal** (pedestal con agua y un prisma azul de seis caras con su punta y su brillo). Se
  ordenan con los personajes por su pie, chocan con su caja y no se rompen; las columnas y los bloques, con la sombra de
  los elementos (la fuente y el cristal la llevan en su escalón). Los dibujos se hacen la primera vez que se piden (los
  deja hechos la partida en los 30 s antes del minuto 30: `warmNext`).
- **Se anda por el suelo de la plataforma** (`FLOOR`): quien se sale vuelve al punto más cercano de dentro (`clamp`,
  desde `World.collide`); `outside` dice si un punto está fuera (el botín que vuela hacia el personaje, los cofres
  —`groundAt` da `'void'`— y el visor). `bound` (458) solo lo usa `summonFinal` para saber cuánto hay hasta el borde.
- **Al crear el mundo** (`init`) se hacen ya todos los sectores de la plataforma (así están todas las cajas: la de la
  fuente es más honda de lo que mira `World.ensure`) y se pone `world.fly`: por dónde vuela el jefe final (la
  plataforma y algo alrededor).
- **Ganchos de bioma** de `js/world.js` (los demás no los usan): `init(world)`, `outside` y `clamp` (su propio borde en
  vez del cuadrado de `bound`), `drawGround` (lo usaba la ilustración) y `noShadow` en los elementos.
- **Visor**: `dev/world.html?b=cielo&boxes=1` (en amarillo, por dónde no se anda).
- Icono de Novedades: `assets/terrain/cielo/icono.png` (el cristal de la ilustración).

**Suelo en pixel art** (19-11-2026; desde el 02-12-2026, el dibujo de las referencias del usuario): todo lo que la
partida pinta en el suelo de los terrenos es pixel art, a **1 px del juego por píxel** (`R` en `js/terrain.js`; los
elementos van a 0,5 y los personajes, a unos 0,6), y se amplía sin suavizar, con píxeles nítidos. Lo de antes: el primer
dibujo generado de estos mapas (texturas de césped y de tierra de 4 tonos a 0,5 px, manchas de luz y sombra), en
`_retirado/terreno-procedural-antes-de-referencias/`; y el suelo sacado de las ilustraciones, suavizado, en
`_retirado/suelos-suavizados/`.
- **Las referencias** (`assets/terrain/src/suelo/`): son pixel art dibujado a gran tamaño, sin una cuadrícula exacta
  (unos 10 px de la imagen por píxel en el césped, 8 en el agua y la electricidad y 6,5 en la lava).
- **Césped** (`grass` en `js/suelo.js`; de `cesped.webp`), pintado por código con sus colores: verde liso con **motas**
  de 1 a 3 px algo más claras y más oscuras (una celda de 6 px de cada dos), **matas** de hierba de 3 a 7 px (punta
  lima, hoja verde y base oscura; una cada ~230 px²), matas tenues de verde claro y **florecillas** blancas de centro
  amarillo, con su sombra, en grupos de 1 a 3. Cada cosa sale en su celda, al azar y siempre igual para la misma
  semilla, sin repetirse (no es una textura en mosaico).
- **Desniveles** (de `cesped.webp`): un terreno alto junto a uno bajo, en las mesetas (hasta la noche del 02-12-2026,
  también en la orilla de los charcos, que estaban hundidos). La cámara los mira desde abajo y un poco desde la derecha:
  debajo de lo alto se ve su pared, de `H` filas, y a su derecha su lado, de `HX` columnas (`depth`: un rectángulo alto
  se ve como una caja, con sus esquinas un poco redondeadas).
  - En lo alto, junto al borde de abajo, la **franja de hierba**: dos filas lima (con algún verde más oscuro en la de
    abajo) y hojas que suben por encima; junto al de la derecha, 2 px lima; y en los bordes de arriba y de la
    izquierda (donde no se ve pared), 1 px lima con un contorno oscuro por fuera.
  - La **pared**, de **bloques de tierra** de 4 a 6 px de ancho a lo largo del borde: juntas oscuras, las dos filas de
    arriba oscuras (bajo la franja, con **gotas** de hierba que cuelgan 1 o 2 px), la luz anaranjada arriba a la
    izquierda de cada bloque, el pie más oscuro y el contorno de abajo redondeado en las esquinas (`face`, `drip`).
  - En lo bajo, su **sombra**: 2 filas (y una tercera a medias) debajo de la pared, de verde oscuro, y 2 columnas a su
    derecha, algo más clara. Sobre un charco, el líquido oscurecido.
  - El **lado** (`side`): una columna oscura junto a lo alto, bloques de tierra apilados (juntas cada 4 a 6 filas) y
    el contorno; con su sombra, 2 columnas a la derecha.
  - Mesetas: `H` 10 px y `HX` 4 (como en la referencia).
- **Agua, lava y electricidad** (`agua.webp`, `lava.webp`, `electricidad.webp`): sus texturas tal cual, las prepara
  `tools/pack-suelo.ps1` en `js/data/suelo.js` (`SS.SUELO_TEX`): reduce cada referencia a sus píxeles de verdad (la
  mediana de la mitad central de cada celda) y se queda con sus colores (k-medias: 8 el agua, 10 la lava y 9 la
  electricidad). El agua (104 × 64 px) y la electricidad (96 × 64) se repiten sin costuras; la lava (193 × 193) no se
  repite exactamente, pero casi no se nota. Fijas al mundo: casan entre sectores y entre charcos.
- **Colores de cada escenario** (`lut` en `js/suelo.js`): cada píxel guarda su papel (`ROLE`: base del césped, mota,
  hoja de una mata, franja, sombra, pétalo, junta, bloque claro…; los colores de cada charco y sus versiones en sombra)
  y cada escenario le da su color. El Bosque, los de la referencia; los demás (`SUELOS` en `js/terrain.js`: el color de
  la base del césped y el de los bloques), los mismos tonos movidos con ellos: el mismo cambio de matiz, la saturación en
  proporción y la luz sumada (en los temas poco saturados, como Marineford o Shibuya, las diferencias de luz crecen
  un poco para que se sigan distinguiendo las matas, la franja y los bloques). Los charcos, iguales en todos.
- **Cada sector se pinta píxel a píxel** (256 x 256 px, en un `ImageData`), en papeles y al final en colores, en este
  orden: el césped; los charcos (solo el líquido); las mesetas (su cara de arriba vuelve a ser césped si cae sobre el
  borde de un charco). Antes de pintarlos, las esquinas de los charcos y de las mesetas se redondean un poco en su
  máscara (`roundCorners`). Los desniveles solo se calculan en los sectores que los tienen (antes se mira una
  muestra cada 16 px) y, en ellos, solo en las filas con algo cerca. En un mundo cerrado (la arena del Coliseo Final y
  las grietas), en vez de charcos y mesetas, **su borde**: el marco cuadrado de bloques de la arena (`ARENA`: contorno, juntas,
  canto claro, sombra y dos tonos alternos), su sombra hacia dentro (3 px de sombra y 3 de tramado) y la oscuridad de
  fuera.
- **Sombras y nubes** (`js/world.js`): elipses a la resolución del suelo (`PR`: 1 px por px del juego desde el
  02-12-2026; antes, 2), con píxeles del mismo tamaño.
- **Rendimiento** (02-12-2026, con el dibujo de las referencias y el mundo cuadrado): pintar un sector cuesta ~3,4 ms
  de media (~7 ms el 5 % más lento, los que tienen mesetas y charcos; con las formas curvas, ~5 y ~9 ms; antes, a 0,5 px
  por píxel, ~10 ms y ~14-16 ms); construirlo (sus elementos y sus casillas de meseta y de charco), ~1 ms. (Cada bloque
  de meseta, cada lago y cada charco se calcula una vez por mundo y se guarda.) Se pintan con un presupuesto por fotograma (ver **Fluidez y sin tirones** y **Cómo se
  genera**).

**Elementos de los mapas** (19-11-2026): los obstáculos y la decoración plana de los siete mapas son los de las hojas
de pixel art que trajo el usuario (`Desktop\ANIME SURVIVOR\Terrenos\ELEMENTOS DE LOS MAPAS\`, una carpeta por mapa;
copiadas como `assets/terrain/src/<escenario>-elementos.png`: PNG de 1536 x 1024, o 1672 x 941 y 1448 x 1086, con fondo
transparente). «Grieta dimensional y jefe final» es el Coliseo Final. Son los mismos objetos que tenían los mapas,
redibujados en pixel art, y se quedan con sus ids y tipos; los de antes (los recortes ilustrados, las hojas
`<escenario>-objetos.webp` y su paso a pixel art de esa misma mañana) ya no salen: están en
`_retirado/elementos-anteriores/`.
- **Qué trae cada mapa** (157 objetos): el Bosque, 18 (3 árboles, 3 arbustos, 2 rocas, 2 muros, 3 de cajas, 3 postes y
  2 troncos; la piedra pequeña de antes viene pegada a la segunda roca); Marineford, 14; Namek, 22 (eran 28: sus 6
  manchas planas se quitaron la noche del 02-12-2026); Shibuya, 25 (las dos
  vallas y los dos conos vienen pegados de dos en dos y se separan por donde se tocan; la farola ya no está caída, sino
  en pie entre cascotes); el Palacio de las Sombras, 24 (el estandarte suelto, que no se usaba, se borró de su hoja,
  `palacio-elementos.png`, el 02-12-2026); el Continente Oscuro,
  21; y el Coliseo Final, 33. **Al Continente Oscuro le faltan** las 2 flores rojas, las 5 plantas grandes y las 10
  plantas pequeñas que se pisaban (tipo `mata`): su hoja nueva no las trae, así que ese mapa ya no tiene decoración
  plana. (El tipo `mata` de `KINDS`, sin uso desde entonces, se quitó el 02-12-2026, como `postes`; el `mata.png` de su
  hoja nueva sigue, como arbusto.)
- **Los prepara `tools/pack-elementos.ps1`** (unos 5 s los siete): `assets/terrain/<escenario>/elementos/<id>.png` y
  `js/data/elementos.js` (`SS.TERRAIN_ELEMENTS`). Para cada objeto de su lista (`$ELEMENTOS`: id, tipo, su caja en la
  hoja y n):
  - Lo recorta por su transparencia (alfa de 128 o más: el halo tenue de alrededor se queda fuera), con las piezas que
    caben enteras en su caja (no con un trozo del vecino).
  - Las hojas son pixel art dibujado a gran tamaño, unos 10 a 12 px de la hoja por píxel, pero sin una cuadrícula
    exacta (cada objeto, y a veces cada zona, tiene la suya). La herramienta mide el tamaño de píxel de los objetos
    grandes de la hoja (el que más bordes pone en las líneas de la cuadrícula y menos en el medio de las celdas) y se
    queda con el mediano (o con el fijado para su hoja, `px`: el de Namek, 8,7, el que salía con sus manchas planas,
    para que al quitarlas no cambiara el tamaño de los demás).
  - Lo pasa a la rejilla del suelo: cada píxel del dibujo, n píxeles del suelo (n · 0,5 px del juego). Cada píxel de la
    rejilla toma el color que más se repite alrededor de su centro (no la media, y así el borde suavizado de la hoja no
    deja rayas de tonos intermedios); los tonos casi iguales se unifican. Queda como en la hoja, en bloques nítidos de
    unos n x n píxeles. (Reducirlo primero a «sus píxeles de verdad» perdía detalle: las cuadrículas no son exactas.)
  - **n es de cada objeto**: el que le da el tamaño que tenía el objeto de antes del mismo sitio (las hojas copian la
    composición de las anteriores, que no estaban a escala entre sí), igual en los de una misma familia: de 3 (postes,
    conos, piedrecitas) a 7 (las setas gigantes, la puerta del coliseo) y 10 el emblema del Coliseo. Así cada uno mide
    lo de siempre (un árbol del Bosque, 80 x 87 px del juego; la puerta del Palacio, 215 x 86; el emblema, 160 x 129).
  - Su ancla: el centro de lo que hay en las filas de abajo (8 % de la altura) y la fila más baja; en los planos, el
    centro.
  - Con `-Scene <escenario>`, solo ese; con `-Preview <carpeta>`, una hoja por escenario con todos a su tamaño.
- **En la partida** (`js/terrain.js`): los objetos de cada escenario son sus elementos, cada uno a 0,5 px del juego
  por píxel y sin suavizar (`drawProp` en `js/world.js`). La caja de colisión sale de su tipo (`KINDS`: márgenes y
  fondo, o el tronco de los árboles) y su tamaño: va en su base (el tronco, los pies de la estatua, la base de la
  farola…). Los de menos de 800 px² del juego son rompibles (`small`; ver **Elementos rompibles**).
- Descargan unos 790 KB (los 163). Medido el 19-11-2026 (400 fotogramas caminando por cada mapa, con la partida
  movida desde la consola): ningún fotograma de más de 12 ms y ningún error; los obstáculos que salían entonces, de
  210 a 290 en 2048 x 2048 px (35 en la arena del Coliseo). Desde el 02-12-2026 son la mitad (ver **Cantidad de
  elementos**).

**Cómo se genera** (`js/terrain.js`: `cells`, `props` y `paint` de cada escenario; por sectores de 256 px, a medida
que se explora):
- **Casillas del sector** (`cells`): en casillas de 4 px del juego, cuáles son de meseta (`solid`) y de qué charco es
  cada una (`zone`: 1 agua, 2 lava, 3 electricidad); `null` si el sector no tiene. Las usan las colisiones y los efectos
  de los charcos (`js/world.js`).
- **Obstáculos** (`props`): como mucho uno por celda de 64 px (`G`), con más o menos probabilidad según la zona (un
  ruido: zonas más y menos pobladas) y la densidad, y su tipo según la zona de su sitio (`field`; pesos `grass` y `dirt`
  de `KINDS`: árboles y arbustos en una; cajas, postes, muros, troncos, rocas y piedras en la otra…). Los escenarios
  que eran de un solo suelo (Marineford, el Palacio y el Coliseo: `one` en `TUNE`) usan los de `dirt` en todas partes. Los postes sueltos (tipo `poste`) se ponen en filas de 2 o 3; los tipos con `row`, en filas con su
  separación.
  - Dos obstáculos grandes (`big`) no se pegan: de lado, al menos 80 px o la mitad de sus dos anchos (y, si uno mide
    más de 160 px, `WIDE`, se mira también a 2 y 3 celdas).
  - Ninguno sale en una meseta (tampoco en su cara de arriba) ni en un charco (`freeAt`), ni a menos de 120 px del
    origen.
- **Decoración plana** (manchas del suelo, grietas de hielo o de energía, trozos de enlosado…): aparte de los
  obstáculos, en su propia pasada, como mucho una por celda, con su frecuencia (`freq` en `KINDS`, × `FLAT_K` y ×
  `flat` de `TUNE`), sin quitarles sitio; tampoco en mesetas ni charcos. Va tumbada en el suelo, por debajo de todo, y
  se pisa.
- Los obstáculos son sólidos: su base (la caja de colisión de su tipo) frena al personaje y a los enemigos, y la de los
  que no son pequeños también a los proyectiles. Se dibujan por profundidad con el personaje.
- **Suelo** (`paint`; ver **Suelo en pixel art**): se guardan los 30 últimos sectores pintados; los que se ven y aún
  no están pintados se pintan con un presupuesto por fotograma, y uno de cada dos fotogramas se deja pintado uno de los
  de alrededor, para que al llegar no haya tirones.

**Añadir un escenario**: una entrada en `SUELOS` (`js/terrain.js`) con sus dos colores, `cesped` (el que toma la base
del césped) y `pared` (el de los bloques de tierra de los desniveles), los de su temática; sus elementos, en una hoja de pixel art con fondo transparente (`assets/terrain/src/<escenario>-elementos.png`),
que se añaden a `$ELEMENTOS` en `tools/pack-elementos.ps1` (id, tipo, caja y n) y se pasan con `powershell
-ExecutionPolicy Bypass -File tools\pack-elementos.ps1 -Scene <escenario>` (con `-Preview <carpeta>`, una hoja para
revisarlos); los tipos nuevos, en `KINDS`; y, si hace falta, su entrada en `TUNE` (su densidad, sus pesos de algún tipo,
`one`, `flat` o una arena). `js/terrain.js` registra cada escenario de `SUELOS` como un bioma con su nombre; para que un
terreno de la partida lo use, se pone en su entrada de `SS.TERRAINS`, `SS.RIFT_TERRAIN` (las grietas) o
`SS.FINAL_TERRAIN` (la batalla final; desde el 05-12-2026, el Santuario Celestial, dibujado aparte por `js/cielo.js`)
(`js/data/levels.js`), con su nombre y su color: todo terreno necesita el suyo (no hay suelo neutro). Se ve sin jugar en
`dev/world.html?b=<escenario>&boxes=1`: con `boxes=1`, las cajas de colisión de los elementos (en magenta) y las
casillas de meseta (en cian) y de charco (agua en azul, lava en rojo y electricidad en amarillo); con `anim=1`, se
mueven las nubes y los brillos de los charcos.

## Añadir contenido

- **Personajes:** en `js/data/characters.js` (el formato está descrito al principio del archivo) y su id en `SS.CHAR_ORDER`.
- **Iconos ilustrados de la interfaz:** pon la imagen (webp o png, fondo transparente, una sola figura, a cualquier tamaño)
  en `assets/ui/src/<grupo>/<nombre>.webp` y ejecuta `powershell -ExecutionPolicy Bypass -File tools\pack-icons.ps1`.
  Recorta la figura, la centra en un cuadrado de 128 px (`-SIZE`) con 4 px de margen (`-PAD`), la reduce promediando
  (sin oscurecer los bordes) y limpia el alfa de la compresión. Escribe `assets/ui/<grupo>/<nombre>.png`. Las imágenes
  cuyo nombre empieza por `_` se ignoran. Los del menú principal están en el grupo `menu`, con la clave de cada opción
  como nombre.
  **Ojo: rehace todos los iconos**, no solo el nuevo. Desde el 05-12-2026, con el lector de WebP de Windows de ahora,
  los que salen de un `.webp` quedan con hasta 3/255 de diferencia en algún canal (invisible) respecto a los guardados
  (del 21-11-2026); los de las pasivas (de `.png`) salen idénticos. Al añadir `i_tipos` se devolvieron los demás a su
  versión anterior (de la copia de `Desktop\ANIME SURVIVOR\assets\ui\`), para no cambiar nada más que el nuevo.
  Desde el 07-12-2026 se puede rehacer solo alguno: `-Only i_lock,i_gear` (sus nombres sin extensión; también
  `flecha-borde` o el id de una pasiva). Si el dibujo trae alrededor un brillo o una sombra semitransparente, añade su
  nombre a `$HALO`: se queda solo con lo opaco (alfa ≥ 224).
- **Animaciones de un personaje**: hoy todos los personajes y jefes son exportaciones de PixelLab (ver **Exportación de
  PixelLab**, más abajo). (Hasta el 02-12-2026 `tools/pack-characters.ps1` también empaquetaba ilustraciones en alta
  resolución: una imagen por animación con `fx.webp` para los efectos, las hojas en 8 direcciones de Luffy con
  `$SHEET_NAMES`, la hoja única de lado con `$SHEET_ROWS` y sus escalas en `$SCALE` y `$FX_SCALE`. Escribía `hd`, `fx` y
  vistas fijas, que el juego ya no lee, así que se quitó; una carpeta sin `metadata.json` se omite con un aviso. Copia
  en `_retirado/limpieza-2026-12-02/tools/pack-characters.ps1`.)
  - **Animaciones que usa el juego** (desde el 02-12-2026): reposo (`idle`), correr (`run`; también `walk`, más despacio,
    si la hoja la trae: hoy, los jefes), ataque con el puño (`punch`; también el gesto al lanzar técnicas), golpe
    recibido (`hurt`) y derrota (`dead`). Si un diseño aún no trae alguna, se conserva la anterior. (La celebración,
    `cheer`, y los huecos de levitar, dash, start, ult, heavy y kick, que ya no usaba nada, se quitaron ese día.)
    Fotogramas: se usan todos los que trae cada animación (al menos 4). Ver **El personaje siempre mira hacia donde
    ataca** en **La partida**.
  - Se pasa `powershell -ExecutionPolicy Bypass -File tools\pack-characters.ps1`: guarda `assets/characters/<id>.png`,
    `js/data/charsheets.js` y su retrato (`assets/portraits/<id>.png`).
    - Con `-Only id1,id2` procesa solo esos personajes (unos 3 s cada uno) y deja los demás como estaban en
      `js/data/charsheets.js` y `js/data/portraits.js` (en el mismo orden que una pasada completa, que tarda unos 3 minutos).
  - En su ficha, `sheet: { h, dirAnims }` indica su altura en px del juego y cómo es cada animación (ver **Salida**, más
    abajo; una hoja dibujada solo de lado usaría `anims`, con `row`/`f` y `pick`; `fps`, `once`, `hit` y `ev`: eventos ligados a un fotograma, con `shake` para que tiemble la cámara, y `ring`
    para que salga un anillo que se expande, con `ringR` de radio y `ringW` de grosor). Nombres que usa la partida:
    `idle`, `walk`, `run`, `punch`, `hurt` y `dead` (solo `idle` es obligatoria). El formato está descrito en
    `js/sprites/anim.js`. (Los ataques de la ficha, `attacks`, con su `sfx`, `hitSfx`, `far`, `pull`, `radial`, `stun` y
    `heal`, la caída al acabar, `fall`, los efectos de `fx.webp` en los eventos y los nombres `start`, `dash`, `ult`,
    `heavy`, `kick`, `levitate` y `cheer` se quitaron el 02-12-2026.)
  - **Exportación de PixelLab** (pixel art animado en las 8 direcciones; Naruto): se copia la exportación tal cual en
    `assets/characters/src/<id>/` (su `metadata.json` y la carpeta que trae) y se pasa la herramienta (`Pack-PixelLab`;
    unos 2 s). Fondo ya transparente: no se quita nada ni se reducen colores.
    - **Jefes de las grietas** (Kurama): igual, en `assets/bosses/src/<id>/`. Su tira va a `assets/bosses/<id>.png` y
      sus recortes a `js/data/bosssheets.js` (`SS.BOSS_SHEETS`), sin retrato; su ficha, en `SS.BOSSES`, y el juego la
      pide como `'boss:<id>'` (así un jefe puede llamarse como un personaje). `-Only <id>` vale para los dos.
    - **Sin reposo animado** (Kurama): el reposo es la imagen quieta de cada dirección (`rotations/`), un fotograma.
    - **Direcciones cambiadas, rotas o que faltan**: en `$PL_DIRFIX` se indica qué carpeta usar para cada dirección del
      juego: `'<dirección>'` en todas las animaciones (en Kurama, la que llama este mira a la izquierda) o
      `'<animación>/<dirección>'` solo en una (con su nombre del juego: `'punch/north'`), y `'~<carpeta>'` para usarla
      reflejada. Si falta una dirección y no se indica, se usa una variante suya (PixelLab a veces deja dos:
      `east-61416e15`) o la opuesta reflejada, con un aviso. Conviene revisar las 8 direcciones de cada animación de cada
      exportación nueva, fotograma a fotograma: a veces el personaje se gira hacia la cámara a mitad de la animación.
    - **Nombres**: PixelLab llama a cada animación como el principio de su prompt
      (`Collapse_the_knees_and_sink_the_torso_low_to_the_g`) o como se la haya renombrado (`ATACK`, `derrota`,
      `golpe_recibido`); la herramienta la reconoce por sus palabras, en inglés o en español (`$PL_KEYS`:
      defeat/derrota (o derota)/collapse → `dead`, recoil/hit/impact/recibido → `hurt`
      (`React_to_a_sudden_hit_with_a_sharp_recoil_snapping`), attack/atack/ataque/atacar/lowers
      (`lowers_their_body_bends_their_knees_leans_their_to`) → `punch`, running → `run`, walk/caminar → `walk`,
      idle/idle_breathing → `idle`). Levitar y celebrar ya no se reconocen (el juego no las usa desde el 02-12-2026).
      Si no la reconoce, avisa y la salta; si trae dos para el mismo nombre (como Zoro, con dos ataques, hasta que se
      borró el segundo el 02-12-2026), usa la primera y avisa.
      Se indica en `$PL_NAMES` (`'<id>/<carpeta>' = 'nombre'`, `'-'` = no se usa).
    - **Salida**: una fila por fotograma (`idle-1`, `idle-2`… `punch-9`) con las 8 direcciones en columnas, en el
      orden del juego (arriba, arriba-derecha, derecha, abajo-derecha, abajo, abajo-izquierda, izquierda y
      arriba-izquierda); en la ficha, `dirAnims` dice qué filas forman cada animación
      (`run: { rows: ['run-1', …, 'run-8'], fps: 14 }`; `side`: la columna que se usa de lado, en los menús y como
      enemigo, por defecto la de la derecha). Retrato: el reposo de frente (`$PORTRAIT_COL`), ampliado sin suavizar.
    - **Filas que no se guardan** (`$PL_SKIP`, desde el 02-12-2026: 61 entradas, con el Devorador): las que no usa
      ninguna animación de su ficha (`dirAnims`; los jefes, en `SS.BOSSES`), como el 1.º fotograma del ataque y del
      golpe recibido (el reposo) o los últimos de un ataque que se gira hacia delante. Las demás filas conservan su
      nombre (`punch-2` sigue siendo `punch-2`). Para usar una de ellas, se quita de `$PL_SKIP` y se vuelve a pasar la
      herramienta con `-Only <id>`. `idle-1` no se puede quitar (da la altura y el retrato).
    - **Ancla**: cada fotograma viene en su propio lienzo (128×128, o 132 y 136 en las animaciones, crecido por igual
      hacia los lados) con el personaje en el mismo sitio: el centro del lienzo es su posición, también al girarse, y
      el suelo, 45 px por debajo (el punto medio de los pies del reposo en las 8 direcciones). Así se conservan los
      desplazamientos del dibujo (se eleva al levitar, se echa atrás al recibir un golpe, cae al suelo). Correr y caminar
      no vienen colocados igual, así que en cada dirección se llevan al sitio del reposo (la mediana del centro y de
      los pies de sus fotogramas); la herramienta escribe cuánto mueve cada una.
  - **Pixel art en pantalla** (`crisp` y `scaled` en `js/sprites/anim.js`; en partida, en la Colección, donde además
    se encuadra como las ilustraciones, y en el fondo del menú): si cada píxel de la hoja puede ocupar un
    número entero de píxeles de pantalla cambiando el tamaño del personaje un 10 % como mucho, se dibuja así,
    directamente y sin suavizar. Si no (el Naruto de 92 px a 56 px del juego en una pantalla de 1080 px: 2,4 píxeles de
    pantalla por píxel), se dibuja a su tamaño: cada fotograma se amplía sin suavizar al múltiplo entero siguiente y se
    reduce con suavizado (píxeles cuadrados y nítidos, solo sus bordes suavizados), y se guarda hecho, como las
    ilustraciones. Antes siempre se redondeaba a la escala entera, y Naruto salía hasta un 19 % más pequeño.
  - El formato antiguo de pixel art (una sola hoja `assets/characters/src/<id>.png` con todas las filas, fondo liso de color) sigue funcionando:
    se le quita el fondo, se reducen sus colores a una paleta (`$PALETTE`) y se dibuja como el de PixelLab.
- **Enemigos:** de momento son los personajes; su vida, daño, ritmo, rarezas y demás se retocan en `FOE`, al principio
  de `js/game.js`. Los que usan de su ficha: su rareza, su velocidad (`stats.spd`) y sus animaciones `idle`, `walk`,
  `run`, `punch` (golpe cuerpo a cuerpo, con su `hit`, y gesto al lanzar el Tirador) y `dead` (`FOE_ANIMS`); y, si se
  quiere fijar, `foeSkill: 'tirador'` (el único perfil de enemigo que queda) con `foeShot`: el diseño de su proyectil
  (`'sombra'`, `'viento'`, `'relampago'`, `'roca'`, `'agua'` o `'fuego'`). (`heavy` y los perfiles Onda, Rayo y
  Meteorito individual se quitaron el 02-12-2026.)
- **Escenarios (terrenos):** todos tienen el mismo terreno; uno nuevo es una entrada en `SUELOS` (`js/terrain.js`) con
  sus dos colores, sus elementos (`tools/pack-elementos.ps1`) y, si hace falta, su `TUNE`, y se pone en `SS.TERRAINS`,
  `SS.RIFT_TERRAIN` o `SS.FINAL_TERRAIN` (`js/data/levels.js`): ver **Añadir un escenario**, en **Terreno de los
  mapas**. (El de la batalla final, el Santuario Celestial, es otra cosa: se dibuja aparte, ver **Santuario Celestial**.) Las mesetas, los
  charcos y los elementos rompibles salen solos (sus números, en `HIGH`, `ZONE` y `SMALL_AREA` de `js/terrain.js`, y lo
  que hacen, en `ZONES` y `PROP_BREAK` de `js/game.js`).
- **Habilidades activas del jugador (técnicas) y técnicas de los enemigos:** cada una en su perfil de `js/attacks.js`
  (ver **Perfiles de ataque**). Jefes: en `js/data/levels.js` (formato al principio del archivo; las habilidades
  enemigas antiguas, `SS.ENEMY_SKILLS`, y los esbirros, `SS.ENEMIES`, se quitaron el 02-12-2026). Habilidades
  pasivas (mejoras de subida de nivel): en `js/data/jutsus.js` (ver **Perfiles de mejora**). Las dos, en **Habilidades del jugador: activas y pasivas**.

## Habilidades del jugador: activas y pasivas

Lo que el personaje consigue y mejora al subir de nivel en partida es de dos clases:

- **Habilidades activas** (las técnicas): se lanzan solas cada pocos segundos y son lo único con lo que el jugador hace
  daño. Cada una es de uno de los 12 **tipos de ataque** del jugador (5 hasta el 04-12-2026, cuando llegaron el Proyectil
  teledirigido, las Invocaciones y la Trampa sobre enemigo, y el 05-12-2026, las Armas orbitales, las Torretas
  estáticas / Minas en el terreno y, por la noche, el Barrido horizontal y el Ataque frontal con evolución radial, este
  con su mecánica nueva: el de ese mismo día, que golpeaba hacia donde miraba el personaje, se quitó antes, a petición;
  sus perfiles en
  `js/attacks.js`, ver **Perfiles de
  ataque**) y, dentro de cada tipo, hay **ataques con nombre** (el diseño concreto: Rasen Shuriken, Kamehameha…). Suben
  hasta el nivel 5 (`SS.JUTSU_MAX_LVL`) y se llevan **hasta 4 distintas a la vez** (`SS.MAX_SLOTS`; desde el
  28-11-2026, a petición; del 20-11-2026 hasta entonces, 5, y antes, 6): la **build** de la partida, que puede mezclar
  cualquier tipo. Con las 4, al subir de nivel ya solo se ofrece mejorarlas (y las pasivas). **Cada personaje solo usa
  las de su tipo** (desde el 05-12-2026: ver **Cada personaje, solo con las técnicas de su tipo**; del 18-11 al
  05-12-2026 todas servían para todos y ninguna tenía dueño, ni siquiera el Rasen Shuriken). **No hacen
  retroceder a los enemigos** (desde el 28-11-2026, a petición; ver `hitEnemy`): ni ellas ni Nero. (Sus `kb`, que
  seguían escritos sin usarse, el tirón de los golpes que atraían hacia su centro, `pull`, el de las zonas que atraían
  y el aturdimiento, la ralentización y las quemaduras se quitaron el 02-12-2026.)
  - **Técnicas al máximo, con borde blanco** (28-11-2026, a petición): lo que se lanza con la técnica en su nivel
    máximo (`SS.JUTSU_MAX_LVL`, el 5) lleva `max` (lo marca `SS.Weapons` mientras la lanza, también la de los clones
    del Kage Bunshin; sus impactos lo heredan) y se dibuja con un **borde blanco** de un píxel del juego, como el rojo
    de los enemigos: proyectiles, rayos, círculos, meteoritos (su marca, su aparición, su caída y su explosión),
    destellos e impactos. `drawArt` (`js/attacks.js`) lo dibuja desde la celda ya reducida a su tamaño en la pantalla
    con su borde (`outlinedCell`): la silueta de lo bastante opaco (alfa > 100: los brillos suaves no se vuelven una
    mancha) ensanchada a lo ancho y a lo alto, solo el anillo de fuera (debajo de lo semitransparente no hay blanco), y
    la celda encima. Los rayos, por tramos de esa misma celda: los tramos de los extremos llevan el borde de fuera.
    Se hacen la primera vez que se dibujan, como mucho 3 ms por fotograma (`OL_BUDGET`; si no da tiempo, ese fotograma
    va sin borde), y se guardan los últimos 300 (`OL_MAX`). Medido con 4 técnicas al máximo: lo mismo que sin borde.
    El dibujo de las técnicas del jugador pasa por un envoltorio (tras `PLAYER`) que da a `drawArt` el `max` y la
    resolución de la partida.
  - **Salen fuera del personaje** (28-11-2026, a petición: que sus propias técnicas no le tapen nunca):
    - **Proyectiles** (Proyectil recto y Estallido): aparecen donde su dibujo ya no toca el cuerpo de quien los lanza
      (antes, a 5-6 px de él). El cuerpo es una elipse alrededor de su dibujo en reposo, centrada a media altura, con
      la mitad de su ancho y de su alto más 2 px (`bodyOf`); el dibujo del proyectil, lo que ocupa de verdad en su celda
      (`measureArt`, medido una vez al entrar la técnica en la build o mientras se elige, `SS.warmJutsuArt`; sin medir,
      la celda entera), cubierto con una cápsula (`extentOf`, `launchDist`). Con Naruto: el Rasen Shuriken, a ~35 px
      de su pecho; las Cartas de Póker, a ~38 de lado y ~63 hacia arriba (por encima de la cabeza). Llegan igual de
      lejos (su vida se acorta lo que se adelantan), y lo que haya entre el personaje y donde aparecen lo golpean al
      salir, del más cercano al más lejano (`sweepOut`; el Estallido, que no atraviesa, solo al primero): los
      enemigos pegados al personaje siguen recibiendo. Si un edificio corta ese tramo, se acaban en él.
    - **Rayos** (Ataque distante en línea): su dibujo empieza donde su tramo de salida ya no toca el cuerpo
      (`beamExtent`; el Kamehameha, a ~38 px); el daño sigue saliendo desde el personaje.
    - El **círculo** va debajo de los personajes y los **meteoritos** caen sobre los enemigos: no salen de él. Para lo
      que aun así le caiga al lado (una explosión, un impacto), **el personaje se vuelve a dibujar encima de sus
      técnicas** cuando alguna le pilla cerca (`render` en `js/game.js`: sus proyectiles y los efectos de sus
      técnicas, luego él, y después lo de los enemigos). Un enemigo que esté justo delante y pegado a él puede quedar
      entonces por detrás. Los números de daño siguen por encima de todo.
- **Habilidades pasivas** (los perfiles de mejora, en `js/data/jutsus.js`, ver **Perfiles de mejora**): no atacan;
  suben una estadística del personaje. Se llevan todas a la vez y cada una sube hasta su nivel máximo.

En la fila de subida de nivel se ve de qué clase es cada una: junto al nombre, en etiquetas, **«Activa · <tipo>»** (en
naranja; el tipo, el `tag` de su perfil: Proyectil, Línea…) o **«Pasiva · <mecánica>»** (en celeste; solo «Pasiva» cuando
se llama igual que su mecánica, como Potencia y Vitalidad), con «NUEVA» delante si aún no se tiene o el nivel que sube
(`Nv 2 → 3`). («NUEVA» se escribe «Nueva» y la pone en mayúsculas el CSS: en mayúsculas, el extractor de textos la
tomaba por una constante y no se traducía.) En la pausa salen en dos grupos, «Habilidades activas» y «Habilidades pasivas». En el HUD (desde el
20-11-2026; antes, todas juntas debajo de la vida):
- **La build de ataques, abajo en el centro** (`#hud-build`): sus 4 huecos (5 hasta el 28-11-2026), algo transparentes
  para no estorbar, con el icono y el nivel de cada ataque (la ★ de los evolucionados se fue con las evoluciones el
  02-12-2026); los huecos aún libres, apenas
  marcados. **Un ataque en su nivel máximo** (el 5) lleva su hueco **rodeado por un trazo blanco** (`.hs.max`: el
  borde, blanco en vez de lila, y 1 px más por fuera; desde el 28-11-2026, a petición), y **su propio dibujo en la
  partida, también** (ver **Técnicas al máximo, con borde blanco**, abajo). Cada hueco mide 51 px
  (`--hs`; el 21-11-2026 se agrandó dos veces un 50 % y luego se redujo un 25 %: 30 → 45 → 68 → 51), con el icono, su
  número y la separación en proporción. En el móvil, si no caben los 4 a lo ancho, se encogen lo justo (en uno de 375
  caben a 51), y el botón del dash, si se lleva, sube a justo encima de la build para no pisarla (hasta el 02-12-2026,
  también el del definitivo).
  **A su izquierda, la habilidad especial** (21-11-2026), si se lleva: un hueco más, del mismo tamaño, 7 px apartado,
  con el borde y un brillo del color de la habilidad (`.hs.spec`). Con ella son 6 huecos (`.has-spec`): en el móvil se
  encogen para que quepan los 6 (en uno de 375, a 49 px).
- **Las técnicas pasivas, arriba a la izquierda, debajo de la vida** (`#hud-slots`, al lado de la cara del personaje),
  con sus cargas. (Hasta el 11-12-2026 iban aquí también las habilidades pasivas de subir de nivel, con su nivel; a
  petición, «quita las mejoras que salen aquí, deja solo las que te otorgan las pasivas»: siguen en la pausa. La
  habilidad especial iba aquí delante hasta el 21-11-2026.)
- **La cara del personaje** arriba a la izquierda (no el personaje entero): un cuadrado con su cabeza, recortado en el
  juego de su retrato (`assets/portraits/<id>.png`, el personaje de pie) en cuanto se descarga: lo que ocupa el dibujo va
  de arriba abajo con un alto H, y la cabeza es el cuadrado de H × 0,42 de lado de arriba, centrado de lado en el pelo y la
  cara (`faceRect`, en `js/ui.js`). Revisadas las 40: solo Brook, Chopper y Franky, con el gorro o el pelo muy alto,
  llevan un ajuste (`FACE_FIX`). Sin retrato, un icono neutro (`noArt()`, con `i_user`; hasta el 02-12-2026, el
  emblema de su clan).

**Habilidades pasivas** (mecánica → nombre con el que aparece en partida):

| Mecánica | Perfil (id) | Nombre en partida |
| --- | --- | --- |
| Potencia | `potencia` | **Potencia** |
| Velocidad | `velocidad` | **Agilidad** |
| Imán | `iman` | **Bolsa imantada** |
| Síntesis | `regeneracion` | **Regeneración** |
| Vitalidad | `vitalidad` | **Vitalidad** |
| Aprendizaje | `aprendizaje` | **Sabelotodo** |
| Coraza | `armadura` | **Armadura** |
| Velocidad de cast | `casteo` | **Manos ágiles** |

(Hasta el 18-11-2026 se llamaban Furia Interior, Paso Veloz, Aura Magnética, Aliento Vital, Corazón Indomable, Mente
Prodigiosa, Piel de Acero y Manos Ágiles; los ids no cambian, así que las partidas y las cuentas guardadas siguen igual.)

**Habilidades activas** (tipos de ataque y estado de sus diseños; solo salen en partida los que tienen diseño):

| Tipo de ataque | Perfil (id) | Diseños | Estado |
| --- | --- | --- | --- |
| Proyectil recto | `recto` | Rasen Shuriken, Bijudama, Kunai Gigante, Chidori, Flecha de Fuego, Katon, Ráfaga de Ki, Tajo Antimagia, Aliento de Salamander, Doble Ametralladora, Flecha de Susanoo, Pheasant Beak, Agujas de Manipulación, Ice Block Partisan, Karate Gyojin, Memory Bomb, Mero Mero Mellow, Rasengan, Spirit of Zephyr | Ya tiene diseños; faltan muchos más por añadir |
| Ataque distante en línea | `linea` | Kamehameha, Cadena de Juicio, Kanmuru, Proporción, Dragón del Mar, Puño del Dragón, Boro Breath, Cañón de Relámpago, Makankōsappō, Máximo Uzumaki, Rayo de Ira, Desert Spada, Dragón de Madera, Hiken, Spirit Storm, Transferencia Mental | Ya tiene diseños; faltan muchos más por añadir |
| Ataque en círculo bajo el jugador | `circulo` | Black Hurricane, Destello Negro, Diable Jambe, Flor de Cerezo, Onda Explosiva, Barrera Androide, Black Hole, Bungee Gum, Jardín de Sombras, Zarzas, Ice Age, Spiritual Message, Tatsumaki, Tsukuyomi | Ya tiene diseños; faltan muchos más por añadir |
| Estallido de proyectiles | `estallido` | Cartas de Póker, Cuchillas de Viento, Espada de Ki, Pound Ho, Arcilla Explosiva, Discurso Maldito, Fantasmas Kamikaze, Magatama, Palma Radial, Refracción de Espejos, Bosque de Árboles, Gran Tornado, Manos de Serpientes Ocultas, Pop Green | Ya tiene diseños; faltan muchos más por añadir |
| Meteoritos | `meteoritos` | Meteorito devastador, Espadas de Luz, Resonancia, Vacío Púrpura, Júpiter, Lluvia de Hielo, Supernova, Moko Meteoro, El Thor, Icefall, Invocación de Rika, Mil Fleur, Multiplicidad de Almas, Puño de Roca, Raíces Malditas, Sables, Telequinesis, Kirin (diseño nuevo) | Ya tiene diseños; faltan muchos más por añadir |
| Proyectil teledirigido (04-12-2026) | `teledirigido` | Death Meteor, Misil de Tiburón de Agua, Thunder Shark Tempo | Ya tiene diseños; faltan muchos más por añadir |
| Invocaciones (04-12-2026) | `invocacion` | Death Swarm, Manipulación de Espíritus Malditos | Ya tiene diseños; se pueden añadir más criaturas |
| Trampa sobre enemigo (04-12-2026) | `trampa` | Amaterasu, Costura de Sombras, Enjambre de Insectos, Brotes Malditos, Ilusión Demoníaca: Atadura del Árbol | Ya tiene diseños; faltan muchos más por añadir |
| Armas orbitales (05-12-2026) | `orbital` | Puños Relámpago | Ya tiene un diseño; faltan muchos más por añadir |
| Torretas estáticas / Minas en el terreno (05-12-2026) | `desplegable` | Magic Cannon Flower (torreta), Muro de Tierra (mina que se queda como muro) | Ya tiene diseños; faltan muchos más por añadir |
| Barrido horizontal (05-12-2026, por la noche) | `barrido` | Onda Cortante de Agua, Tsunami de Arena, Corte Dimensional, Thunderbolt, Soul Parade, Kiai | Ya tiene diseños; faltan muchos más por añadir |
| Ataque frontal con evolución radial (05-12-2026, por la noche) | `frontal` | Calidus Brachium, Gomu Gomu no Gatling | Ya tiene diseños; faltan muchos más por añadir |
| Ataque de teletransporte encadenado (05-12-2026) | `teletransporte` | Botas de Rayo, Hiraishin Asalto Relámpago, Shishi Sonson | Ya tiene diseños; faltan muchos más por añadir |
| Ataque en círculo a distancia (05-12-2026) | `zona` | Atadura Psíquica, Ataúd de Arena, Danza de Decapitación Rápida, Desmantelar, Lazos del Destino, Room, Oni Giri | Ya tiene diseños; faltan muchos más por añadir |

## Perfiles de ataque

Cada tipo de ataque tiene su **perfil exclusivo** en `js/attacks.js` (`SS.ATTACKS[id]`), con todo lo suyo junto: qué
hace (su mecánica), sus números (`base`), sus 5 niveles (`levels` y sus textos `t`), cómo se lanza (`fire` / `cast`) y
cómo se dibuja (`draw`), con su **diseño** (`art`). Cada perfil es también una **técnica genérica** que sirve para todos
los personajes; ninguna tiene aún diseño (la de las Invocaciones lo tuvo unas horas el 04-12-2026, con sus dos
criaturas como diseños de su perfil y su propio icono, `icon`, que aún admite un perfil; luego se separaron en dos
ataques con nombre): se dibujan con formas provisionales de su color (orbes, rayos,
círculos) y su icono en el HUD y en la subida de nivel es, de momento, el pergamino genérico.

**Solo salen en partida los ataques que tienen diseño** (al menos una parte en su `art`; el Tirador, en sus `shots`).
Los demás siguen en el código, con su mecánica y su dibujo provisional, pero de momento no se usan: las técnicas no se
ofrecen al subir de nivel, no se llevan de inicio y no salen en las misiones («Inflige … de daño con…»); un perfil de
enemigo sin diseño tampoco se lanzaría (hoy el único que queda, el Tirador, lo tiene). En cuanto un
ataque recibe su diseño, vuelve a salir solo (`ready`, al final de `js/attacks.js`; `SS.jutsuReady` y
`SS.foeSkillReady`). Hoy salen: del jugador, el **Rasen Shuriken**, la **Bijudama**, el **Kunai Gigante**, el **Chidori**, la
**Flecha de Fuego**, el **Katon**, la **Ráfaga de Ki**, el **Tajo Antimagia**, el **Kamehameha**, la
**Cadena de Juicio**, el **Kanmuru**, la **Proporción**, el **Dragón del Mar**, el **Puño del Dragón**, el **Black
Hurricane**, el **Destello Negro**, el **Diable Jambe**, la **Flor de Cerezo**, la **Onda Explosiva**, las **Cartas de
Póker**, las **Cuchillas de Viento**, la **Espada de Ki**, el **Pound Ho**, el **Meteorito devastador**, las **Espadas
de Luz**, la **Resonancia**, el **Vacío Púrpura** y los 25 de la segunda tanda del 20-11-2026 (5 rayos, 5 círculos, 6
estallidos, 5 meteoritos y 4 proyectiles: ver «Ataques con nombre»); de
los enemigos, el **Tirador**. Desde el 04-12-2026, también los tres de **Proyectil teledirigido**: el **Death
Meteor**, el **Misil de Tiburón de Agua** y el **Thunder Shark Tempo**; los dos de **Invocaciones**: el **Death Swarm** y
la **Manipulación de Espíritus Malditos**, y los cinco de **Trampa sobre enemigo**: el **Amaterasu**, la **Costura de Sombras**, el
**Enjambre de Insectos**, los **Brotes Malditos** y la **Ilusión Demoníaca: Atadura del Árbol**. Desde el 05-12-2026, el
primero de **Armas orbitales**: los **Puños Relámpago**, y los dos de **Torretas estáticas / Minas en el terreno**: la
**Magic Cannon Flower** y el **Muro de Tierra**, y esa noche, los seis de **Barrido horizontal**: la **Onda
Cortante de Agua**, el **Tsunami de Arena**, el **Corte Dimensional**, el **Thunderbolt**, **Soul Parade** y el
**Kiai**, y el de **Ataque frontal con evolución radial**: **Calidus Brachium**; y los tres de **Ataque de
teletransporte encadenado**: las **Botas de Rayo**, el **Hiraishin Asalto Relámpago** y el **Shishi Sonson**. Fuera de
partida: las 13 técnicas genéricas (Proyectil recto,
Ataque distante en línea, Ataque en círculo bajo el jugador, Estallido de proyectiles, Meteoritos, Proyectil
teledirigido, Invocaciones, Trampa sobre enemigo, Armas orbitales, Torretas estáticas / Minas en el terreno, Barrido
horizontal, Ataque frontal con evolución radial y Ataque de teletransporte encadenado). (Ese mismo día hubo otro **Ataque frontal** con el mismo Calidus
Brachium, que golpeaba hacia donde miraba el personaje: se quitó entero, a petición, con su copia en `_retirado/`, y
volvió esa noche con la mecánica nueva; el diseño del Calidus se recuperó de la papelera de reciclaje.) (La Onda, el Rayo y el Meteorito
individual de los enemigos, que tampoco tenían diseño, se quitaron el 02-12-2026.)

Además, cada tipo puede tener **ataques con nombre** (`NAMED`, al final de `js/attacks.js`): un ataque concreto de ese
tipo, con su nombre, su diseño, su color y su icono, que usa la mecánica y los niveles de su perfil (y, si hace falta,
algún número propio en `base`).

**Cada personaje solo usa los ataques de su tipo** (desde el 05-12-2026, a petición: la tabla de tipos, `SS.jutsuFits`;
ver **Cada personaje, solo con las técnicas de su tipo**). Ningún ataque tiene dueño: se ofrecen al subir de nivel a
todos los personajes de su tipo (del 18-11 al 05-12-2026, a todos), también el Rasen Shuriken, y las técnicas genéricas
cuando tengan diseño y tipo (antes del 18-11-2026, un ataque podía ser de un personaje, con `char`: solo le salía a él y
le quitaba la genérica de su tipo; ya no existe). Lo único de cada personaje es su ficha (`js/data/characters.js`): su
técnica inicial gratis (`start`; hoy solo Naruto, con el Rasen Shuriken; los demás, la primera de su tipo:
`Save.freeStart`; las demás se compran en su Entrenamiento, ver arriba) y sus favoritas (`pool`), que le salen algo más
a menudo al subir de nivel (peso 2,6 en vez de 1,3) si son de su tipo.

Dos formas de pedir un diseño:
- **«Añade este diseño de ataque al perfil: Proyectil recto»**: el diseño de la técnica genérica (el `art` del perfil).
- **«Añade este nuevo ataque: tipo Proyectil recto, nombre Rasen Shuriken»** (y de quién es): un ataque con nombre.

Las imágenes se guardan en `assets/attacks/<id>/` (el original en `src/`) y se describen en el `art`, parte por parte
(las partes que admite cada perfil están en su `parts` y en la lista de abajo). Cada parte es una imagen o una
secuencia de fotogramas en cuadrícula: `{ src, cols, rows, n, w (ancho de la celda en px del juego), ax, ay (anclaje,
de 0 a 1 en la celda), rot (gira hacia donde va: la imagen debe mirar a la derecha), stretch (se estira entre el origen
y el final: rayos; alto = grosor × hk), cap (con stretch, `[izq, der]`: fracciones de la celda que no se estiran, como
la bola de salida y la punta; solo se estira el tramo del centro y `ax` es el punto que va en el origen), tile (con cap:
el tramo del centro se repite a su tamaño en vez de estirarse, como los eslabones de una cadena; con `[y0, y1]`, solo esa
franja de alto, y lo de encima y debajo se estira), reach (con cap: cuánto mide el rayo dibujado en cada momento,
`[[segundos, k], …]`, con k = 0 su largo natural, la celda tal cual, y k = 1 el largo entero; así lo que aún se forma,
como un anillo o un dragón pequeño, no se deforma, y luego el rayo sale disparado hasta el final; el daño sigue siendo de
golpe), flip (con rot o stretch: hacia la izquierda se voltea de arriba abajo, para que un dragón no salga boca abajo),
mirror (sin rot: no gira, pero hacia la izquierda se voltea de lado; desde el 04-12-2026, para el mordisco del Tiburón de
Agua, que mira hacia donde iba el tiburón con el chapoteo siempre hacia arriba; los impactos llevan la dirección del
proyectil, `a`); en el impacto
de un proyectil (`hit`), también `dur` (lo que dura, en s; si no, 0,2) y `foot` (sale a los pies del enemigo al que da,
en vez de donde está el proyectil: la columna de fuego de la Flecha de Fuego) }` y qué fotograma toca: `phases` (fases seguidas, `[[primero, último, segundos], …, [primero,
último]]`, la última ocupa el resto de su vida), `fps` (en bucle) o, sin nada, repartidos a lo largo de su vida (o, desde
el 04-12-2026, uno concreto que elige quien dibuja, `f` al llamar a `drawArt`: las Invocaciones, según lo que hacen, y
las Trampas, según su momento). Las
partes que tienen diseño se dibujan con él (`drawArt`) y las que no, con la forma provisional; así se pueden ir añadiendo
una a una. Las mecánicas no cambian al añadir el diseño. Cuando el diseño trae sus fotogramas sueltos en una imagen
(como el Rasen Shuriken), se recortan, se limpia el velo casi invisible del fondo (alfa < 12) y se alinean todos por el
mismo punto (el centro del núcleo, el pie…) en una cuadrícula de celdas iguales, para que no tiemble al animarse. Lo
hace `tools/pack-attack.ps1` (`-Align nose`: por la punta delantera, para proyectiles; `-Align center`: por el centro;
`-Align core`: por el centro de la parte maciza, sin estelas ni destellos, como el orbe de experiencia ilustrado de
antes), que escribe el tamaño de la celda y el punto de alineado (`ax`, `ay`) para el `art`. Una fase de `phases` puede
ir en bucle con un cuarto número: `[primero, último, segundos, fps]`; con los segundos en negativo (`-0.25`), dura hasta
que a la parte le quedan esos segundos de vida, para que la última fase dure siempre lo mismo aunque la vida cambie
(desde el 05-12-2026; ver **Siete de Proyectil recto**). Si el diseño ya trae el movimiento dibujado dentro
de cada celda (como el Meteorito devastador, que cae dentro de la suya) y es una cuadrícula regular, `-Align grid` la
corta tal cual, sin alinear, y escribe dónde está lo opaco de cada fotograma (de 0 a 1 en la celda) para elegir el
anclaje; con `-Row n` saca solo esa fila (una tira de 5 × 1), para repartir una hoja entre dos partes del diseño, y con
`-Skip '6'` (o `'6,7'`; desde el 02-12-2026) no guarda esos fotogramas, numerados en orden de lectura de la hoja
original: una columna menos por cada uno (cada fila que se guarda debe quedarse sin los mismos). Los
rayos (Ataque distante en línea) dibujados en una cuadrícula regular, con su origen a la izquierda, van con `-Align beam`:
de lado, cada fotograma se queda donde está en su celda (el origen del rayo no se mueve); de alto, se centra en su eje (el
centro de lo opaco), porque el juego dibuja el rayo centrado en su línea; corta en los huecos de verdad cerca de cada
línea (lo que asoma de la celda de al lado no se cuela), deja `-Pad` px de aire alrededor y escribe dónde cae en la celda
nueva una x de la original, para el anclaje. Los efectos en el suelo (Ataque en círculo) van con `-Align cells`: los
mismos cortes y el mismo aire, pero de lado cada fotograma se centra en su caja (el anillo, la cúpula) y de alto se queda
donde está en su celda, para que el suelo no suba ni baje; dice dónde cae en la celda nueva una y de la original, y con
`-RowShift '0,15'` baja una fila esos px si el dibujo la trae más alta que las otras. Una pieza suelta que viene dibujada
entre otras (un proyectil en el fotograma de un Estallido) se saca con `tools/pack-crop.ps1 -Src <hoja> -Out <png> -X -Y
-W -H [-Rot grados]`: la recorta, la gira para que mire a la derecha (grados positivos: en el sentido de las agujas del
reloj), la reduce a la mitad y la recorta a lo que ocupa, y dice dónde está su punta (`ax`, `ay`). Un Meteorito
dibujado entero en su sitio, con el círculo del suelo y lo que cae en el mismo fotograma (las Espadas de Luz), se parte
con `tools/pack-split.ps1 -Src <hoja empaquetada> -Row 1 -Ellipse 'cx,cy,a,b' -Top <png> -Bottom <png>`: de una fila,
dos tiras de 5 × 1 con las mismas celdas, lo que hay dentro de la elipse del suelo (o por debajo de su centro) y lo de
encima; así lo de encima cae desde el cielo y el círculo se queda en el suelo, y al caer encajan otra vez. Con `-Rect
'x0,y0,x1,y1' -Frames '3'` en vez de la elipse, saca lo que hay en ese rectángulo de esos fotogramas (un meteorito
suelto) y deja el resto. Las hojas que **no vienen en una cuadrícula exacta** (4 fotogramas en una fila y 5 en otra,
filas de 3, 3 y 4, o fotogramas grandes metidos en la celda de al lado) van con `tools/pack-frames.ps1 -Src <hoja>
-Out <png> -Count '4,4' -Align beam|nose|ring|ground|center`: separa las filas por la fila más vacía y los fotogramas
por sus columnas vacías (junta las motas sueltas con el más cercano y, si dos fotogramas se tocan, los parte por la
columna más vacía), y los alinea por el origen del rayo (`beam`: el borde izquierdo de lo macizo, centrado en su eje),
por la punta (`nose`), por el centro de la elipse del suelo (`ring`: su fila más ancha), por su fila (`ground`) o por
el centro de su caja (`center`), en una cuadrícula de celdas iguales. `-Shift '3:-4:0'` mueve a mano un fotograma que
se vea saltar (px de la hoja nueva), `-RowShift` baja una fila y `-Clean` cambia el umbral del velo que se limpia. El
icono de un ataque (128 px, para el HUD, la subida de nivel y Novedades) se saca de uno de sus fotogramas con
`tools/pack-attack-icon.ps1 -Sheet <hoja> -Cols 5 -Rows 2 -Frame <n> -Out assets/attacks/<id>/icono.png`, con el mismo
recorte que los iconos de la interfaz.

Los elementos animados en pixel art de PixelLab (`PERSONAJES/ELEMENTOS/<NOMBRE>/`: la grieta, el orbe de experiencia)
ya vienen alineados (el elemento en el centro de cada lienzo, del mismo tamaño): `tools/pack-strip.ps1 -Src <GIF o
carpeta de fotogramas> -Out <png>` los pone en una tira tal cual, píxel a píxel (con `-HueMap 'a,b,c,d'`, cambiándoles
el color: los tonos de a a b grados pasan a ir de c a d, conservando luces y sombras), y el juego los dibuja nítidos
con `FX.pixCell(S, fotograma, px de pantalla por px de la imagen)` (`S`: `{ img, cell }`).

Una imagen suelta de pixel art «dibujada» a gran tamaño (de ChatGPT, con el fondo blanco o transparente: el cofre del
mapa) se pasa a sus píxeles de verdad con `tools/pack-pixel.ps1 -Src <png, jpg o webp> -Out <png> -Per <px>`: quita el
fondo (lo transparente y el blanco que toca el borde, hasta el contorno del dibujo), la reduce a un píxel cada `-Per` px
(de cada celda, el color que más se repite en su mitad central) y la deja centrada en una celda cuadrada, como un
fotograma de `pack-strip.ps1`. Estas imágenes no tienen una cuadrícula exacta, así que `-Per` es lo que mide de media un
«píxel» (el mismo en los dos ejes, para no deformarla; la fase se busca sola). Dice el tamaño del dibujo y dónde queda en
la celda, para anclarlo; `-Preview` escribe además una vista ×6 (`…-vista.png`) para revisarla.

**Hojas de ChatGPT en una cuadrícula exacta** (la animación de invocación; desde el 01-12-2026, con ella, en `_retirado/invocacion/tools/`): `tools/pack-sheet.ps1 -Src <hoja> -Out <png>
-Cols <c> -Rows <f>`. Estas hojas dicen ser de C×F fotogramas pero no los dejan en una cuadrícula exacta. La herramienta
limpia el alfa (lo de alfa <= 3 pasa a transparente y lo transparente a negro), busca el borde de verdad entre
fotogramas cerca de cada línea (donde menos alfa hay a lo largo de ella) y copia cada fotograma, sin reescalar, a una
celda del mismo tamaño para todos. Opciones:
- `-RowsAtGaps`: cada fila empieza donde de verdad la separan de la anterior, no en la línea de la cuadrícula (el
  sobre, con las filas cada ~229 px en vez de 221,75). Sin ella, en su línea (el altar, que sí viene en su cuadrícula:
  con ella bajaría 5 px su segunda fila, porque el hueco entre filas es ancho y no está centrado en la línea).
- `-Align '1-4,9-13'`: en cada grupo de fotogramas que muestran lo mismo (el sobre cerrado, las cartas), cada uno se
  mueve para coincidir con el anterior (donde más se solapa lo opaco). No sirve con lo que cambia de forma (el sobre al
  rasgarse: el solape engaña), que conserva su posición respecto al anterior tal como venía.
- `-Center`: la celda, centrada en el centro del dibujo del primer fotograma (el juego dibuja ahí el sobre).
Dice el tamaño de la celda, los bordes que encontró, cuánto movió cada fotograma y dónde cae en la celda un punto de la
hoja original (para pasar, por ejemplo, el centro del círculo del altar a `ALTAR.fx`, `ALTAR.fy`). Con `-Cols 1 -Rows 1`
solo limpia y recorta lo transparente de alrededor (las placas). Las órdenes de la invocación:
```
powershell -ExecutionPolicy Bypass -File tools\pack-sheet.ps1 -Src assets\gacha\src\sobre.png -Out assets\gacha\sobre.png -Cols 4 -Rows 4 -RowsAtGaps -Align '1-4,9-13' -Center
powershell -ExecutionPolicy Bypass -File tools\pack-sheet.ps1 -Src assets\gacha\src\altar.png -Out assets\gacha\altar.png -Cols 4 -Rows 2
powershell -ExecutionPolicy Bypass -File tools\pack-sheet.ps1 -Src assets\gacha\src\comun.png -Out assets\gacha\comun.png
```
(lo mismo con raro, epico y legendario). La de Único se hace con
`powershell -ExecutionPolicy Bypass -File tools\make-unico-badge.ps1` (escribe `assets\gacha\unico.png`) a partir de la
blanca de Celestial, `_retirado\celestial-blanco\celestial.png`, que salió de la azul quitándole el color a sus azules
(`tools\recolor-image.ps1 -Src assets\gacha\src\celestial.png -Out <png> -H0 140 -H1 320 -Sat 0` y luego
`pack-sheet.ps1` con ese PNG).

**Ataques con nombre:**
- **Rasen Shuriken** (`rasenshuriken`, tipo **Proyectil recto**; Naruto empieza con él y se ofrece a todos): el shuriken de
  viento azul. Diseño: `assets/attacks/rasenshuriken/proj.png`, 10 fotogramas en una cuadrícula de 5 × 2 (celdas de 276
  × 234 px, todas alineadas por el centro del núcleo), e icono `icono.png` (el shuriken entero, 128 px). Los fotogramas
  1-5 son la esfera de chakra que se forma y le crecen las cuatro aspas: los primeros 0,2 s del vuelo, saliendo de su
  mano. Los 6-7, el shuriken entero girando, y los 8-10, en pleno vuelo con su estela, cada vez más pequeño: el resto
  del recorrido (unos 2,2 s, hasta su alcance de 510 px). Como todo Proyectil recto, se detiene en el primer enemigo al que golpea (con perforación en los niveles 4 y 5). Gira
  hacia donde va (la estela, siempre detrás). Mide 34 px del juego de celda (el shuriken entero, unos 28) y golpea con
  un radio de 8 px en vez de los 4 del perfil, para que acierte a lo que toca su dibujo. Su impacto aún no tiene
  diseño: un destello azul. Niveles, los del Proyectil recto (1 → 3 → 5 Rasen Shuriken en cono, +10 % de velocidad de
  lanzamiento y +25 % de potencia).
- **Bijudama** (`bijudama`, tipo **Proyectil recto**; con ella empiezan los que no tienen técnica de inicio): una esfera de chakra oscuro morada con rayos azules. Diseño: `assets/attacks/bijudama/proj.png`, 10
  fotogramas en una cuadrícula de 5 × 2 (celdas de 334 × 330 px, todas alineadas por el centro de la esfera; original en
  `src/`), e icono `icono.png` (la esfera entera, 128 px). Los fotogramas 1-5 son la esfera que se forma y crece entre
  rayos: los primeros 0,25 s del vuelo. Los 6-10, la esfera entera con su remolino, que se va cargando de luz: el resto
  del recorrido. No gira (es una esfera). Mide 33 px del juego de celda (la esfera entera, unos 23 a 27) y golpea con un
  radio de 10 px. Su impacto aún no tiene diseño: un destello morado. Niveles, los del Proyectil recto (1 → 3 → 5
  Bijudamas en cono, +10 % de velocidad de lanzamiento y +25 % de potencia).
- **Kunai Gigante** (`kunaigigante`, tipo **Proyectil recto**; 18-11-2026): un kunai enorme de acero oscuro con el mango vendado en rojo y cargado de energía
  morada. Diseño: `assets/attacks/kunaigigante/proj.png`, 10 fotogramas en una cuadrícula de 5 × 2 (celdas de 205 × 182
  px; original de 1983 × 793 con fondo transparente en `src/`), hecha con `tools/pack-attack.ps1 -Align core`: todos
  alineados por el centro de la hoja del kunai, sin contar la energía de alrededor, así gira sobre sí mismo y en vuelo
  no tiembla (`ax` 0,6, `ay` 0,562). Los fotogramas 1-5 son el kunai que gira hasta apuntar hacia donde va mientras se
  carga de energía: los primeros 0,2 s, al salir de la mano. Los 6-9, en pleno vuelo entre rayos morados, en bucle a 12
  fps. El 10, se deshace en un destello al acabar su recorrido: los últimos 0,15 s (la fase del bucle dura 2,08 s, lo
  que queda hasta ahí con el alcance y la velocidad del Proyectil recto, 510 px a 210 px/s; si se cambian, hay que
  retocarla). Si lo para un edificio antes, desaparece sin ese destello. Gira hacia donde va. Mide 46 px del juego de
  celda (el kunai, unos 28 de largo) y golpea con un radio de 8 px. Su impacto en cada enemigo aún no tiene diseño: un
  destello morado. Icono `icono.png` (128 px): su 3.er fotograma, el kunai en diagonal con la energía alrededor, con el
  mismo recorte que los iconos de la interfaz. Niveles, los del Proyectil recto (1 → 3 → 5 Kunai Gigantes en cono, +10 %
  de velocidad de lanzamiento y +25 % de potencia).
- **Seis más de Proyectil recto** (18-11-2026; de `NUEVOS ATAQUES/Proyectil Recto/` en el escritorio): **Chidori**
  (`chidori`), **Flecha de Fuego** (`flechadefuego`), **Katon** (`katon`), **Oni Giri** (`onigiri`; **retirado del juego el 05-12-2026**, a petición: en
  `_retirado/onigiri/`), **Ráfaga de Ki**
  (`rafagadeki`) y **Tajo Antimagia** (`tajoantimagia`). Cada original es una hoja de 5 × 2 fotogramas con fondo
  transparente (en `src/`), con el proyectil mirando a la derecha; `tools/pack-attack.ps1` los deja en `proj.png`, todos
  alineados por la **punta delantera** (`-Align nose`; el Oni Giri, que es una X, por el centro): la punta no tiembla en
  vuelo y el anclaje es la punta, donde golpea. Giran hacia donde van. Su icono (`icono.png`, 128 px) es uno de sus
  fotogramas, con `tools/pack-attack-icon.ps1`. Niveles, los del Proyectil recto (1 → 3 → 5 en cono, +10 % de velocidad de
  lanzamiento y +25 % de potencia). Las fases que acaban antes del final del recorrido cuentan con su vida, 510 / 210 ≈
  2,43 s: si se cambian el alcance o la velocidad del Proyectil recto, hay que retocarlas. Si los para un edificio antes,
  desaparecen sin deshacerse. Salvo la Flecha de Fuego, su impacto no tiene diseño: un destello de su color.
  - **Chidori**: el rayo de chakra eléctrico azul. 1-4, el chispazo que se hace rayo (0,25 s, al salir de la mano); 5-7,
    en pleno vuelo, en bucle a 12 fps; 8-10, se encoge hasta una chispa (los últimos 0,25 s). 34 px del juego de celda
    (el rayo, unos 32 de largo); radio de golpe, 9.
  - **Flecha de Fuego**: una flecha de llamas que deja una **columna de fuego** en cada enemigo que atraviesa. El original
    trae las dos cosas en dos filas: la 1, el vuelo (`proj.png`, 5 × 1 alineada por la punta: 1-3, las chispas que se
    hacen flecha, 0,2 s; 4-5, la flecha en llamas, en bucle a 8 fps; 40 px de celda, la flecha, unos 36 de largo; radio
    7), y la 2, el impacto (`hit.png`, cortada sin alinear con `-Align grid -Row 2 -Skip 6`: 4 celdas, sus fotogramas
    7-10, la columna de fuego que sube y se apaga, 0,45 s, `phases [[0, 3]]`; el 6, la flecha que revienta, mira a la
    derecha y no se usa, porque el impacto no gira: desde el 02-12-2026 ya no se guarda en la tira). La columna mide
    33 px de celda (hasta unos 30 de alto) y sale **a los pies del enemigo** al que da (`foot`), no donde la punta lo
    toca.
  - **Katon**: la gran bola de fuego. 1-5, la bola que crece (0,3 s); 6-10, la bola entera con su cola de llamas, en bucle
    a 12 fps. 36 px de celda (la bola, unos 19 de alto, y su cola); radio 10.
  - **Oni Giri** (retirado el 05-12-2026): un tajo rojo en forma de X. 1-4, la X que se abre (0,2 s); 5-6, entera, latiendo a 8 fps; 7-10, se
    cierra hasta desaparecer (los últimos 0,3 s). 32 px de celda (la X, unos 30 de lado); radio 11.
  - **Ráfaga de Ki**: una bola de energía amarilla. 1-3, el destello que se hace bola (0,2 s); 4-10, la ráfaga entera con
    su estela, en bucle a 12 fps. 34 px de celda (unos 32 de largo); radio 9.
  - **Tajo Antimagia**: un tajo de energía negra y roja. 1-3, el remolino que se hace tajo (0,2 s); 4-7, en pleno vuelo,
    en bucle a 10 fps; 8-10, se deshace en jirones (los últimos 0,25 s). 36 px de celda (unos 34 de largo); radio 9.
- **Kamehameha** (`kamehameha`, tipo **Ataque distante en línea**): el gran rayo azul. Diseño: `assets/attacks/kamehameha/proj.png`, 10 fotogramas en una cuadrícula de 5 × 2
  (celdas de 467 × 318 px, todas alineadas por el inicio del núcleo brillante y el eje del rayo; original en `src/`), e
  icono `icono.png` (la bola con el rayo, 128 px). Los fotogramas 1-4 son la bola de energía que se carga entre estelas:
  los primeros 0,1 s. El 5, sale el rayo; los 6-8, el rayo entero, y los 9-10, se adelgaza y se deshace: el resto. Dura
  0,5 s en vez de los 0,3 del rayo genérico (para que se vea la animación; el daño sigue siendo de golpe, al lanzarlo).
  Se dibuja **en tres tramos** (`cap`): la salida (la carga y la llamarada, hasta el 76 % de la celda) y la punta (el
  último 10 %) mantienen su proporción y solo se estira el cuerpo del rayo hasta su largo, así la bola no se deforma
  aunque el rayo crezca. La bola empieza unos 5 px por delante del jugador (`ax`). Alto: el grosor del rayo × 5 (`hk`;
  el cuerpo mide unos 13 px y la bola, unos 21). En los rebotes, cada tramo sigue sin la bola. Su salida y su impacto
  (`start`, `end`) no tienen diseño aparte: van en los fotogramas. Niveles, los del Ataque distante en línea.
- **Cinco más de Ataque distante en línea** (20-11-2026; de `NUEVOS ATAQUES/Ataque distante en línea/` en el
  escritorio): **Cadena de Juicio** (`cadenadejuicio`), **Kanmuru** (`kanmuru`), **Proporción** (`proporcion`),
  **Dragón del Mar** (`dragondelmar`) y **Puño del Dragón** (`punodeldragon`). Cada original es una hoja de 5 × 2
  fotogramas en pixel art con fondo transparente (en `src/`), con el rayo saliendo de la izquierda; `tools/pack-attack.ps1
  -Align beam -Pad 12` los deja en `proj.png` (celdas de 202 × 180 a 223 × 194 px), cada fotograma donde estaba y centrado
  de alto en su eje. Como el Kamehameha, duran 0,5 s (el daño, de golpe al lanzarlos, en todo su largo) y se dibujan en
  tres tramos (`cap`): la salida y la punta a su tamaño y el centro estirado hasta el largo del rayo. Con `reach`,
  mientras se forman se ven tal cual, sin estirar (un anillo de chispas no se aplasta y un dragón pequeño no se alarga),
  y luego salen disparados hasta el final en unos 0,08 s. Su icono (`icono.png`, 128 px) es uno de sus fotogramas, con
  `tools/pack-attack-icon.ps1`. Niveles, los del Ataque distante en línea (+10 % de velocidad de lanzamiento, +30 % de
  distancia, +10 % de grosor, +25 % de potencia y 2 rebotes).
  - **Cadena de Juicio**: una cadena dorada que sale de un sello. 1, el sello; 2-4, la cadena se alarga (desde el 4 sale
    disparada hasta el final); 5-6, un estallido en la punta; 7-8, se recoge (el rayo dibujado vuelve a su largo
    natural), y 9-10, el sello se apaga. El tramo del centro es un eslabón (34 px de la celda, lo que miden en los
    fotogramas 4-6) que **se repite** (`tile`) en vez de estirarse; solo la franja de la cadena (del 42 al 58 % del alto):
    los brillos de encima y debajo se estiran (repetidos salían como un peine). En los fotogramas 2, 3, 6 y 7 los
    eslabones miden algo distinto, y al repetirse se notan un poco las juntas. Alto: el grosor × 7,8 (la cadena, unos
    6 px; el sello, unos 21).
  - **Kanmuru**: un rayo eléctrico azul. 1-3, un anillo de chispas que se cierra en una bola; 4, la bola se hace rayo; 5,
    sale; 6-7, el rayo entero, chisporroteando a 16 fps; 8-10, se adelgaza y se deshace. Su punta, en los fotogramas 6-7,
    es un corte recto (así viene dibujado: el rayo llega al borde de la celda). Alto: el grosor × 4,8 (unos 43 px con sus
    chispas).
  - **Proporción**: un haz dorado. 1-3, una mira que se cierra en un destello (delante de la mano); 4, sale un haz fino;
    5, el haz entero; 6-9, se ensancha hacia la punta; 10, se deshace en destellos. Alto: el grosor × 5,4.
  - **Dragón del Mar**: un dragón de agua. 1-4, el dragón que se forma y crece; 5-7, entero, entre olas, a 12 fps; 8-10,
    se deshace en espuma. La cabeza (el 47 % derecho de la celda) va a su tamaño en la punta y el cuerpo se estira hasta
    la mano. Alto: el grosor × 6,2 (unos 56 px con la espuma).
  - **Puño del Dragón**: un dragón dorado. 1, un destello; 2-4, el dragón que se forma; 5-7, entero, a 12 fps; 8, un
    estallido en sus fauces; 9-10, se deshace en chispas. La cabeza, el 37 % derecho de la celda. Alto: el grosor × 5,7.
  - Los dos dragones, hacia la izquierda, se voltean de arriba abajo (`flip`): si no, salían boca abajo.
  - Comprobados en partida (los cinco, con enemigos de verdad) y dibujados a mano en varios momentos de su animación.
- **Cinco de Ataque en círculo bajo el jugador** (20-11-2026; los primeros diseños de este tipo, de `NUEVOS
  ATAQUES/Ataque en círculo bajo el jugador/` en el escritorio): **Black Hurricane** (`blackhurricane`), **Destello
  Negro** (`destellonegro`), **Diable Jambe** (`diablejambe`), **Flor de Cerezo** (`flordecerezo`) y **Onda Explosiva**
  (`ondaexplosiva`). Con ellos este tipo sale por fin en partida (la técnica genérica, sin diseño, sigue sin salir).
  Cada original es una hoja de 5 × 2 fotogramas en pixel art con fondo transparente (en `src/`), visto en perspectiva
  como el resto del juego: el círculo en el suelo es una elipse. `tools/pack-attack.ps1 -Align cells -Pad 12` los deja
  en `ring.png`: cada fotograma centrado de lado en su caja (la Onda Explosiva venía hasta un 5 % descentrada y la
  cúpula bailaba) y, de alto, donde estaba, para que el suelo no se mueva. Diable Jambe y Flor de Cerezo traían la 2.ª
  fila más alta (el anillo y el montón de rocas saltaban 15 y unos 20 px al pasar del fotograma 5 al 6), y `-RowShift
  '0,15'` y `'0,18'` la bajan.
  - Su punto de apoyo (`ax`, `ay`) es el centro del círculo en el suelo, que va a los pies del personaje (le siguen
    mientras duran). El anillo o la cúpula mide de ancho lo que golpea, el diámetro del círculo (2 × r: 76 px con el
    radio base): `rw` es la parte del ancho de la celda que ocupa (`fit`, en `js/attacks.js`, la tiene en cuenta; sin
    `rw`, la celda entera mide 2 × r, como antes).
  - Duran 0,6 s en vez de los 0,45 del círculo genérico, con los 10 fotogramas repartidos (el daño, de golpe al
    lanzarlos). Se dibujan debajo de los personajes, como todo el perfil: la cúpula y las explosiones quedan detrás de
    quien está dentro. Su icono (`icono.png`, 128 px) es uno de sus fotogramas, con `tools/pack-attack-icon.ps1`.
    Niveles, los del Ataque en círculo (aún provisionales).
  - **Black Hurricane**: un torbellino rojo y negro que se forma a su alrededor (1-5), gira entero (6-7) y se deshace
    (8-10). El círculo, en el centro de la celda (`ay` 0,48); `rw` 0,85.
  - **Destello Negro**: un chispazo (1), rayos negros que suben de un círculo en el suelo (2-4), el estallido (5-6) y los
    restos que se apagan (7-10). El círculo del suelo, al 65 % del alto; `rw` 0,8.
  - **Diable Jambe**: un anillo de fuego que prende (1-4), arde entre llamas (5-7) y se apaga en brasas (8-10). El
    anillo, al 66 % del alto; `rw` 0,75 (entre el anillo y sus llamas).
  - **Flor de Cerezo**: un remolino de pétalos (1-2), el golpe que levanta del suelo energía rosa y rocas (3-6), un
    anillo y un remolino que suben (7-9) y los pétalos que caen (10). El suelo, al 75 % del alto; `rw` 0,8.
  - **Onda Explosiva**: un destello en el suelo (1) que se hace una cúpula dorada (2-5), estalla entre polvo y rocas
    (6-8) y se deshace en anillos (9-10). La base de la cúpula, al 68 % del alto; `rw` 0,8.
  - Comprobados en partida, con enemigos alrededor (todos dañan y apartan), y dibujados con el círculo de golpe encima
    en varios momentos de su animación. Salen al subir de nivel («Activa · Área»).
- **Cuatro de Estallido de proyectiles** (20-11-2026; los primeros diseños de este tipo, de `NUEVOS ATAQUES/Estallido
  de Proyectiles en todas las direcciones/` en el escritorio): **Cartas de Póker** (`cartasdepoker`), **Cuchillas de
  Viento** (`cuchillasdeviento`), **Espada de Ki** (`espadadeki`) y **Pound Ho** (`poundho`). Con ellos este tipo sale
  por fin en partida (la técnica genérica, sin diseño, sigue sin salir).
  - Cada original (en `src/`) es una hoja de 5 × 2 fotogramas en pixel art con el estallido **entero** visto alrededor
    del personaje: se carga (1-4), estalla (5-6) y los proyectiles salen volando (7-10). Pero en partida los
    proyectiles son de verdad (8, y 10 con la mejora del nivel 3; vuelan 195 px y golpean), así que no se puede dibujar
    la hoja tal cual (sus proyectiles se quedarían a un palmo y no coincidirían con los de verdad). Se reparte en dos
    partes:
    - `burst.png`, el destello al lanzarlo: sus fotogramas 1-6 (la carga y el estallido) en 0,3 s, centrado en quien lo
      lanza y **debajo de los personajes** (antes, el destello iba encima y taparía al personaje). 70 px del juego de
      celda. Con `tools/pack-attack.ps1 -Align cells -Pad 12`; en Cartas de Póker, Cuchillas de Viento y Pound Ho la 2.ª
      fila venía más alta (22, 7 y 5 px) y `-RowShift` la baja. Ahora la parte `burst` puede durar lo que diga su `dur`
      (si no, 0,3 s) y usar `phases`.
    - `proj.png`, cada proyectil: uno suelto recortado de un fotograma con `tools/pack-crop.ps1`, girado para que mire
      a la derecha y anclado en su punta (`rot`: gira hacia donde va). Mide 22-26 px del juego de celda y golpea con un
      radio de 6 (7 la media luna) en vez de los 3,5 del genérico, para que acierte a lo que toca su dibujo.
  - Su impacto no tiene diseño: un destello de su color. Icono (`icono.png`, 128 px): su fotograma 5 o 6. Niveles, los
    del Estallido (8 → 10 proyectiles, +10 % de velocidad de lanzamiento dos veces y +25 % de potencia).
  - **Cartas de Póker**: un remolino de cartas moradas entre llamas. El proyectil, la carta de la derecha del fotograma
    7, con su estela.
  - **Cuchillas de Viento**: un remolino de cuchillas verdes. El proyectil, la cuchilla de arriba a la derecha del
    fotograma 9 con su estela, girada 41°.
  - **Espada de Ki**: un destello azul del que salen hojas de ki. El proyectil, la hoja de la derecha del fotograma 7.
  - **Pound Ho**: tajos verdes en forma de media luna que salen girando. El proyectil, la media luna de la derecha del
    fotograma 5, con la parte curva delante.
  - Comprobados en partida (los cuatro, en el nivel 3: 10 proyectiles, que salen en todas las direcciones y dañan) y
    dibujados a mano en varios momentos.
- **Meteorito devastador** (`meteoritodevastador`, tipo **Meteoritos**; 18-11-2026): meteoritos de roca con grietas de
  lava que caen de una nube de fuego y estallan. El original (1774 × 887, fondo transparente, en `src/`) es una cuadrícula
  regular de 5 × 2 dibujada entera en su sitio (la caída va dentro de cada celda), así que se corta sin alinear
  (`tools/pack-attack.ps1 -Align grid`) en dos tiras de 5 × 1 con celdas de 178 × 222 px y se reparte en las partes de la
  animación base de **Meteoritos** (ver más abajo), todas ancladas en el suelo de la explosión (`ax` 0,49, `ay` 0,88) y a
  la escala de su radio (la celda, 2 × r de ancho: 40 px del juego con el radio base, 20; 50 con la mejora de área):
  - `fall.png` (fila 1): la **aparición** (`sky`, 0,3 s, 240 px por encima de donde cae) son sus fotogramas 1-4: una nube
    morada que se abre en un anillo de fuego (el 1, que luego se queda y se desvanece) y de la que sale el meteorito,
    cada vez más grande. La **caída** (`fall`, 0,7 s) es su 5.º fotograma, el meteorito envuelto en llamas, que sigue
    bajando desde donde estaba hasta el suelo, cada vez más deprisa.
  - `impact.png` (fila 2): la **explosión** (`impact`, 0,6 s, `dur`): revienta contra el suelo, bola de fuego, humo con
    rocas y brasas, y el humo que se disipa. Golpea al empezar la explosión.

  No trae marca en el suelo: mientras cae se ve la sombra provisional del perfil. Icono
  `icono.png` (128 px): su 5.º fotograma, el meteorito grande en llamas. Niveles, los de Meteoritos (4 → 8 meteoritos,
  +10 % de velocidad de lanzamiento, +25 % de área y +25 % de potencia).
- **Espadas de Luz**, **Resonancia** y **Vacío Púrpura** (`espadasdeluz`, `resonancia`, `vaciopurpura`, tipo
  **Meteoritos**; 20-11-2026). Los originales (en `src/`) son cuadrículas de 5 × 2 dibujadas enteras en su sitio:
  cada uno se corta en celdas (`tools/pack-attack.ps1 -Align cells -Pad 12`: el suelo no sube ni baja) en `meteor.png`
  y se reparte en las partes de la animación base de **Meteoritos** (aparición 0,3 s, caída 0,7 s, explosión 0,6 s,
  `dur`), con sus `phases`. `rw`: qué parte del ancho de la celda mide lo que golpea (el círculo, el anillo o las
  explosiones), para que el dibujo coincida con el área de daño.
  - **Espadas de Luz** (202 × 246 px): 1, un círculo mágico en el suelo con rayos de luz; 2, un halo en lo alto; 3-4,
    salen tres espadas del halo y bajan; 5, se clavan; 6-8, estallan; 9-10, se apaga. Como el círculo del suelo viene
    en los mismos fotogramas que lo que cae, la fila 1 se parte por su borde con `tools/pack-split.ps1` (elipse
    `0.5,0.795,0.347,0.095`) en `sky.png` (rayos, halo y espadas) y `mark.png` (el círculo): la **marca** (`mark`, el
    círculo de los fotogramas 1-4, que aparece en 0,15 s) se queda en el suelo; la **aparición** (`sky`) son los
    fotogramas 1-3 sin el círculo; la **caída** (`fall`), el halo con las espadas del 4, que al llegar encaja con su
    círculo, y la **explosión** (`impact`), los fotogramas 5-10 enteros. Todo anclado en el centro del círculo (`ay`
    0,795); `rw` 0,68. Icono: el fotograma 4.
  - **Resonancia** (223 × 223 px; la fila 2 venía 11 px más alta: `-RowShift '0,11'`): 1, tres destellos; 2, aparecen
    tres clavos; 3-4, caen envueltos en llamas azules; 5-6, clavados con un anillo; 7-8, estallan; 9-10, el humo y las
    chispas. Aparición 1-2, caída 3-4 y explosión 5-10 (el 5 y el 6 solo 0,1 s: los clavos ya clavados, y luego
    estallan). La caída se ancla en las puntas de los clavos (`ay` 0,82) y la explosión en el centro de sus anillos
    (`ay` 0,70), para que aterricen donde se clavan; `rw` 0,85. Icono: el fotograma 3.
  - **Vacío Púrpura** (223 × 223 px): 1-2, un destello; 3-4, se forma una esfera púrpura; 5, la esfera entera con llamas
    hacia arriba; 6, toca el suelo; 7-8, estalla en un anillo; 9-10, se deshace en jirones. Aparición 1-4, caída 5 y
    explosión 6-10, todo anclado en el centro del anillo (`ay` 0,715); `rw` 0,8. Al cortar asomaba en la celda 10 una
    mota del orbe de abajo del 5, que se quitó. Icono: el fotograma 5.

  Resonancia y Vacío Púrpura no traen marca: mientras caen se ve la sombra provisional del perfil. Comprobados en
  partida (los tres caen sobre los enemigos de alrededor y dañan) y dibujados a mano en varios momentos de la caída y
  la explosión.
- **Veinticinco más, de los cinco tipos** (20-11-2026, segunda tanda; de `NUEVOS ATAQUES/<tipo>/` en el escritorio).
  Cada original, en `src/`; su icono (`icono.png`, 128 px), uno de sus fotogramas con `tools/pack-attack-icon.ps1`.
  Muchas de estas hojas **no vienen en una cuadrícula exacta**: 4 fotogramas por fila (8 en total) en vez de 5, filas
  de 3, 3 y 4, o fotogramas grandes metidos en la celda de al lado. Para ellas está `tools/pack-frames.ps1`, que los
  separa por sus huecos y los alinea (ver «Perfiles de ataque»). Todos comprobados en partida (los 25 dañan a enemigos
  de verdad, sin errores ni imágenes que falten) y dibujados a mano en varios momentos de su animación.
  - **Ataque distante en línea**: **Boro Breath** (`borobreath`, un torrente de fuego entre humo), **Cañón de Relámpago**
    (`canonderelampago`, un cañón eléctrico azul que sale de un anillo), **Makankōsappō** (`makankosappo`, un rayo
    envuelto en una espiral), **Máximo Uzumaki** (`maximouzumaki`, un torbellino morado) y **Rayo de Ira**
    (`rayodeira`, un rayo carmesí). Sus hojas traen 4 o 5 fotogramas por fila a distancias distintas: `pack-frames.ps1
    -Align beam` los deja con el origen del rayo (el borde izquierdo de lo macizo) en el mismo sitio y centrados en su
    eje. En el Cañón de Relámpago, los fotogramas 1 y 2 traían el anillo más a la derecha (-Shift los mueve). Como los
    demás rayos: 0,5 s, tres tramos (`cap`) y `reach`. Al Máximo Uzumaki se le probó a repetir los arcos (`tile`) en vez
    de estirarlos, pero quedaba como una cadena: se estiran.
- **Cinco ataques en línea más, cada uno con su tipo** (05-12-2026, a petición del usuario, con sus hojas de 5 × 2 y
  fondo transparente): **Desert Spada** (`desertspada`, Tierra: una espada de arena dorada que gira como un taladro),
  **Dragón de Madera** (`dragondemadera`, Natural: un dragón de madera con enredaderas que brota del suelo), **Hiken**
  (`hiken`, Fuego: un puño de fuego con su estela), **Spirit Storm** (`spiritstorm`, Viento: un torbellino verde con
  hojas) y **Transferencia Mental** (`transferenciamental`, Psíquico: un rayo rosa que sale de unas ondas). Los tipos
  los dio el usuario (en `ATTACK_TIPOS`, `js/data/tipos.js`): con ellos, 81 técnicas en partida, y Psíquico pasa a 2,
  Natural y Viento a 5, Tierra a 7 y Fuego a 10. Los nombres van con mayúsculas como los demás («Dragón de Madera»,
  «Transferencia Mental»; el usuario los escribió en minúscula).
  - **Hojas**: el original en `assets/attacks/<id>/src/<id>.webp`; `proj.png` con `tools/pack-frames.ps1 -Count '5,5'
    -Align beam` (el origen del rayo, a la izquierda, en el mismo sitio; centrados en su eje); `icono.png`, con
    `tools/pack-attack-icon.ps1` (Desert Spada y Spirit Storm, el fotograma 6; Dragón de Madera e Hiken, el 5;
    Transferencia Mental, el 6).
  - **Cómo se dibujan** (en su `art.beam`, como los demás rayos: 0,5 s, tres tramos con `cap` y `reach`): qué tramo se
    estira se eligió midiendo, en el fotograma más largo, el alto de lo macizo en cada columna (el cuerpo es lo de alto
    parejo): Desert Spada, la salida (remolinos de arena) y la punta van a su tamaño y se estira el taladro; Dragón de
    Madera, la cabeza (el 45 % derecho) en la punta, como el Dragón del Mar; Hiken, el puño entre llamas (la mitad
    derecha) en la punta y la estela estirada; Spirit Storm, la boca del torbellino en la punta; Transferencia Mental,
    las ondas de la salida y el extremo redondeado a su tamaño. Dragón de Madera e Hiken se voltean hacia la izquierda
    (`flip`), para no salir boca abajo. El alto (`hk`) se eligió para que el cuerpo mida unos 14 px del juego (el rayo
    de la Transferencia Mental, unos 10).
  - **Niveles**: los del perfil, que son justo los que pidió el usuario: +10 % de velocidad de lanzamiento, +30 % de
    distancia, +10 % de grosor, +25 % de potencia y, en el nivel 5, 2 rebotes entre enemigos (no hubo que cambiarlos).
  - **Van al final de `NAMED`** a propósito: su orden decide la técnica gratis de cada personaje (la primera de su
    tipo: `Save.freeStart`), y así no cambia la de nadie (comprobado con los 120).
  - Comprobados en partida (hacia la derecha y hacia la izquierda, en 6 momentos de su animación, y en el nivel 5 con
    rebotes). Novedades: «¡Cinco ataques en línea nuevos!». Traducciones: `tools/i18n/<idioma>.part129.json`.
  - **Ataque en círculo**: **Barrera Androide** (`barreraandroide`, un anillo verde con descargas), **Black Hole**
    (`blackhole`, un agujero negro entre humo), **Bungee Gum** (`bungeegum`, un charco de goma rosa que lanza púas),
    **Jardín de Sombras** (`jardindesombras`, anillos de sombra con humo negro) y **Zarzas** (`zarzas`, una corona de
    zarzas con rosas). 8 fotogramas, 4 por fila: `pack-frames.ps1 -Align ring` los centra en el centro de la elipse del
    suelo (su fila más ancha), así el centro no se mueve aunque el anillo crezca o le salgan llamas o humo por encima (en
    el fotograma 2 del Bungee Gum la fila más ancha eran los arcos de encima: -Shift lo sube 36 px). 0,6 s, `rw`.
  - **Estallido de proyectiles**: **Arcilla Explosiva** (`arcillaexplosiva`, arañas de arcilla), **Discurso Maldito**
    (`discursomaldito`, esquirlas de un círculo de runas), **Fantasmas Kamikaze** (`fantasmaskamikaze`), **Magatama**
    (`magatama`, gotas de luz dorada), **Palma Radial** (`palmaradial`, golpes de palma) y **Refracción de Espejos**
    (`refracciondeespejos`, esquirlas de espejo). Como los cuatro primeros: `burst.png` (el destello, sus primeros 3 a 6
    fotogramas) y `proj.png` (un proyectil suelto recortado con `pack-crop.ps1`). Los fantasmas y las palmas se voltean
    hacia la izquierda (`flip`). El centro de cada fotograma caía a la misma altura en las dos filas: sin `-RowShift`.
  - **Meteoritos**: **Júpiter** (`jupiter`, una roca gigante sobre un portal morado), **Kirin** (`kirin`, un dragón de
    rayos que baja de una nube; **retirado del juego el 05-12-2026**, a petición: su entrada de `NAMED` y su arte, en
    `_retirado/kirin/`; esa noche volvió con un diseño nuevo: ver **Kirin, con un diseño nuevo**), **Lluvia de Hielo** (`lluviadehielo`, carámbanos sobre el suelo congelado), **Supernova**
    (`supernova`, una bola de fuego) y **Moko Meteoro** (`mokometeoro`, un meteorito en llamas que acaba en un tornado de
    anillos). Los cuatro primeros, como las Espadas de Luz: el suelo (`mark`) y lo que cae (`sky`, `fall`) separados con
    `pack-split.ps1 -Ellipse`, y la explosión, los fotogramas siguientes. En Júpiter cae la roca del fotograma 3 (en el 4
    ya tapa el portal y el corte la partiría). Kirin, Lluvia de Hielo y Supernova traían una fila más alta que la otra
    (7, 12 y 13 px): `-RowShift`. El Moko Meteoro viene en filas de 3, 3 y 4 (`pack-frames.ps1 -Count '3,3,4' -Align
    ring`, y en el tornado, 8-10, -Shift baja cada fotograma a su anillo del suelo); su meteorito se saca del fotograma 3
    con `pack-split.ps1 -Rect -Frames 3`, cae anclado en el pie de la roca y, con `linger: false`, no se queda arriba al
    caer (aparece desvaneciéndose).
  - **Proyectil recto**: **Aliento de Salamander** (`alientodesalamander`, un chorro de fuego), **Doble Ametralladora**
    (`dobleametralladora`, una bala dorada), **Flecha de Susanoo** (`flechadesusanoo`, una flecha morada entre llamas
    oscuras) y **Pheasant Beak** (`pheasantbeak`, un ave de hielo azul). Sus fotogramas grandes se meten en la celda de
    al lado (en la Flecha de Susanoo, los 6-9 se tocan): `pack-frames.ps1 -Align nose` los separa y los alinea por la
    punta. La hoja de la Doble Ametralladora traía un velo gris casi invisible arriba (restos del fondo): `-Clean 48` lo
    quita. El ave se voltea hacia la izquierda (`flip`). Las fases cuentan con su vida de 2,43 s, como los demás.
- **Tres de Proyectil teledirigido** (04-12-2026, a petición, con el tipo nuevo; los nombres, desde el
  05-12-2026, a petición; antes, provisionales de Claude: Rocas Psíquicas, Tiburón de Agua y Tiburón Relámpago, y los id
  y las carpetas siguen siendo esos): **Death Meteor** (`rocaspsiquicas`, Tierra; antes, Psíquico), **Misil de Tiburón de Agua**
  (`tiburondeagua`, Agua) y **Thunder Shark Tempo** (`tiburonrelampago`, Eléctrico). Cada original (en `src/`, `.webp`) es una hoja de 5 × 2 fotogramas en pixel
  art con fondo transparente, y se reparte en sus partes, todas a la misma escala (px del juego por px de la hoja):
  - `proj.png`: `tools/pack-frames.ps1 -Count '5,5' -Align nose` (todos alineados por la punta, donde golpea: no tiembla
    al curvarse); solo se usan los fotogramas del vuelo (sus `phases`; `n`, los primeros, los que cuentan al medirlo).
    Giran hacia donde van, también al curvarse, y hacia la izquierda se voltean de arriba abajo (`flip`: los tiburones no
    van boca abajo).
  - `hit.png`: los fotogramas del impacto, cortados sin alinear con `tools/pack-attack.ps1 -Align grid -Row 2 -Skip …`.
  - Icono (`icono.png`, 128 px): con `tools/pack-attack-icon.ps1`, el fotograma 10 de las rocas y el 7 de los tiburones.
  - **Death Meteor**: rocas que se arrancan del suelo con energía morada. `burst.png` (la fila 1, `-Align grid -Row 1`,
    celda de 178 × 222): las rocas que se arrancan del suelo y levitan en corro, el destello al lanzarlo, a sus pies
    (anclado en el suelo de la celda, `ay` 0,86; 54 px de celda), 0,4 s, debajo de los personajes y siguiéndole. `proj`
    (celda de 198 × 228, punta en `ax` 0,934; 36 px de celda): las rocas que salen volando con su estela, fotogramas 7-8
    (0,25 s) y luego 9-10 en bucle a 8 fps. `hit`, el 6 (`-Skip '7,8,9,10'`): las rocas que revientan en un destello
    morado, 0,25 s.
  - **Misil de Tiburón de Agua**: `proj` (celda de 210 × 305, punta en `ax` 0,938; 42 px de celda, el tiburón con su ola, unos 37
    de largo): 1-2, sale del agua (0,16 s); 3-5, salta y se estira (0,3 s); 6-8, en pleno vuelo con su ola, abriendo las
    fauces, en bucle a 8 fps. `hit` (`-Skip '6,7,8'`, celda de 199 × 199): 9, el mordisco entre espuma, y 10, el
    chapoteo, 0,4 s, **a los pies del enemigo** al que muerde (`foot`, anclado en la base del chapoteo) y mirando hacia
    donde iba el tiburón (`mirror`).
  - **Thunder Shark Tempo**: `proj` (celda de 170 × 178, punta en `ax` 0,926; 40 px de celda, el tiburón, unos 31 de
    largo): 1, el chispazo del que sale (0,1 s); 2-7, el tiburón que nada, se retuerce y embiste entre relámpagos, en
    bucle a 10 fps. `hit` (`-Skip '6,7'`, celda de 150 × 150): 8-10, el estallido, el anillo de rayos y las chispas que
    se apagan, 0,36 s, centrado donde da.
  - Golpean con un radio de 8 px. Los impactos se desvanecen en su último cuarto; el proyectil, si acaba su vida sin dar
    a nadie, en sus últimos 0,2 s. Comprobados en partida (los tres, con enemigos quietos y en movimiento: salen en
    abanico, se curvan hasta el mismo enemigo y, si muere, buscan otro) y dibujados a mano en varios momentos.
- **Dos de Invocaciones** (04-12-2026, a petición; los tipos, elegidos por Claude): **Death Swarm** (`bancodeagua`,
  Agua) y **Manipulación de Espíritus Malditos** (`criaturasdesombra`, Fantasmal; nombres del 05-12-2026, a petición:
  antes, Banco de Agua y Criaturas de Sombra, y los id y las carpetas siguen siendo esos). Llegaron juntos en la técnica genérica del perfil y
  esa misma tarde, a petición del usuario, se separaron en dos ataques (ver el perfil, abajo). Cada original (en `src/`,
  `.webp`) es una hoja de 5 × 2 fotogramas en pixel art con fondo transparente, cortada tal cual: `minion.png`, con
  `tools/pack-attack.ps1 -Align grid`. 1-5, la criatura que sale de su charco (`appear`); 6-7, quieta o mordiendo
  (`idle`); 8-10, lanzada al moverse (`run`). Icono (`icono.png`), el fotograma 6, con `tools/pack-attack-icon.ps1` (el
  de las dos juntas, de cuando eran una sola técnica, en `_retirado/invocaciones-juntas/`).
  - **Death Swarm**: peces y tiburones que saltan de un charco. Celda de 150 × 188; 8-10, lanzados hacia la izquierda
    en un remolino (por eso `left`). Pies en `ay` 0,9; 42 px del juego de celda.
  - **Manipulación de Espíritus Malditos**: un cuervo encapuchado, un gusano de fauces verdes y un espectro de ojo amarillo que salen de
    un charco de sombra. Celda de 178 × 222; 8-10, lanzadas hacia la derecha. Pies en `ay` 0,89; 40 px de celda.
- **Cinco de Trampa sobre enemigo** (04-12-2026, a petición, con el tipo nuevo; los tipos, elegidos por Claude):
  **Amaterasu** (`amaterasu`, Fuego), **Costura de Sombras** (`costuradesombras`, Oscuro), **Enjambre de Insectos**
  (`enjambredeinsectos`, Natural), **Brotes Malditos** (`brotesmalditos`, Natural) e **Ilusión Demoníaca: Atadura del
  Árbol** (`ataduradelarbol`, Psíquico). El usuario anunció dos diseños pero llegaron cinco (6-10.webp): se usaron
  todos, primero con nombres provisionales elegidos por Claude (Fuego Maldito, Espinas de Sombra, Plaga de Insectos,
  Semilla Parásita y Árbol Espectral, con ids `fuegomaldito`, `espinasdesombra`, `plagadeinsectos`, `semillaparasita` y
  `arbolespectral`). Esa misma tarde llegó la lista del usuario con el nombre, el personaje, lo que hace y cómo se ve
  cada uno, y se les dio: nombre, id, carpeta, descripción, textos y **estado** (inmovilizar, `hold`, o volar hasta su
  enemigo, `fly`: ver el perfil, abajo). Las cuentas con los ids de antes pasan a los nuevos (`RENAMED`, en
  `js/save.js`). Cada uno va en las técnicas favoritas (`pool`) de su personaje, si está en el juego: Amaterasu, de
  Itachi; Costura de Sombras, de Shikamaru (con el Jardín de Sombras); Enjambre de Insectos, de Shino; Brotes Malditos,
  de Hanami (con las Zarzas). La Atadura del Árbol es de Kurenai, que aún no está.
  Cada original (en `src/`, `.webp`) es una hoja de 5 × 2 fotogramas en pixel art con fondo transparente, con todo
  dibujado en su sitio (el suelo, en el mismo punto en todos), así que se corta tal cual: `trap.png`, con
  `tools/pack-attack.ps1 -Align grid`. Su parte `trap` (ver el perfil, abajo) dice qué fotogramas son la aparición
  (`appear`), el bucle (`loop`), cómo se deshace (`vanish`) o salta (`jump`) y, si vuela, su vuelo (`flyF`). Icono
  (`icono.png`), uno de sus fotogramas con `tools/pack-attack-icon.ps1`.
  - **Amaterasu** (Itachi): llamas negras de bordes violetas que aparecen bajo un enemigo y se propagan al más cercano
    cuando muere. Celda de 178 × 222: 1-5, el anillo y las llamas que crecen (0,4 s); 6-8, en llamas, en bucle a 7 fps;
    9-10, se apagan (0,3 s). **Detrás del enemigo**, como un aura (52 px de celda, más ancho que él: las llamas asoman a
    su alrededor; con 42 quedaban tapadas); anillo en sus pies (`ay` 0,88). Icono: el fotograma 6.
  - **Costura de Sombras** (Shikamaru): tentáculos negros y puntiagudos que emergen de un charco de sombra, atraviesan al
    enemigo y **lo inmovilizan** (`hold`). Celda de 199 × 199: 1-5, brotan (0,4 s); 5-7, cruzados, en bucle a 4 fps;
    8-10, se hunden en el charco (0,35 s). Delante del enemigo (lo envuelven); charco en sus pies (`ay` 0,9); 46 px de
    celda. Icono: el fotograma 5.
  - **Enjambre de Insectos** (Shino): una nube de insectos negros que **vuela hasta su enemigo persiguiéndole** (`fly`,
    170 px/s) y se abre en un anillo a su alrededor; cuando muere, el enjambre entero vuela al siguiente. Celda de
    150 × 150: 1, la nube en vuelo (`flyF`); 1-5, el enjambre que se abre (0,4 s); 6-8, el anillo que zumba, en bucle a
    8 fps; 9-10, se dispersa (0,3 s). Delante del enemigo y **en el centro de su cuerpo** (`body`, `ay` 0,5); 54 px de
    celda. Icono: el fotograma 1 (con el 6, los insectos apenas se veían).
  - **Brotes Malditos** (Hanami): **dispara una semilla maldita** (`fly`, 240 px/s, en arco de 26 px, `arc`) que se pega
    al enemigo, echa raíces y germina hasta dar tres brotes. Celda de 199 × 199: 1, la semilla en vuelo (`flyF`); 1-8,
    la semilla, sus raíces y la planta que crece (1 s); 8-9, los brotes que laten, en bucle a 3 fps; 10, la planta que
    lanza otra semilla: es su `jump` (al saltar a otro enemigo, 0,35 s, mirando hacia él, `mirror`; la semilla vuela
    hasta él); sin `vanish`, al acabarse se desvanece. Delante del enemigo, raíces en sus pies (`ay` 0,85); 44 px de
    celda. Icono: el fotograma 9.
  - **Ilusión Demoníaca: Atadura del Árbol** (Kurenai): un árbol ilusorio, violeta y semitransparente, con una espiral
    de luz, que brota bajo el enemigo; sus ramas **lo inmovilizan** (`hold`) y le hacen daño mental (tipo Psíquico).
    Celda de 150 × 188: 1-5, crece (0,5 s); 6-8, en bucle a 5 fps; 9-10, se desvanece (0,4 s). Detrás del enemigo;
    raíces en sus pies (`ay` 0,92); 50 px de celda. Icono: el fotograma 6. Su nombre es el más largo de los ataques y
    cabe en la carta de subida de nivel.
  - Comprobados en partida (los cinco a la vez, en enemigos quietos y en movimiento, saltando de uno a otro y
    acabándose; los inmovilizados no se mueven mientras los de al lado sí; el enjambre y la semilla, paso a paso: salen
    del personaje, llegan con su reloj parado y, al morir su enemigo, vuelan al siguiente con lo que les quedaba) y
    dibujados a mano en varios momentos.
- **El primero de Armas orbitales** (05-12-2026, a petición, con el tipo nuevo; **nombre y tipo, provisionales,
  elegidos por Claude**: el usuario mandó el diseño sin nombre): **Puños Relámpago** (`punosrelampago`, Eléctrico, color
  `#4ab8ff`): dos puños azules envueltos en rayos que giran en un anillo. No es de ningún personaje (no va en ningún
  `pool`).
  El original (`src/punosrelampago.webp`) es una hoja de 5 × 2 fotogramas del **anillo entero** con sus dos puños (no
  del arma suelta), así que no se corta tal cual: primero se le quitó el halo casi transparente del fondo (alfa < 90; si
  no, al girar cada recorte salía un rectángulo blanquecino), y luego se recortaron a mano, con `tools/pack-crop.ps1`,
  girados 25° para que miren a la derecha: **dos puños para `orb.png`** (los de la izquierda de los fotogramas 1 y 10:
  se alternan a 12 fps y el rayo parpadea) y **los dos impactos de los fotogramas 6 y 7 para `hit.png`** (el puño en un
  estallido de rayos, a 14 fps). Cada pareja, alineada por su centro con `tools/pack-attack.ps1 -Align core`: celdas de
  66 × 76 (`ax` 0,469, `ay` 0,544) y 99 × 98 (`ax` 0,58, `ay` 0,555), a la misma escala, así que `hit` mide 1,5 veces
  el ancho de `orb` (26 y 39 px del juego; con 22, al lado de los personajes se veían pequeños). Icono (`icono.png`):
  el fotograma 1 del original (el anillo con sus dos puños), de una cuadrícula limpia de la hoja, con
  `tools/pack-attack-icon.ps1`.
- **Dos de Torretas estáticas / Minas en el terreno** (05-12-2026, a petición, con el tipo nuevo; tipos elegidos por
  Claude):
  - **Magic Cannon Flower** (`magiccannonflower`, Natural, color `#9be23a`; de Mimosa, que no está en el juego, así que
    no va en ningún `pool`): una gran flor naranja que brota del suelo y se queda quieta como una **torreta**, disparando
    sola rayos de energía vegetal. El original (`src/magiccannonflower.webp`, 5 × 2 fotogramas) se cortó en cuadrícula
    con `tools/pack-attack.ps1 -Align grid` (`dep.png`: celdas de 200 × 183): sale con los fotogramas 0 a 3 (0,6 s),
    espera en el 9, carga con el 4 y el 5 (0,35 s), dispara en el 5 y se recompone con el 8 (`ax` 0,49 y `ay` 0,93: sus
    raíces; `w` 50 px; `mirror`: mira hacia su objetivo). Los fotogramas del disparo del original no se usan tal cual
    (el rayo va siempre hacia la derecha): **el rayo (`shot.png`) se recortó del disparo del fotograma 8** con
    `tools/pack-crop.ps1` (X 1075, Y 468, 125 × 160, a 60 × 80, quitándole los arcos sueltos de detrás) y se estira
    desde su boca (`muzzle` [0,54, 0,47] de su celda) hasta el enemigo, en cualquier dirección (`stretch`, `cap`
    [0,02, 0,8]: la punta, sin estirar). Icono: el fotograma 8, con `tools/pack-attack-icon.ps1`.
  - **Muro de Tierra** (`murodetierra`, Tierra, color `#a8743a`; el Doryūheki de Hiruzen, en su `pool` junto al Katon):
    unas grietas en el suelo, alrededor del personaje, de las que, **cuando se acerca un enemigo**, emerge un muro de
    piedra que le hace daño al salir y luego **bloquea el avance de los enemigos** (una **mina** que se queda como muro,
    `wall: 3`). Más fuerte y de menos alcance que la flor (`base` propia: 30 de daño, 32 px de detección, 40 px de área,
    48 px de `ring`). Cortado en cuadrícula (`dep.png`: celdas de 178 × 222; `w` 56 px, `ax` 0,5, `ay` 0,8): armada,
    el fotograma 0 (las grietas, planas en el suelo); emerge con el 1 al 5 (0,45 s; golpea a los 0,18 s, `hitAt`), se
    asienta con el 5 al 9 (0,7 s) y se queda en el 9. Su bloqueo (`block`): un segmento de 0,36 × su ancho a cada lado
    y 0,12 de grosor (~20 y ~7 px). Icono: el fotograma 6.
- **Los seis de Barrido horizontal** (05-12-2026, por la noche, a petición, con la mecánica nueva y sus diseños; sus
  tipos, elegidos por Claude a partir de la descripción del usuario). Cada
  diseño es una hoja de 5 × 2 de la onda de lado (`sweep.png`, hecha con `pack-attack.ps1 -Align cells` desde el
  original de `src/`; la segunda fila de casi todas venía más arriba que la primera, y `-RowShift` la baja para que la
  línea no salte al cambiar de fila): crece (1-5), está entera (6) y mengua (7-10). Se usan los 1-4 al aparecer (0,14 s,
  `appear`), el 5 y el 6 en bucle mientras avanza (8 fps, `loop`) y los 7-10 en los últimos 0,24 s de su recorrido
  (`end`). Su celda, para que la onda entera mida su anchura (120 px: de 131 a 142 px según el diseño); su centro
  (`ay`), el de la onda entera. Icono: la onda entera (fotograma 6, `icono.png`). **Todos hacen lo mismo, sin efectos
  propios**: solo dañan (con los números de su perfil), y se distinguen por su diseño, su color y su tipo. (Unas
  horas, esa misma noche, cada uno tuvo su efecto: la Onda Cortante de Agua iba curvada en semicírculo; el Tsunami de
  Arena arrastraba y agrupaba a los enemigos con daño continuo; el Corte Dimensional hacía más daño, 24; el Thunderbolt
  aturdía 0,8 s; Soul Parade congelaba 1,2 s, y el Kiai empujaba 90 px. Se quitaron todos, a petición, con lo que los
  hacía: en `js/attacks.js`, el arrastre, `sweepHit` y el dibujo curvado de `drawArt`, y en `js/game.js`, el
  aturdimiento, la congelación y el empujón de los enemigos y sus velos de color.)
  - **Onda Cortante de Agua** (`ondacortantedeagua`, Agua, `#4fb4ff`; de Tobirama, que aún no es personaje).
  - **Tsunami de Arena** (`tsunamidearena`, Tierra, `#d9a441`; de Gaara, que aún no es personaje).
  - **Corte Dimensional** (`cortedimensional`, Oscuro, `#9b4dff`; de Yami, en su `pool` junto al Black Hole).
  - **Thunderbolt** (`thunderbolt`, Eléctrico, `#3a9bff`; de Killua, en su `pool` junto al Kanmuru).
  - **Soul Parade** (`soulparade`, Fantasmal, `#4fe0b0`; de Brook, su `pool`).
  - **Kiai** (`kiai`, Viento, `#dfe4ee`; de Ten Shin Han, su `pool`).
- **Dos de Ataque frontal con evolución radial** (05-12-2026, por la noche, a petición, con la mecánica nueva; el tipo y
  los números del Calidus Brachium, elegidos por Claude; el tipo del Gomu Gomu no Gatling, del usuario):
  - **Calidus Brachium** (`calidusbrachium`, Fuego, `#ff6a1a`; de Mereoleona, en su `pool` junto a la Supernova): un
    puño de fuego con aspecto de garra de león que **golpea al enemigo más cercano que se acerca** y **quema 3 s**
    (`burn`); en su nivel máximo, **una explosión de fuego que lanza ocho llamaradas** en todas las direcciones. 24 de
    daño y, mientras arde, un 20 % de eso por segundo (cada 0,5 s). Su diseño es el que el usuario trajo la primera vez
    (recuperado de la papelera de reciclaje: se había borrado con la copia de `_retirado/`): una hoja de 5 × 2
    (`fist.png`, celdas de 199 × 199, del original de 1983 × 793 de `src/`, con `pack-attack.ps1 -Align grid`): 1, la
    chispa; 2-5, la garra de llamas que crece hacia la derecha; 6, el impacto; 7, un estallido; 8, el estallido de ocho
    rayos; 9, ocho llamaradas que salen, y 10, las brasas. Icono, la garra entera (fotograma 5, `icono.png`).
    - **Un puñetazo del tamaño de un proyectil recto**, como lo pidió el usuario la primera vez («demasiado grande»; y
      solo el tamaño: un puñetazo pegado a Mereoleona, no un proyectil). En los niveles 1 a 4, **solo la garra**
      (`fist`, fotogramas 1-6): una celda de 52 px (`w`, como el Kunai Gigante) con su borde de atrás en Mereoleona (`ax`
      0, `ay` 0,5; 6 px por delante, `FIST_GAP`), a 10 px del suelo (`lift`), que se estira a 260 px/s (`spd`) hasta su
      alcance, **lo que mide el dibujo**, 52 px (`len` de su base; 0,2 s), con los fotogramas 1-5 (`grow`) y, al
      llegar, el 6, el impacto, durante 0,14 s (`hit`, `stay`). Con las mejoras de alcance el dibujo se alarga con él
      (~75 px en el nivel 4). Franja de 26 px (`w` de su base: lo alto de la garra). En el nivel 5, **el estallido**
      (`radial`, fotogramas 8-10; el 7 no se usa): centrado en Mereoleona y girado hacia su primer golpe (sus rayos, en
      las 8 direcciones de sus golpes), crece con ellos (que salen a 20 px, `start`, y no se ven: es él), con las puntas
      de sus rayos donde van (`tip` 0,45 del ancho de la celda): el 8 y el 9 mientras crece y el 10, las brasas, 0,18 s
      al llegar (`end`, `stay`).
  - **Gomu Gomu no Gatling** (`gomugomunogatling`, Normal, `#ffa060`; 05-12-2026, por la noche, a petición, con su
    diseño; de la lista de ataques del usuario, que ya lo tenía pendiente): una **ráfaga de puñetazos de goma** hacia el
    enemigo más cercano que se acerca; en su nivel máximo, **ocho ráfagas** en todas las direcciones. El usuario lo pidió
    con la descripción de la Mecánica G, que es la de este perfil tal cual (sus 5 niveles incluidos): no hubo que
    cambiarla. Su hoja, `fist.png` (del original de 1500 × 600 de `src/`, con `pack-attack.ps1 -Align grid`: los puños y
    el impacto, en el mismo sitio de cada celda), celdas de 150 × 150: 1-5, los puños se multiplican mientras la ráfaga
    llega (`grow`, 0,2 s); 6-10, la ráfaga entera golpea y se va quedando en un puño (`hit`, `stay` 0,3 s). Icono, el 6.
    - Números propios (elegidos por Claude): alcance 64 px (`len`; ~93 en el nivel 4), la celda de 62 px (`w` del dibujo)
      desde el personaje (`ax` 0), con el impacto justo en el alcance; a la altura del pecho (`lift` 12); franja de 36
      px (`w` de su base: lo alto de la ráfaga), a 320 px/s, y 28 de daño (algo más que los 26 del perfil: llega menos
      lejos). No trae estallido radial: en el nivel 5 se ven los ocho puñetazos, cada uno hacia donde va.
    - Comprobado en partida: a nivel 1, con dos enemigos delante y uno a 150 px, golpea a los dos de delante (el otro
      queda fuera de su alcance), hacia la derecha y hacia la izquierda (se gira; volteado de arriba abajo, no sale boca
      abajo); a nivel 5, las 8 ráfagas golpean a los 6 enemigos de alrededor. Novedades: «¡Llega el Gomu Gomu no
      Gatling!». Traducciones: `tools/i18n/<idioma>.part132.json` (Gum-Gum Gatling en inglés; ゴムゴムの銃乱打 en
      japonés; 橡胶机关枪 en chino).
- **Tres de Ataque de teletransporte encadenado** (05-12-2026, a petición, con sus tres diseños; el tipo del Shishi
  Sonson y sus textos, elegidos por Claude; los de las Botas de Rayo y el Hiraishin, del usuario). Usan los números del perfil (sin `base` propia). Cada uno, una
  hoja de 5 × 2 (`fx.png`, de su original en `src/`, con `pack-attack.ps1 -Align grid`: cada fotograma donde estaba en su
  celda) con su efecto entero en el orden en que pasa: los primeros, donde desaparece el personaje en cada salto
  (`blink`); los del medio, el golpe en cada enemigo (`strike`, girado hacia donde iba el salto), y el último, donde se
  queda al acabar (`end`). Icono, un fotograma del golpe (`pack-attack-icon.ps1`).
  - **Botas de Rayo** (`botasderayo`, Eléctrico, `#3aa8ff`): rayos azules y amarillos. Celdas de 178 × 222 (original de
    1774 × 887): 1-2, el anillo eléctrico en el suelo y su estallido de púas (`blink`, a sus pies, 50 px, 0,3 s); 3-9,
    tajos, descargas y estallidos (`strike`, 62 px, 0,34 s); 10, el anillo que se apaga (`end`). Icono, el 4.
  - **Hiraishin Asalto Relámpago** (`hiraishin`, Normal, a petición; `#ffd23a`; de Minato, su `pool`): el sello y el kunai, en
    amarillo. Celdas de 150 × 188 (original de 1500 × 750): 1-2, el sello sobre su círculo y la columna de luz
    (`blink`); 3-9, el kunai con sus imágenes residuales y los impactos (`strike`, 60 px); 10, el círculo del sello
    (`end`). Icono, el 4.
  - **Shishi Sonson** (`shishisonson`, Normal, `#e6e9f0`; de Zoro, su `pool`): tajos blancos. Celdas de 178 × 222
    (original de 1774 × 887): 1, un remolino de cortes (`blink`, a la altura del cuerpo, `lift` 14); 2-9, estocadas y
    destellos (`strike`, 64 px); 10, los cortes que se deshacen (`end`). Icono, el 3.
- **Seis de Ataque en círculo a distancia** (05-12-2026, por la noche, a petición, con el perfil nuevo y sus seis
  diseños; los tipos los dio el usuario; los textos, de Claude). Usan los números del perfil (sin `base` propia) y van al
  final de `NAMED`, para que no cambie la técnica gratis de nadie (comprobado con los 120). Cada uno, su hoja
  `zone.png` (de su original en `src/`, con fondo transparente) y su icono (`pack-attack-icon.ps1`). Su parte `zone`:
  `w` 100 y `rw` (la parte del ancho de la celda que ocupa el círculo: así lo que se ve mide lo que atrapa), su centro
  (`ax`, `ay`) y sus fotogramas (`appear`, `loop`, `vanish`).
  - **Atadura Psíquica** (`atadurapsiquica`, Psíquico, `#b04aff`): un círculo violeta. `pack-frames.ps1 -Align ring`
    (celdas de 194 × 245, centro del suelo en 0,5 / 0,695; `rw` 0,86): 1-3, se dibuja el anillo (0,3 s); 4-8, el círculo
    lleno con arcos y rocas que flotan, a 8 fps; 9-10, se apaga. Icono, el 6.
  - **Ataúd de Arena** (`ataudearena`, Tierra, `#d8a050`; de la lista del usuario): un remolino de arena. Su hoja trae
    4 × 2: `pack-frames.ps1 -Count '4,4' -Align ring` (230 × 268, 0,5 / 0,574; `rw` 0,8): 1-2, se levanta (0,2 s); 3-7,
    gira, a 8 fps; 8, se hunde. Icono, el 5.
  - **Danza de Decapitación Rápida** (`danzadedecapitacion`, Viento, `#5ae07a`): un torbellino verde con cuchillas.
    `-Align ring` (198 × 220, 0,5 / 0,562; `rw` 0,84): 1-2, se forma; 3-9, gira, a 10 fps; 10, se deshace. Icono, el 6.
  - **Desmantelar** (`desmantelar`, Normal, `#e8283a`; de la lista del usuario): tajos rojos que se cruzan. Su hoja
    viene en una cuadrícula justa, pero dos fotogramas de la fila de abajo se tocan y el último, muy disperso, tiene
    huecos: `pack-frames.ps1` los cortaba mal, así que `pack-attack.ps1 -Align center -Pad 12` (220 × 214, 0,484 /
    0,485; `rw` 0,9). No está en el suelo: delante de los personajes (`front`), 14 px más arriba (`lift`). 1-4, los
    primeros tajos (0,3 s); 5-7, la lluvia de tajos, a 10 fps; 8-10, se apagan. Icono, el 6.
  - **Lazos del Destino** (`lazosdeldestino`, Psíquico, `#ff4ab4`): lazos de energía rosa. `-Align center` (204 × 201;
    `rw` 0,88), delante (`front`, `lift` 12): 1-3, brotan de un orbe; 4-6, abiertos, a 8 fps; 7-10, se cierran y
    estallan (0,45 s, al acabar). Icono, el 5.
  - **Room** (`room`, Normal, `#3aa8ff`; de la lista del usuario): una cúpula azul. `-Align ring` (209 × 210; `rw`
    0,87); su punto, el centro de su base (`ay` 0,73: la herramienta daba 0,7, su fila más ancha, algo por encima de la
    base). Delante de los personajes y translúcida (`front`, `alpha` 0,6: elegido por Claude, para que se vea a los
    atrapados dentro; opaca los taparía). 1-3, se levanta; 4-8, cerrada, con tajos que la cruzan, a 10 fps; 9-10, se
    deshace. Icono, el 7.
- **Cuatro de Ataque en círculo bajo el jugador** (05-12-2026, por la noche, a petición, con sus diseños; los tipos los
  dio el usuario; los textos, de Claude): **Ice Age** (`iceage`, `#5ac8ff`), **Spiritual Message** (`spiritualmessage`,
  Psíquico, `#d070ff`), **Tatsumaki** (`tatsumaki`, Viento, `#3ad45a`) y **Tsukuyomi** (`tsukuyomi`, Psíquico,
  `#d01a3a`). El Ice Age lo pidió «de tipo Hielo», que no es uno de los 11 tipos de su tabla: el hielo es del **Agua**
  («Agua, hielo y nieve»), así que es de Agua. Al final de `NAMED` (no cambia la técnica gratis de nadie: comprobado con
  los 120). Como los demás círculos: `ring.png`, anclado en el centro del círculo del suelo, a los pies del personaje,
  debajo de los personajes, con `rw`, 0,6 s y los 10 fotogramas repartidos; icono, el fotograma 6.
  - **Ice Age**: una placa de hielo con púas y vapor; `pack-frames.ps1 -Align ring` (179 × 180; `ay` 0,575; `rw` 0,85).
  - **Spiritual Message**: una espiral como una galaxia, vista desde arriba; `-Align center` (165 × 165; `rw` 0,82).
  - **Tatsumaki**: un tornado verde que sube de un anillo. Su hoja viene en una cuadrícula justa, pero dos tornados de la
    fila de abajo se tocan: `pack-attack.ps1 -Align cells -Pad 12 -RowShift '0,33'` (su 2.ª fila venía 33 px más alta:
    el suelo saltaba al cambiar de fila) (202 × 246; `ay` 0,715, el centro del anillo del suelo; `rw` 0,78).
  - **Tsukuyomi**: un círculo carmesí con las tomoe, la luna roja y cuervos, visto desde arriba; `-Align center` (213 ×
    232; `rw` 0,8).
  - Comprobados en partida: con 4 enemigos alrededor de Naruto, los cuatro les dan a los 4, dibujados en 6 momentos.
    Novedades: «Cuatro ataques en círculo nuevos». Traducciones: `tools/i18n/<idioma>.part131.json` (Tsukuyomi es 月読
    en japonés y 月读 en chino; Tatsumaki, 竜巻 / 龙卷).
- **Cuatro de Estallido de proyectiles** (05-12-2026, por la noche, a petición, con sus diseños; los tipos los dio el
  usuario; los textos y qué pieza es el proyectil, de Claude): **Bosque de Árboles** (`bosquedearboles`, Natural,
  `#a07a3a`), **Gran Tornado** (`grantornado`, Viento, `#a8e08a`), **Manos de Serpientes Ocultas** (`manosdeserpientes`,
  Natural, `#9a5ad8`) y **Pop Green** (`popgreen`, Natural, `#6ad83a`). El usuario los pidió con la descripción del
  perfil y sus niveles (+2 proyectiles, +10 % de lanzamiento, +2 proyectiles, +10 % de lanzamiento, +25 % de potencia),
  que son los que ya tenía: no hubo que cambiarlo. Al final de `NAMED` (no cambia la técnica gratis de nadie:
  comprobado con los 120). Como los demás estallidos: `burst.png` (el destello: sus primeros 5 o 6 fotogramas, con
  `pack-attack.ps1 -Align cells -Pad 12`, 70 px, en 0,3 s, a la altura del pecho y debajo de los personajes) y
  `proj.png` (un proyectil suelto recortado con `pack-crop.ps1`, girado para mirar a la derecha y anclado en su punta;
  radio de golpe 6). Para elegir la pieza, un recuento de las piezas sueltas de un fotograma (componentes con su caja y
  su ángulo desde el centro): la que sale hacia la derecha o casi.
  - **Bosque de Árboles**: estacas de madera. Destello 1-6; proyectil, la estaca de la derecha del fotograma 9 (26 px).
    Icono, el 6.
  - **Gran Tornado**: remolinos blancos y verdes. Destello 1-5; proyectil, el tornado de la derecha del fotograma 6,
    girado 5° (24 px). Icono, el 6.
  - **Manos de Serpientes Ocultas**: serpientes blancas y moradas. Destello 1-5; proyectil, la serpiente de arriba a la
    derecha del fotograma 8, girada 25° (26 px), que se voltea hacia la izquierda (`flip`). Icono, el 6.
  - **Pop Green**: semillas que brotan en plantas carnívoras. Destello 1-5 (las semillas); proyectil, la planta de la
    derecha del fotograma 6, girada 11° (24 px), con `flip`. Icono, el 9.
  - Comprobados en partida: los cuatro lanzan sus 8 proyectiles en todas las direcciones y golpean a los enemigos que
    encuentran (con 4 alrededor, 3 o 4 según el ángulo al azar de salida). Novedades: «Cuatro estallidos de proyectiles
    nuevos». Traducciones: `tools/i18n/<idioma>.part133.json` (Bosque de Árboles es 樹界降誕 en japonés; las Manos de
    Serpientes Ocultas, 潜影多蛇手).
- **Nueve de Meteoritos** (05-12-2026, por la noche, a petición, con sus diseños; los tipos los dio el usuario; los
  textos y cómo se reparte cada hoja, de Claude): **El Thor** (`elthor`, Eléctrico), **Icefall** (`icefall`, Agua),
  **Invocación de Rika** (`invocacionderika`, Fantasmal), **Mil Fleur** (`milfleur`, Natural), **Multiplicidad de
  Almas** (`multiplicidaddealmas`, Fantasmal), **Puño de Roca** (`punoderoca`, Tierra), **Raíces Malditas**
  (`raicesmalditas`, Natural), **Sables** (`sables`, Tierra) y **Telequinesis** (`telequinesis`, Psíquico). El usuario
  los pidió con la descripción del perfil y sus niveles (4 meteoritos, +10 % de lanzamiento, +25 % de área, +4
  meteoritos y +25 % de potencia), que son los que ya tenía: no hubo que cambiarlo. Al final de `NAMED` (no cambia la
  técnica gratis de nadie: comprobado con los 120).
  - **Dibujados enteros en su sitio**: cada hoja de 5 × 2 trae el efecto completo en el mismo punto (la marca en el
    suelo, lo que cae o brota y la explosión), así que **no caen desde el cielo** (`base: { drop: 0 }`) y se reparten con
    `inPlace` (en `js/attacks.js`, justo antes de `NAMED`): **marca** (su fotograma 1, quieto, debajo de los
    personajes), **aparición** (`sky`, 0,3 s, sin quedarse arriba: `linger: false`), **caída** (`fall`, 0,7 s) e
    **impacto** (0,5 s), todo anclado en el mismo punto del suelo y a la misma escala (`w` 40, `rw`). La mayoría:
    aparición 1-2, caída 3-5 e impacto 6-10; la Multiplicidad de Almas, caída 3-6 e impacto 7-10; las Raíces Malditas,
    aparición 1-3 y caída 4-5.
  - **Hojas** (`meteor.png`, con `pack-attack.ps1 -Align grid`: cada fotograma donde estaba en su celda). A las de El
    Thor y Sables, su 2.ª fila venía 20 y 17 px más alta que la 1.ª (el suelo saltaba al cambiar de fila): se bajó con un
    script de un solo uso; a Icefall e Invocación de Rika, la diferencia era de 5 y 9 px y moverla habría cortado el
    dibujo: se dejó. Su punto (`ax`, `ay`), el centro de lo que marca en el suelo en su primer fotograma; `rw`, su ancho
    (de 0,62 la Telequinesis, con su anillo estrecho, a 0,88 El Thor, con sus tres anillos). Iconos: un fotograma de cada
    uno (el 6 casi todos; Mil Fleur, el 5; Raíces Malditas, el 7; Telequinesis, el 4).
  - Comprobados en partida: los nueve aparecen a los pies del enemigo, hacen su animación en el sitio y le hacen daño al
    caer (dibujados en 6 momentos). Novedades: «¡Nueve meteoritos nuevos!». Traducciones:
    `tools/i18n/<idioma>.part134.json` (Mil Fleur es 千紫万红 en chino; la Multiplicidad de Almas, 多重魂).
- **Siete de Proyectil recto** (05-12-2026, por la noche, a petición, con sus diseños; los tipos los dio el usuario; los
  textos, el tamaño y cómo se reparte cada hoja, de Claude): **Agujas de Manipulación** (`agujasdemanipulacion`,
  Psíquico), **Ice Block Partisan** (`iceblockpartisan`, Agua), **Karate Gyojin** (`karategyojin`, Agua), **Memory
  Bomb** (`memorybomb`, Psíquico), **Mero Mero Mellow** (`meromeromellow`, Psíquico), **Rasengan** (`rasengan`, Viento)
  y **Spirit of Zephyr** (`spiritofzephyr`, Viento). El usuario los pidió con la descripción del perfil y sus niveles (1
  proyectil, +2 en cono, +10 % de lanzamiento, +2 en cono y +25 % de potencia), que son los que ya tenía: no hubo que
  cambiarlo. Al final de `NAMED` (no cambia la técnica gratis de nadie: comprobado con los 120).
  - **Hojas** (`proj.png`, con `pack-frames.ps1 -Align nose`: la punta delantera en el mismo sitio, que es donde
    golpea; el Rasengan, una esfera, `-Align center`, sin girar y en bucle a 12 fps). A las Agujas, el fotograma 8 (la
    aguja que revienta en un destello) quedaba 17 px atrás, porque el destello asoma por delante de la punta, y las
    motas del final, a la derecha: `-Pad 24 -Shift '8:17:0,9:11:0,10:21:0'`. Al Ice Block, `-Clean 40` le quita unas
    motas sueltas que hacían la celda el doble de alta. El Memory Bomb (su espiral) y el Mero Mero Mellow (los
    corazones) llevan `flip`, para no ir boca abajo hacia la izquierda.
  - **Fase en bucle con duración negativa** (nuevo en `frameOf`): `[primero, último, -s, fps]` dura hasta que a la parte
    le quedan `s` segundos de vida, así la última fase (el destello, la espuma, la piedra…) dura siempre `s`. Hizo falta
    porque estos proyectiles viven unos 2,2 s, no los 2,43 con los que cuentan los de antes: salen donde su dibujo ya no
    toca a quien los lanza (a unos 50 px) y llegan igual de lejos; con una fase fija de 1,93 s, la última no se veía.
    (Los de antes no se han tocado.)
  - **Tamaño**: de 30 px de celda el Rasengan (la esfera, unos 26) a 50 las Agujas (unos 38 con su estela). El Karate
    Gyojin (36) y el Mero Mero Mellow (40) son algo más pequeños de lo que pedía su dibujo: a nivel 5, cinco ondas o
    ráfagas más grandes en cono parecían un muro. Iconos: el fotograma 6 (el Mero Mero Mellow, el 7).
  - Comprobados en partida: los siete salen hacia el enemigo más cercano, en cono de 5 a nivel 5, le golpean y,
    hacia la izquierda, giran sin ir boca abajo; su animación del final se ve entera. Novedades: «Siete proyectiles
    rectos nuevos». Traducciones: `tools/i18n/<idioma>.part135.json` (Karate Gyojin es Fish-Man Karate en inglés y 魚人空手
    en japonés; Ice Block Partisan, 冰块·两棘矛 en chino).
- **Kirin, con un diseño nuevo** (05-12-2026, por la noche, a petición, con su diseño; Eléctrico, como el de antes): el
  Kirin de antes (un dragón que bajaba de una nube, del 20-11-2026) se había retirado unas horas antes y está en
  `_retirado/kirin/`. Vuelve con el **mismo id** (`kirin`; quien aún tenía comprado el de antes, tiene este; quien entró
  mientras estuvo retirado recuperó lo que costó) y al **final de `NAMED`** (no cambia la técnica gratis de nadie:
  comprobado con los 120). Dibujado entero en su sitio, como los nueve de Meteoritos de arriba (`inPlace`, `meteor.png`
  con `pack-attack.ps1 -Align grid`): 1, un anillo de rayos en el suelo (la marca); 2, saltan chispas (aparición); 3-5,
  un dragón de rayos sale del anillo y se alza (caída, 0,7 s); 6-10, se lanza contra el suelo, estalla y se apaga
  (impacto, 0,6 s). El anillo, en `ax` 0,5 y `ay` 0,91 (su fila más ancha; las dos filas, a la misma altura), `rw` 0,62.
  Icono: el 5 (el dragón entero). Comprobado en partida: sale bajo el enemigo y le hace daño.
- **Oni Giri, retirado** (05-12-2026, por la noche, a petición): su entrada de `NAMED` y su arte, en `_retirado/onigiri/`.
  Nadie lo tenía de técnica gratis ni en su `pool`; quien lo había comprado recupera lo que costó (`RETIRED`). Normal
  queda con 11. Novedades: «Kirin vuelve con un diseño nuevo» (con los dos cambios), y la de los seis Proyectiles rectos
  del 18-11-2026 pasa a «¡Cinco nuevas técnicas!», sin él (y la de los Meteoritos del 20-11-2026, a «Cuatro Meteoritos
  más», sin el Kirin de antes). Traducciones: `tools/i18n/<idioma>.part136.json` y `part137.json`.
- **Oni Giri, con un diseño nuevo** (05-12-2026, por la noche, unas horas después de retirarse, a petición, con su
  diseño): ahora de **Ataque en círculo a distancia** y de tipo **Viento**. Un remolino de viento verde en el suelo:
  1-4, las ráfagas se juntan (`appear`, 0,3 s); 5-8, el círculo cerrado con púas de viento (`loop`, 8 fps); 9-10, se
  deshace (`vanish`, 0,3 s). `zone.png` con `pack-frames.ps1 -Align ring`, y a los fotogramas 3 y 4 (remolinos sin
  elipse aún, que la herramienta dejaba unos 12 px bajos) `-Shift '3:0:-12,4:0:-10'`. Celda de 192 × 242, `ax` 0,5,
  `ay` 0,61, `rw` 0,84. Icono: el 6. Mismo id (`onigiri`) y al final de `NAMED` (no cambia la técnica gratis de nadie);
  sale de `RETIRED`. Quien aún tenía comprado el de antes en un personaje que no es de Viento lo recupera por la regla
  de los tipos. Comprobado en partida: atrae a los enemigos de alrededor al centro y les hace daño cada segundo.
- **Destello Negro, de Normal a Oscuro** (05-12-2026, por la noche, a petición). Era la técnica gratis de **Roger y
  Shanks** (su favorita del `pool`; los dos son Normal): ahora empiezan con la primera de Normal, el **Kunai Gigante**,
  y pasan a la lista de **Favoritas de otro tipo**. Quien lo había comprado para un personaje que no es de Oscuro
  recupera lo que costó (la regla de los tipos, en `migrate`; probado: 1.000 por técnica, una sola vez). Ninguna técnica
  gratis de un personaje de Oscuro cambia (la Bijudama va antes en `NAMED`). Novedades: «El Oni Giri vuelve como
  remolino de viento» (con los dos cambios). Traducciones: `tools/i18n/<idioma>.part138.json`.

### Del jugador (habilidades activas)

Las genéricas sirven para **todos los personajes**: se ofrecerán al **subir de nivel** cuando tengan diseño (de
momento ninguna lo tiene, así que no salen en partida; ver arriba) (técnica nueva o mejora de una que ya tienes, hasta
4 distintas a la vez, `SS.MAX_SLOTS`; 5 hasta el 28-11-2026) y se lanzan solas, cada una con su recarga (`SS.Weapons`). No se llevan de
inicio: la partida empieza con las técnicas del `start` del personaje (Naruto, el Rasen Shuriken) o, si no tiene, con la
Bijudama (ver arriba). Las
mejoras son acumulativas y la del nivel 1 ya cuenta al
conseguirla. «Velocidad de lanzamiento» divide la recarga (+10 % → recarga ÷ 1,1). Las estadísticas del personaje
también cuentan (su ficha, el entrenamiento, las habilidades pasivas y la habilidad especial): daño (la de la pasiva
Potencia), recarga (también la velocidad de casteo de Manos ágiles, que la divide) y área (radios y grosor). (Los
proyectiles extra, `S.amount`, que daba la reliquia Pluma de Cuervo y luego ya nada, se quitaron el 02-12-2026.)
Todos los números de abajo (daño, recarga, velocidad, alcance…) son provisionales y se retocan en su `base`. Las
técnicas a distancia (Proyectil recto, Ataque distante en línea, Estallido y Meteoritos, y con ellas sus ataques con
nombre) se activan desde un 50 % más lejos y llegan un 50 % más lejos que al principio; el Ataque en círculo no, porque es
un área a sus pies.
**Sonido al lanzarlas** (28-11-2026): todas las técnicas del jugador (también las de los clones del Kage Bunshin) suenan
al salir con **el mismo «pop» cremoso, corto y agradable, sin eco** (`cast` en `js/audio.js`, con `pop`: dura 60 ms y
se corta del todo al acabar, sin cola; dos capas con la misma envolvente que suben juntas una sexta menor en 30 ms, la
principal senoidal de re5 a si♭5 (al principio iba de mi4 a do5 y luego de la4 a fa5: se subió dos veces, una cuarta
cada vez, para que sonara más agudo) y un cuerpo cálido una octava por debajo, triangular y muy apagado; bajito y sin golpe
seco al entrar; como mucho una vez cada 0,2 s, así que con varias técnicas que salen a la vez o casi suena una sola, en
vez de varias seguidas que sonarían a eco). Lo pone `SS.Weapons` (`castSfx`, `js/attacks.js`), no cada `fire`. El mismo
día se probaron y se descartaron unas burbujas de 8 bits que subían: una aguda de onda cuadrada (de do6 a do7, con un
segundo «plip» una quinta por encima), una triangular de do5 a do6 (con Meteoritos una octava más grave, `castLow`) y
la misma, más bajita, de sol4 a re5; y luego este pop con una cola de 0,14 s y un brillo una octava por encima, que
sonaba con eco. Antes, el Proyectil recto, la Línea y el Estallido sonaban con el soplido `throw` (que sigue
usando el Tirador enemigo) y el Círculo no sonaba.
**Las habilidades solo suenan al lanzarlas: no suenan al impactar ni al chocar contra nada** (`js/game.js`): sin `boom`
al caer cada meteorito, sin `chestHit` al dar a un cofre, sin `clank` al chocar un proyectil contra un edificio. (El
definitivo, con su sonido `ult`, y el `hitSfx` de los ataques básicos se quitaron el 02-12-2026.)
Los ataques de los enemigos y recibir un golpe siguen sonando. **Los objetos caen sin sonido**: nada al romperse un
cofre o abrirse uno maldito (el sonido `chestOpen`, que ya no sonaba, se quitó el 02-12-2026; soltar objetos, `drop` y
`dropXp`, nunca tuvo sonido propio). Recogerlos sí
suena (`xp`, `coin`, `ramen`; y `ticket`, hasta que se quitaron los tickets el 01-12-2026), igual que los chasquidos mientras se abre el cofre maldito (`chestHit`).

- **Proyectil recto** (`recto`): un proyectil recto hacia el enemigo más cercano (se lanza si hay alguno a 390 px como
  mucho, `range`), que **se detiene en el primer enemigo al que golpea** (desde el 11-12-2026, a petición; antes
  atravesaba a todos en todos sus niveles) y llega hasta 510 px (`reach`). **Perforación** (`pierce`, los enemigos que
  atraviesa antes de detenerse): 0 al empezar, +1 en el nivel 4 y +2 más en el 5 (atraviesa a 3 y se detiene en el
  4.º); la Unión Diabólica suma otros 2. Los elementos pequeños que se rompen (la hierba…) no le gastan perforación
  (`propsFree`): los rompe y sigue. Los edificios lo paran igual. Al añadir proyectiles, los
  nuevos no salen rectos: salen en diagonal, abiertos en cono alrededor del primero, y se van separando poco a poco a
  medida que avanzan: 0,16 rad entre uno y el siguiente (`spread`; un 20 % más juntos que los 0,2 de antes: dos
  vecinos van a 4 px a los 0,08 s, a 15 px a los 0,4 s y a 29 px a los 0,8 s). Base: 12 de daño cada 1,2 s, 210 px/s.
  Vale también para sus ataques con nombre (Rasen Shuriken, Bijudama, Kunai Gigante, Chidori, Flecha de Fuego, Katon,
  Ráfaga de Ki y Tajo Antimagia; el Oni Giri, hasta el 05-12-2026).
  - Tuvo una **puntería automática** (los proyectiles se curvaban hacia el enemigo) que se probó y se quitó: van rectos.
  - Nv 1: un proyectil, que se detiene al golpear · Nv 2: +2 proyectiles (3, en cono) · Nv 3: +10 % de velocidad de
    lanzamiento · Nv 4: +2 proyectiles (5) y perforación +1 · Nv 5 (máx.): +25 % de potencia y perforación +2 (3).
  - Partes del diseño: `proj` (el proyectil en vuelo) y `hit` (el impacto).
- **Ataque distante en línea** (`linea`): un rayo en forma de cilindro hacia delante (hacia el enemigo más cercano), que aparece
  entero de golpe (0,3 s) y daña una vez a **todos** los enemigos que atraviesa; los edificios lo cortan. Mientras se
  ve, **va pegado a quien lo lanza**: si se mueve, todo el rayo (rebotes incluidos) se mueve con él, sin cambiar de
  dirección, en vez de quedarse flotando donde salió (también el Kamehameha). Con rebote,
  desde el último enemigo alcanzado salta al enemigo más cercano que aún no ha tocado (a 60 % de su distancia como
  mucho). Se lanza si hay un enemigo a su largo + 15 px como mucho. Base: 16 de daño cada 1,8 s, 165 px de largo (se
  lanza desde 180 px) y 9 px de grosor.
  - Nv 1: +10 % de velocidad de lanzamiento · Nv 2: +30 % de distancia · Nv 3: +10 % de grosor · Nv 4: +25 % de
    potencia · Nv 5: rebota entre enemigos (2 rebotes).
  - Partes del diseño: `beam` (el cuerpo del rayo, que se estira), `start` (destello de salida) y `end` (impacto en el
    extremo).
- **Ataque en círculo bajo el jugador** (`circulo`): cada cierto tiempo aparece un círculo bajo los pies del jugador (le sigue
  mientras dura) que daña una vez a los enemigos que están dentro (hasta el 28-11-2026 también los apartaba); solo se
  lanza si hay alguno dentro. Base:
  26 de daño (desde el 15-12-2026, ver **Equilibrio del juego entero**; antes, 14) cada 2,2 s, radio de 38 px.
  - Mejoras **provisionales** (aún sin definir): Nv 1: el círculo · Nv 2: +15 % de área · Nv 3: +10 % de velocidad de
    lanzamiento · Nv 4: +15 % de área · Nv 5: +25 % de potencia.
  - Parte del diseño: `ring` (el círculo en el suelo, centrado en `ax`, `ay`; se ajusta al radio: la celda entera, o
    la parte `rw` de su ancho, mide 2 × r). Diseños: Black Hurricane, Destello Negro, Diable Jambe, Flor de Cerezo y
    Onda Explosiva (ver arriba).
- **Estallido de proyectiles** (`estallido`): muchos proyectiles a la vez desde el jugador, repartidos por igual en
  todas las direcciones; solo se lanza si hay algún enemigo a 195 px o menos, y llegan hasta ahí. Base: 6 proyectiles (8 con la mejora del
  nivel 1) de 17 de daño (desde el 15-12-2026, ver **Equilibrio del juego entero**; antes, 8) cada 2,4 s.
  - Nv 1: +2 proyectiles (8) · Nv 2: +10 % de velocidad de lanzamiento · Nv 3: +2 proyectiles (10) · Nv 4: +10 % de
    velocidad de lanzamiento · Nv 5: +25 % de potencia.
  - Partes del diseño: `proj` (cada proyectil), `hit` (el impacto) y `burst` (destello al salir, opcional: debajo de
    los personajes, lo que diga su `dur` o 0,3 s). Diseños: Cartas de Póker, Cuchillas de Viento, Espada de Ki y Pound
    Ho (ver arriba).
- **Meteoritos** (`meteoritos`): de 4 a 8 meteoritos caen, uno tras otro (0,1 s entre uno y el siguiente, `gap`),
  sobre los enemigos de alrededor (a 255 px como mucho; si hay menos enemigos que meteoritos, el resto cae cerca al azar,
  a ±135 × ±105 px) y al caer dañan a todos los que estén dentro de su círculo. Base: 1 meteorito (4 con la mejora del
  nivel 1) de 12 de daño (desde el 15-12-2026, ver **Equilibrio del juego entero**; antes, 18) cada 3 s, radio de 20 px.
  - Nv 1: +3 meteoritos (4) · Nv 2: +10 % de velocidad de lanzamiento · Nv 3: +25 % de área de impacto · Nv 4: +4
    meteoritos (8) · Nv 5: +25 % de potencia.
  - **Animación base** (la de todos sus diseños; 18-11-2026): cada meteorito tarda **1 s** (`fall`) desde que aparece
    hasta que cae, y mientras, en el suelo, su marca crece hasta su radio:
    1. **Aparición**, los primeros 0,3 s (`open`): en el cielo, **240 px por encima** (`drop`) de donde va a caer.
    2. **Caída**, los 0,7 s restantes: desde ahí hasta el suelo, cada vez más deprisa, como algo que cae de verdad.
    3. **Impacto**: al tocar el suelo daña y estalla (la explosión dura el `dur` de su parte `impact`; si no, 0,4 s).

    Antes caía desde 150 px en 0,6 s, frenando al llegar, y sin aparición. Los números se retocan en su `base`.
  - **Apunta por delante** de los enemigos que se mueven (`lead` en su `base`: 1, a donde estarán al caer; 0, a donde
    están al lanzarlo): como tarda 1 s en caer, cada meteorito cae donde estará su enemigo en ese momento si sigue
    andando igual (`ahead` en `js/attacks.js`, con el paso de cada enemigo, `e.vx` y `e.vy`, que guarda `js/game.js`), y
    si va hacia el jugador, sin pasar de donde se para a golpearle (24 px de él). En una prueba alternando tandas en la
    misma partida, cada tanda de 8 alcanzó casi el doble de enemigos que sin apuntar (52,6 frente a 28,6, con unos 15
    enemigos andando al lanzarla).
  - **Partes del diseño** (cómo se adapta cualquier diseño, ahora y en adelante): `sky` (la aparición: un portal, una
    nube…), `fall` (el meteorito que cae), `impact` (la explosión) y `mark` (la marca en el suelo).
    - `sky`, `fall` e `impact` comparten el **mismo anclaje** (`ax`, `ay`: el punto de su celda que toca el suelo al
      caer) y la **misma escala** (su celda mide 2 × r de ancho, o 2 × r / `rw`; con `size` en una parte, más grande).
    - `sky` se dibuja con ese punto 240 px por encima de donde cae: sus fotogramas, repartidos en la aparición; después,
      su primer fotograma (el portal solo) se queda ahí y se desvanece en la primera mitad de la caída.
    - `fall`, con ese punto bajando desde ahí hasta el suelo (sus fotogramas, repartidos en la caída, o los de sus
      `phases`); `impact`, en el suelo.
    - Así, un diseño dibujado **entero en su sitio, en una sola celda** (el portal se abre, sale el meteorito y llega al
      suelo, como el Meteorito devastador) se reparte en partes sin descolocarse: la aparición con sus primeros
      fotogramas y la caída con el último, que sigue bajando desde donde estaba.
    - `sky`, `fall` e `impact` se dibujan **encima de los personajes** (el efecto `meteor`); la marca, debajo (el efecto
      `mark`, que es el que daña). Las partes que no tiene un diseño se dibujan provisionales (la marca, una sombra que
      crece; la caída, un orbe de su color; la explosión, un destello).
    - Cada parte puede llevar **su propio anclaje** cuando lo que cae no aterriza donde se ve el impacto (los clavos de
      la Resonancia: la caída, anclada en sus puntas; la explosión, en sus anillos) y sus `phases`, con los tiempos de
      su momento (la aparición, la caída, la explosión o, en la marca, desde que aparece hasta que cae). Con `rw`, el
      dibujo mide lo que golpea aunque no llene su celda.
    - La **marca dibujada** (un círculo mágico, como el de las Espadas de Luz) aparece en 0,15 s, sin crecer.
    - Con `linger: false` en `sky` (cuando lo que aparece en el cielo es lo mismo que cae, como el meteorito del Moko
      Meteoro), aparece desvaneciéndose en la primera mitad de la aparición y no se queda arriba al empezar a caer (si
      no, se vería dos veces).
- **Proyectil teledirigido** (`teledirigido`; 04-12-2026, a petición): un proyectil que **busca solo al enemigo más
  cercano** (se lanza si hay alguno a su radio de detección, `seek`, como mucho: 300 px) y **lo persigue**: en vuelo va
  girando hacia él poco a poco (`turn`, 4 rad/s; no de golpe: se le ve curvarse) hasta darle. Cada segundo en vuelo gira
  un 150 % más deprisa, para que nunca se quede dando vueltas alrededor de un enemigo sin llegar a darle. **Si su
  objetivo muere antes**, busca otro dentro de su radio de detección, desde donde está el proyectil (cada 0,1 s mientras
  no haya ninguno; sin nadie, sigue recto). **Los proyectiles extra van a por el mismo enemigo**: salen abiertos en
  abanico, uno a cada lado (0,55 rad entre uno y el siguiente, `spread`), y se curvan hasta él. Da a lo primero que toca
  (normalmente su objetivo, también a quien se cruce) y se acaba ahí, con su impacto; lo paran los edificios. **Duración
  máxima**, 3,5 s (`life`): si no encuentra a quién, desaparece. Apuntando con el ratón (Ajustes → Accesibilidad), va a
  por el enemigo más cercano al ratón. Base: 19 de daño (desde el 15-12-2026, ver **Equilibrio del juego entero**; antes, 14) cada 1,4 s, 170 px/s. Cada proyectil gira con `p.steer` (lo
  llama `updateProj`, en `js/game.js`, antes de moverlo: `homing`, en `js/attacks.js`). Sus mejoras de velocidad (`spd`)
  y de radio (`seek`) se suman en `stats`, como las demás.
  - Nv 1: un proyectil teledirigido · Nv 2: +2 proyectiles (3) · Nv 3: +10 % de velocidad de lanzamiento y +20 % de
    velocidad de desplazamiento · Nv 4: +2 proyectiles (5) y +25 % de radio de detección · Nv 5 (máx.): +25 % de
    potencia.
  - Partes del diseño: `proj` (el proyectil en vuelo, mirando a la derecha: gira hacia donde va), `hit` (el impacto;
    con `mirror`, mira hacia donde iba) y `burst` (el destello al lanzarlo, a sus pies, opcional: debajo de los
    personajes, le sigue, lo que diga su `dur` o 0,4 s). Diseños: Death Meteor, Misil de Tiburón de
    Agua y Thunder Shark Tempo (ver arriba).
  - En la subida de nivel, «Activa · Teledirigido», en turquesa (`.lvo.cat-teledirigido`, elegido por Claude); en el
    Entrenamiento, su grupo va tras los otros cinco (`TECH_ORDER`).
- **Invocaciones** (`invocacion`; Mascotas autónomas; 04-12-2026, a petición): **criaturas aliadas que van solas por el
  mapa**. **Cada criatura es su propio ataque con nombre**: el **Death Swarm** y la **Manipulación de Espíritus
  Malditos** (ver abajo), cada uno con su icono, su tipo y sus niveles, y se pueden llevar los dos a la vez. (Hasta la tarde del
  04-12-2026 eran una sola técnica, la genérica del perfil, con las dos criaturas como diseños suyos y cada invocación
  de una al azar; a petición del usuario se separaron. Las cuentas que la habían comprado en el Entrenamiento o la
  llevaban de inicio tienen en su lugar el Death Swarm: `js/save.js`.) Cada criatura:
  - **Aparece** junto al personaje (a 36 px, `INV_RING`, repartidas a su alrededor y la primera por el lado del
    enemigo), quieta, con sus fotogramas `appear` (sale de su charco, 0,5 s, `INV_IN`).
  - **Busca al enemigo más cercano** a ella (a 170 px como mucho, `seek`, y que no esté a más de 230 px del personaje,
    `leash`: no se va lejos; si ese está más lejos, el más cercano al personaje), **va a por él** (88 px/s, `spd`: algo
    más que el personaje) y se pone a su lado, por el lado en el que está ella, y **le ataca** cada 0,75 s (`rate`): un
    mordisco de 10 de daño (`dmg`) a él y a los que tenga pegados (12 px alrededor, `bite`, × el área del personaje),
    con un chispazo de su color y un pequeño salto hacia él. **Cuando lo mata, busca otro enseguida**; si su objetivo se
    aleja demasiado del personaje, lo deja.
  - **Sin enemigos a su alcance, se queda con el personaje**: vuelve a su sitio a su alrededor y le sigue (si se queda
    atrás, un 50 % más deprisa; a más de 420 px, como al entrar en una grieta, aparece a su lado).
  - **Pasados 8 s (`dur`) se va**: su aparición al revés, desvaneciéndose (0,45 s, `INV_OUT`).
  - **No recibe daño, no choca con nada** (ni con los enemigos ni con el personaje; tampoco con los edificios: las dos
    de ahora flotan, un poco por encima de su sombra) **y no estorba al personaje**: es un efecto de la técnica
    (`G.fx`, con `update: minionAI` en `js/attacks.js`), no un personaje. Se dibuja entre los personajes, por su altura
    (`ysort`: `js/game.js` lo mete en la lista ordenada), y si queda delante del personaje y pegada a él, el personaje se
    vuelve a dibujar encima, como con sus técnicas.
  - **Cuántas a la vez**: cada vez que se lanza, invoca las que falten hasta `n` (**1 → 2 → 3**); nunca hay más de n de
    la misma técnica (las de los clones del Kage Bunshin cuentan aparte, y siguen al personaje). Solo se lanza si hay
    algún enemigo a 190 px del personaje (`seek` + 20: que lo vean al salir); si no, o si ya están todas, se reintenta
    cada 0,25 s. La recarga (11 s) es más larga que lo que duran: a nivel 1, 8 s de invocación cada 11 s; con las
    mejoras de duración y de velocidad de lanzamiento, a nivel máximo, 10 s cada 9,6 s: casi seguidas.
  - Nv 1: una invocación durante 8 s · Nv 2: +1 invocación (2) · Nv 3: +25 % de duración y +15 % de velocidad de ataque ·
    Nv 4: +1 invocación (3) y +20 % de velocidad de movimiento · Nv 5 (máx.): +25 % de potencia y +15 % de velocidad de
    lanzamiento. Mejoras propias, en `stats`: `dur` (× duración), `atk` (el tiempo entre ataques, `rate`, ÷ (1 + atk)) y
    `spd` (su velocidad de movimiento).
  - **Diseño de la criatura** (la parte `minion` del ataque con nombre): `src`, `cols`, `rows`, `w`, `ax`, `ay` (sus
    pies, en el suelo), `mirror` (se voltea para mirar hacia donde va o hacia su objetivo; la imagen mira a la derecha
    o, con `left`, a la izquierda) y sus fotogramas `appear: [primero, último]` (sale del suelo), `idle` (quieta o
    mordiendo, en bucle a 5 fps) y `run` (moviéndose, y en el salto del mordisco, en bucle a 9 fps). Los elige el dibujo
    de la criatura según lo que hace (`f`, un fotograma concreto en `drawArt`). Su tipo es el de su técnica
    (`SS.ATTACK_TIPOS`) y su color, el del ataque (el de su chispazo). Diseños: Death Swarm y Manipulación de Espíritus
    Malditos (ver arriba). La técnica genérica del perfil, sin diseño, no sale en partida.
  - En la subida de nivel, «Activa · Invocación», en rosa (`.lvo.cat-invocacion`, elegido por Claude); en el
    Entrenamiento, su grupo va tras el de Teledirigido (`TECH_ORDER`).
- **Trampa sobre enemigo** (`trampa`; DoT / Trampa sobre enemigo aleatorio, daño continuo y propagación; 04-12-2026, a
  petición): **una trampa o maldición que se pega a un enemigo al azar** de los que hay a 200 px del personaje (su radio
  de alcance, `range`) y **le hace daño continuo**: 17 por segundo (`dmg`; desde el 15-12-2026, ver **Equilibrio del juego entero**; antes, 10), en golpes de 8,5 cada 0,5 s (`tick`), durante
  5 s (`dur`). **Le sigue a donde vaya**: es un efecto (`G.fx`, con `update: trapAI` en `js/attacks.js`) pegado a su
  enemigo (`host`), que se coloca en él cada fotograma.
  - **Si su enemigo muere antes de que acabe, salta** al enemigo más cercano a él, a 90 px como mucho (`jump`, su radio
    de propagación), **con el tiempo que le quedaba** (la duración no se reinicia: es la de la trampa, no la de cada
    enemigo; sus golpes siguen al mismo ritmo). En el nuevo se vuelve a formar (`appear`) y donde estaba queda cómo salta
    (`jump`, como la semilla que sale volando) o cómo se deshace (`vanish`). Si no hay nadie a ese radio (o le quedan
    menos de 0,15 s), se acaba ahí. Los cofres y los objetos del mapa no cuentan. Puede saltar tantas veces como le dé
    tiempo.
  - **Un enemigo nunca tiene dos de la misma técnica a la vez** (ni al ponerlas ni al saltar: salta al más cercano que no
    la tenga); sí puede tener las de técnicas distintas (un Amaterasu y una Costura de Sombras, por ejemplo).
  - **Sus estados** (04-12-2026, tarde, a petición: lo que hace cada una según la lista del usuario; en su `trap`):
    - **Inmovilizar** (`hold`: Costura de Sombras y Atadura del Árbol): mientras la tiene, su enemigo **no se mueve**
      (no anda, no le apartan los demás y se queda en su animación de reposo), aunque sigue golpeando y lanzando su
      técnica si tiene al jugador a su alcance. La trampa lo marca cada fotograma (`e.held`, hasta `G.time` + 0,15 s) y
      `js/game.js` lo mira al moverle (`updateEnemies`) y al elegir su animación (`foeAI`). **Los jefes no se
      inmovilizan** (sí reciben su daño), elegido por Claude: si no, con 5 trampas se quedarían quietos casi siempre.
    - **Volar hasta su enemigo** (`fly`, px/s: Enjambre de Insectos, 170, y Brotes Malditos, 240): en vez de aparecer en
      él, sale de quien la lanza y va hasta él, persiguiéndole si se mueve (`flyF`, sus fotogramas en vuelo; `arc`, lo
      que sube a mitad de camino: la semilla va en arco). **Mientras vuela no hace daño y su reloj está parado**: los
      5 s cuentan desde que llega. Al saltar, vuela desde donde estaba (el enjambre se va entero; la semilla deja la
      planta que la lanza, su `jump`), y si su enemigo muere mientras vuela, busca otro igual que al saltar (sin nadie,
      se desvanece en el aire). Llega a los 2 s como mucho.
  - **Cuántas a la vez**: cada vez que se lanza pone las que falten hasta `n` (**1 → 3 → 5** enemigos a la vez), cada
    una en un enemigo distinto, elegido al azar: **primero los que no tienen ninguna trampa** y, si no hay bastantes, los
    que tienen la de otra técnica. Si no hay a quién o ya están todas, se reintenta cada 0,25 s. La recarga (6 s) es algo
    más larga que lo que duran: a nivel 1, 5 s de trampa cada 6 s; desde el nivel 3, 6,25 s cada 5,45 s: siempre
    puestas. Las de los clones del Kage Bunshin cuentan aparte para el máximo, pero tampoco se ponen en un enemigo que ya
    tenga la de esa técnica (sin probar aún en partida con los clones).
  - Nv 1: un enemigo afectado durante 5 s · Nv 2: +2 enemigos (3) · Nv 3: +25 % de duración y +10 % de velocidad de
    lanzamiento · Nv 4: +2 enemigos (5) y +25 % de radio de propagación · Nv 5 (máx.): +25 % de potencia. Mejoras
    propias, en `stats`: `dur` (× duración) y `jump` (× radio de propagación).
  - **Diseño** (la parte `trap` de cada ataque con nombre): `src`, `cols`, `rows`, `w`, `ax`, `ay` (el punto que va en
    los pies del enemigo; con `body`, en el centro de su cuerpo), `front` (se dibuja delante del enemigo; si no, detrás,
    como un aura: va entre los personajes, por su altura, `ysort`, medio píxel delante o detrás de su enemigo) y sus
    fotogramas (del 0 al 9): `appear: [primero, último, segundos]` (se forma, también en cada enemigo al que salta),
    `loop: [primero, último, fps]` (mientras dura), `vanish: [primero, último, segundos]` (se deshace al acabar; sin él,
    se desvanece en 0,3 s, `TRAP_FADE`) y `jump` (lo que queda donde estaba al saltar; sin él, `vanish`; con `mirror`,
    mira hacia el enemigo al que salta: la imagen, a la derecha). **En los jefes, más grande**, según su alto
    (`trapScale`: de ×1,2 a ×2,6). Con `hold`, `fly`, `flyF` y `arc`, sus estados (arriba). Diseños: Amaterasu, Costura
    de Sombras, Enjambre de Insectos, Brotes Malditos e Ilusión Demoníaca: Atadura del Árbol (ver arriba). Sin diseño,
    un disco de su color.
  - En la subida de nivel, «Activa · Trampa», en lima (`.lvo.cat-trampa`, elegido por Claude); en el Entrenamiento, su
    grupo va tras el de Invocaciones (`TECH_ORDER`).
- **Armas orbitales** (`orbital`; Orbitals; 05-12-2026, a petición): **armas o entidades de energía que giran sin parar
  alrededor del personaje** y **golpean a todos los enemigos que tocan**. Son efectos (`G.fx`, con `update: orbAI` en
  `js/attacks.js`), uno por arma, que comparten su grupo (`grp`: a quién rodean, su ángulo, su velocidad de giro y su
  radio).
  - **Le acompañan al moverse**: cada fotograma se colocan alrededor de donde esté, vaya hacia donde vaya, y el giro
    sigue igual (3,2 rad/s, `rot`: una vuelta cada ~2 s). La órbita es un círculo en el suelo visto en perspectiva (una
    elipse: 42 px de radio a los lados, `orbit`, y un 70 % de eso arriba y abajo, `ORB_SQ`), y las armas van 12 px por
    encima (`ORB_H`), a la altura de la cintura: las de detrás del personaje se dibujan detrás de él (van entre los
    personajes, por su altura, `ysort`). Cada arma mira hacia donde gira y deja detrás su estela, un trozo de la órbita
    del color del ataque que se apaga.
  - **Golpe**: 18 de daño (`dmg`; desde el 15-12-2026, ver **Equilibrio del juego entero**; antes, 12) a cada enemigo que toca (10 px de radio de golpe, `size`, más el suyo), con un chispazo
    en él y su dibujo de golpe (`hit`) 0,15 s. **Cada arma no vuelve a golpear al mismo enemigo hasta pasados 0,5 s**
    (`every`; lo lleva cada arma en `hits`), para que el contacto prolongado no haga un daño excesivo. Con 2 armas, un
    enemigo pegado a la órbita recibe un golpe cada ~1 s.
  - **Duran 5 s** (`dur`) y la recarga es de 7 s (`cd`): no hay ninguna hasta la siguiente invocación. Al salir crecen
    desde el personaje hasta su órbita (0,3 s, `ORB_IN`) y al acabarse se desvanecen (0,3 s, `ORB_OUT`); mientras, no
    golpean. Solo se lanzan si hay algún enemigo a 160 px (`range`); si no, se reintenta cada 0,25 s. Si se vuelven a
    lanzar mientras siguen ahí (con mucha velocidad de lanzamiento), las mismas vuelven a durar 5 s.
  - **Repartidas a la misma distancia** (**2 → 4 → 6**): al añadirse más, las que ya estaban van al hueco más parecido a
    donde estaban (la primera no se mueve), las nuevas a los que quedan, y todas se deslizan hasta quedar equidistantes
    (`ORB_SLIDE`). **Las que llegan al subir de nivel salen enseguida**, sin esperar a la siguiente invocación y con lo que
    les queda a las demás: `onLevel` del perfil, que llama `SS.Weapons.levelUp` desde `js/game.js` al elegir la mejora
    (sin reiniciar la recarga).
  - Nv 1: 2 armas orbitales durante 5 s · Nv 2: +2 armas (4) · Nv 3: +20 % de velocidad de rotación y +10 % de
    velocidad de lanzamiento · Nv 4: +2 armas (6) y +25 % de tamaño de las armas · Nv 5 (máx.): +25 % de potencia.
    Mejoras propias, en `stats`: `rot` (× velocidad de rotación) y `size` (× tamaño: su dibujo y su radio de golpe).
    El área del personaje (pasivas) agranda la órbita y las armas.
  - Las de los clones del Kage Bunshin giran alrededor de cada clon (un grupo por clon; su daño, a «Kage Bunshin») y se
    desvanecen si el clon se va.
  - **Diseño** (las partes del ataque con nombre): `orb` (el arma, mirando hacia donde gira: a la derecha en la imagen,
    con `rot` y `flip`, para que no salga boca abajo al ir hacia la izquierda; sus fotogramas, en bucle a sus `fps`) y
    `hit` (el arma al golpear; sin él, la de `orb`). Su `w`, con el tamaño base; con las mejoras de tamaño o de área, más
    grande. Diseño: Puños Relámpago (ver arriba). Sin diseño, un orbe de su color.
  - En la subida de nivel, «Activa · Orbital», en celeste (`.lvo.cat-orbital`, elegido por Claude: el de su perfil, más
    claro que el azul del Ataque en línea); en el Entrenamiento, su grupo va tras el de Trampa (`TECH_ORDER`).
  - Comprobadas en partida paso a paso (05-12-2026): 2 armas a nivel 1 que golpean 5 veces a cada enemigo de alrededor
    en sus 5 s; un enemigo pegado a un arma quieta, un golpe cada ~0,5 s; al subir a los niveles 2 y 4, las nuevas salen
    al momento y las 6 quedan equidistantes; con los clones del Kage Bunshin, un grupo por clon. Sin probar aún contra
    jefes.
- **Torretas estáticas / Minas en el terreno** (`desplegable`; Deployables; 05-12-2026, a petición): **entidades
  estáticas que se despliegan en el suelo** y se quedan donde se pusieron aunque el personaje se mueva: **torretas**
  que atacan solas a los enemigos cercanos o **minas** que estallan cuando uno entra en su radio de detección. Son
  efectos (`G.fx`, con `update: depAI` en `js/attacks.js`), uno por entidad.
  - **Dónde**: repartidas alrededor del personaje, a `ring` px (56; una elipse, con un 75 % de eso arriba y abajo,
    `DEP_SQ`): la primera hacia el enemigo más cercano y las demás a la misma distancia unas de otras, para cubrir más
    terreno; si el sitio choca con un edificio o un elemento del mapa, más cerca, y si tampoco, a sus pies. Solo se
    lanzan si hay algún enemigo a 240 px (`range`; si no, se reintenta cada 0,25 s). Duran 10 s (`dur`) y la recarga es
    de 8 s (`cd`), así que llega a haber dos tandas a la vez.
  - **Torreta** (`kind: 'turret'`): sale (appear) y, cada 1,2 s (`rate`), si hay un enemigo a 150 px (`seek`, su radio
    de detección), carga (charge), se gira hacia él y le dispara (fire) un rayo desde su boca hasta él: 12 de daño
    (`dmg`), y lo mismo a los que tenga a 16 px (`r`, su área de impacto); luego se recompone (recover) y espera (idle).
    Si su objetivo muere mientras carga, dispara al más cercano. Al acabarse, se deshace (su aparición al revés,
    0,4 s, `DEP_VANISH`).
  - **Mina** (`kind: 'mine'`): armada, plana en el suelo, debajo de los personajes (`under`; sin el borde blanco del
    nivel máximo, que volvía blancas sus grietas finas). Cuando un enemigo entra en su radio de detección, estalla
    (erupt) y a los `hitAt` s hace su daño a todos los de su área. Sin `wall`, se acaba ahí (o al agotar su tiempo sin
    estallar, desvaneciéndose). **Con `wall: s`** (el Muro de Tierra) lo que sale **se queda como un muro** (settle,
    luego hold) hasta el final de su duración, y al menos `wall` s, que **bloquea el avance de los enemigos** (no el del
    personaje ni los proyectiles): un segmento horizontal (`solid`: medio ancho y grosor, de `block`). En
    `js/game.js`, `updateEnemies` reúne una vez por fotograma los efectos con `solid` y, tras mover a cada enemigo, lo
    aparta de ellos (`pushFromSolids`): se queda parado contra el muro y, como al chocar con un edificio, lo rodea. **Los
    jefes no se bloquean** (sí reciben el golpe). Al acabarse, se hunde (sus fotogramas de salir, al revés).
  - **Límite**: como mucho 8 a la vez (`cap`) de la misma técnica y de quien la lanza; si se pasa, **las más antiguas
    se van** para dejar sitio. Las de los clones del Kage Bunshin se despliegan alrededor de cada clon y cuentan aparte
    (su daño, a «Kage Bunshin»).
  - Nv 1: 1 entidad durante 10 s · Nv 2: +2 (3) · Nv 3: +25 % de duración y +10 % de velocidad de lanzamiento · Nv 4:
    +2 (5) y +25 % de radio de detección · Nv 5 (máx.): +25 % de potencia y +20 % de área de impacto. En `stats`, `seek`
    sube con el +% de las mejoras (sin el área del personaje) y `r` con el área (también la de las pasivas); el rayo
    de la torreta engorda con su área.
  - **Diseño** (las partes del ataque con nombre): `dep` (la entidad: `src`, `cols`, `rows`, `w`, `ax` y `ay` en el
    suelo, `mirror`: mira hacia su objetivo con la imagen a la derecha, y `kind`), con un rango de fotogramas por
    estado: `[primero, último, segundos]` (appear, charge, fire, recover, erupt, settle; opcional `vanish`) o, los que
    van en bucle (idle y armed), `[primero, último, fps]`; `hold` (el fotograma del muro), `hitAt`, `wall`, `block` y,
    en la torreta, `muzzle` (su boca, en fracciones de su celda, mirando a la derecha). Y `shot` (el rayo: se estira de
    la boca al enemigo, `stretch`, `cap`, `hk`; dura `dur` s, 0,22 por defecto; sin él, un rayo de su color). Diseños:
    Magic Cannon Flower y Muro de Tierra (ver arriba). Sin diseño, un disco de su color.
  - En la subida de nivel, «Activa · Desplegable», en arena (`.lvo.cat-desplegable`, elegido por Claude: el de su
    perfil, distinto del naranja de Meteoritos); en el Entrenamiento, su grupo va tras el de Armas orbitales
    (`TECH_ORDER`).
  - Comprobadas en partida paso a paso (05-12-2026): la flor a nivel 1, 9 disparos en ~10,8 s entre dos tandas; las 5
    flores del nivel máximo, cada una a su enemigo; el muro, que estalla al acercarse un enemigo, le hace daño, lo
    detiene contra él y deja que lo rodee; el límite de 8; una mina sin muro (estalla una vez y se va); con los clones
    del Kage Bunshin, las suyas aparte. Sin probar aún contra jefes.
- **Barrido horizontal** (`barrido`; Horizontal Sweep; Mecánica F; 05-12-2026, por la noche, a petición, con seis
  ataques con nombre y sus diseños. Hubo otro Barrido horizontal ese mismo día que se quitó entero, a petición, antes
  de este, y luego también su copia en `_retirado/`; este es nuevo, de la descripción nueva): **una onda alargada,
  estrecha y de lado (una pared de energía) que aparece justo delante del personaje y avanza en línea recta hacia el
  enemigo más cercano**, dañando una vez a cada enemigo que atraviesa. Es un efecto (`G.fx`, con `update: sweepAI` en
  `js/attacks.js`) por onda.
  - **Hacia dónde**: antes de lanzarla, el personaje se gira hacia el enemigo más cercano (se mueva hacia donde se
    mueva; apuntando con el ratón, hacia el ratón), en cualquiera de los 360°. La línea sale de lado respecto a hacia
    donde va: si el enemigo está a la derecha, va de arriba abajo y avanza hacia la derecha; si está arriba, de lado a
    lado y avanza hacia arriba; en diagonal, inclinada. Sale a 20 px de él (`SWEEP_GAP`) y se lanza si hay algún
    enemigo a su distancia como mucho (si no, se reintenta cada 0,25 s). Los clones del Kage Bunshin lanzan las suyas
    desde su sitio, cada una hacia el más cercano a ellos.
  - **Cómo avanza**: a 260 px/s (`spd`) hasta 220 px (`len`), manteniendo su forma, su anchura y su dirección; daña a
    todos los que atraviesa, sin detenerse ni desviarse. No va pegada al personaje, no gira ni crece, no deja rastro y
    los edificios no la paran: al recorrer su distancia, desaparece. Golpea una franja de 120 px de anchura (`w`, de un
    extremo al otro; crece con el área de las pasivas) y 26 px de grosor (`thk`, de delante atrás; crece con la anchura).
    14 de daño (`dmg`; desde el 15-12-2026, ver **Equilibrio del juego entero**; antes, 20) cada 4,6 s (`cd`; desde el 16-12-2026, a petición de Sergio: «tendrá más cooldown, añádele 2 segundos»;
    antes, 2,6).
  - **Varias seguidas**: con más barridos (`n`), salen uno tras otro cada 0,25 s (`gap`), cada uno con su sonido y el
    gesto del personaje, y cada uno busca de nuevo al enemigo más cercano antes de salir (sin nadie, va hacia donde fue
    el anterior). Si el clon que las lanzaba se va, las que faltaban ya no salen.
  - **Sin efectos propios**: solo el daño (desde la misma noche del 05-12-2026, a petición; ver «Los seis de Barrido
    horizontal», en **Ataques con nombre**).
  - Nv 1: un barrido con apuntado automático · Nv 2: +25 % de anchura de la línea · Nv 3: +1 barrido y +10 % de velocidad
    de lanzamiento · Nv 4: +1 barrido y +25 % de distancia recorrida · Nv 5 (máx.): +25 % de potencia. Todo se suma y
    vale para todos los barridos.
  - **Diseño** (`sweep`): la onda entera, de lado (de izquierda a derecha) y con lo de arriba hacia donde avanza (gira
    hacia donde va). `src`, `cols`, `rows`, `w` (ancho de la celda en px del juego con la anchura de su base: con más
    anchura, más grande), `ax` y `ay` (su centro: el punto de la celda que va en su línea), `lift` (px sobre el suelo),
    `appear` [primero, último, segundos] (al aparecer), `loop` [primero, último, fps] (mientras avanza, en bucle) y `end`
    [primero, último, segundos] (al final de su recorrido). `hit` (opcional): el impacto al dar a un enemigo (si no, un
    chispazo de su color). Sin diseño, una franja de su color.
  - En la subida de nivel, «Activa · Barrido», en plata (`.lvo.cat-barrido`, elegido por Claude: el de su perfil, el
    único que no se confunde con ninguno); en el Entrenamiento, su grupo va tras el de Torretas / Minas (`TECH_ORDER`).
    En Novedades, «¡Llegan los barridos!», con el icono del Thunderbolt.
  - Comprobado en partida paso a paso (05-12-2026, por la noche): hacia la derecha, arriba y en diagonal, la onda sale
    delante del personaje, de lado, y avanza recta; daña a los enemigos de su franja (a 50, 150 y 228 px, y al de 55 px
    de lado) y no al de 75 px de lado, al de más allá de su recorrido (262 px) ni al de detrás; con +25 % de anchura,
    también al de 68 y 80 px de lado; a nivel 5, 3 barridos seguidos (150 px de anchura, 275 px de recorrido): si el
    primer enemigo ya no está, los siguientes van al que queda; los clones del Kage Bunshin lanzan los suyos (y, si el
    clon se va, los que faltaban no salen); con 150 enemigos y los seis a nivel 5 a la vez, 400 pasos (y 100 dibujados)
    en ~670 ms sin errores. En la subida de nivel, «Activa · Barrido» en plata, con su tipo. (Entonces aún con sus
    efectos propios, que también se comprobaron.)
- **Ataque frontal con evolución radial** (`frontal`; Frontal to Radial Attack; Mecánica G; 05-12-2026, por la noche, a
  petición. Hubo otro ese mismo día, que golpeaba hacia donde miraba el personaje: se quitó entero, a petición, antes
  de este): **un golpe (un puño) que sale del personaje hacia el enemigo más cercano que se le acerca** y daña una vez
  a cada enemigo de su **área de impacto** (no solo al que buscaba); en su nivel máximo **evoluciona y sale en las 8
  direcciones a la vez**. Es un efecto (`G.fx`, con `update: fistAI` en `js/attacks.js`) por golpe y, en su nivel
  máximo con diseño `radial`, uno más, su estallido (`radialAI`).
  - **Hacia dónde** (`frontTarget`): antes de cada golpe busca, en su **radio de detección** (su alcance, `len`, y
    `seek` px más, 10: para dar también al que está a punto de llegar; más el radio del enemigo), al enemigo más
    cercano **que se acerca**: entre los que van hacia el personaje o están quietos (pegados a él, golpeándole; su paso,
    `e.vx` y `e.vy`), el más cercano, y solo si no hay ninguno así, el más cercano de los que se alejan (el Tirador,
    que guarda las distancias). Ni cofres ni objetos. El personaje **se gira hacia él** (`G.aim`, 0,3 s; se mueva hacia donde se mueva, sin
    pararse) y lo lanza hacia allí; apuntando con el ratón, hacia el ratón. **Sin nadie en su radio no se lanza**: el
    personaje sigue mirando hacia donde miraba y espera (se reintenta cada 0,25 s). Los clones del Kage Bunshin golpean
    desde su sitio hacia el más cercano a ellos. El personaje hace su gesto de lanzar.
  - **Qué golpea**: lo que ha recorrido el golpe, una franja de `w` px de ancho (56 la genérica; crece con el área de
    las pasivas) desde el personaje hasta donde llega: se estira (a `spd` px/s; la genérica, 1100, casi en un instante)
    hasta `len` px (su **alcance**; 150 la genérica); nada de lo que tiene detrás. Va pegado al personaje (le sigue si se
    mueve). Al llegar, golpea (solo se ve) y se deshace (`FIST_STAY`, 0,22 s, o el `stay` de su diseño). 26 de daño
    (`dmg`) cada 2,2 s (`cd`) la genérica.
  - **Quemaduras** (`burn`: segundos, en la base del ataque con nombre; Calidus Brachium, 3): el enemigo arde y cada
    `tick` s (0,5) recibe `burnK` × el daño del golpe por segundo (0,2); si ya ardía por la misma técnica, se renueva
    (no se suma). **Los jefes también arden** (es daño, no un estado). Mientras arde, tres llamitas a sus pies (`burnDraw`)
    y un parpadeo naranja (`e.burnT`; en `js/game.js`, `drawEnemy` le pone `FOE_BURN`). La genérica no quema.
  - Nv 1: un golpe con orientación automática hacia el enemigo más cercano que se acerca · Nv 2: +20 % de alcance ·
    Nv 3: +25 % de potencia · Nv 4: +25 % de alcance y +20 % de potencia · Nv 5 (máx.): **evoluciona**: 8 golpes a la
    vez, repartidos cada 45°, cada uno con todas sus mejoras (en `levels`, `n: 7`: 1 + 7). **Ya no se gira hacia
    nadie** (cubren todas las direcciones): solo espera a que haya alguien en su radio, y el primero sale hacia él.
  - **Diseño** (las partes del ataque con nombre): `fist`, **el puño entero, pegado al personaje**, mirando a la
    derecha (gira hacia donde va y, hacia la izquierda, se voltea de arriba abajo, para no salir boca abajo): del
    personaje (su borde de atrás, `FIST_GAP`, 6 px por delante) hasta su alcance. `src`, `cols`, `rows`, `w` (ancho de
    la celda en px del juego con el alcance de su base: con más alcance se alarga, y con más anchura, la `w` de su base,
    engorda), `ax` y `ay` (el punto de la celda que va en el personaje: `ax` 0, su borde de atrás), `lift` (px sobre
    el suelo), `grow` [primero, último] (sus fotogramas mientras se estira, según lo que lleva), `hit` [primero, último]
    (al llegar, durante `stay` s) y `stay`. `radial` (opcional): en su nivel máximo, en vez de un puño por golpe, **un
    estallido centrado en el personaje que crece con sus golpes** (que entonces no se ven), girado con el primero: `src`,
    `cols`, `rows`, `w` (ancho de la celda de referencia), `ax` y `ay` (su centro), `tip` (lo lejos que quedan del
    centro las puntas de sus rayos, en fracciones del ancho de la celda), `start` (px a los que salen sus golpes),
    `lift`, `grow` y `end` [primero, último] (mientras crece y, al llegar, durante `stay` s) y `stay`. `boom`
    (opcional): un estallido aparte al llegar cada puño. Sin diseño, una estela y un puño de su color y un estallido de
    discos. Hoy tiene uno: **Calidus Brachium**.
  - En la subida de nivel, «Activa · Frontal», en añil (`.lvo.cat-frontal`, elegido por Claude: el de su perfil, el
    único libre que no se confunde con los demás); en el Entrenamiento, su grupo va el último (`TECH_ORDER`). En
    Novedades, «¡Llegan los ataques frontales!», con el icono del Calidus Brachium.
  - Comprobado en partida paso a paso (05-12-2026, por la noche), con Calidus Brachium: con el personaje mirando a la
    izquierda, golpea al enemigo que se acerca por arriba a la derecha (a ~49 px) y no al que está más cerca (40 px)
    pero se aleja; el personaje se gira hacia él; lo quema (llamas y parpadeo naranja). Con un enemigo a 120 px (más
    allá de su radio, 62 px a nivel 1) no se lanza ni se gira y lo reintenta a los 0,25 s. Daña a todos los de su
    franja (a 30 y 48 px y al de 16 px de lado) y no al de 70 px, al de detrás ni al de arriba. Alcance por nivel: 52,
    62, 62, 75 y 75 px; potencia ×1, ×1, ×1,25, ×1,45 y ×1,45. A nivel 5, 8 golpes y el estallido, que alcanzan a los 8
    enemigos de sus ejes (a 55 px), sin que el personaje se gire. Un clon del Kage Bunshin golpea desde su sitio hacia
    el más cercano a él. Con 150 enemigos, el Calidus y la genérica a nivel 5 y luego a niveles 1 y 2, 400 pasos (y
    100 dibujados) en ~350 ms sin errores. Los 6 diccionarios cargan, con todos sus textos.
- **Ataque de teletransporte encadenado** (`teletransporte`; Chained Teleport Attack; Mecánica H; 05-12-2026, a
  petición): **el personaje desaparece y aparece al instante junto a un enemigo cercano y le golpea**; con las mejoras
  **encadena varios teletransportes seguidos**, cada uno contra un enemigo. Es a la vez ataque y movimiento: atraviesa
  grupos, cambia de sitio y sirve para escapar. Es un efecto (`G.fx`, la secuencia, con `update: warpAI` en
  `js/attacks.js`) que mueve al personaje de salto en salto.
  - **A quién**: antes de cada salto, entre los enemigos que hay a `seek` px (su **radio de alcance**, 140 la base) de
    donde está el personaje **en ese momento** (no de donde empezó): en el primero, el más cercano; en los siguientes,
    uno al azar de los que **aún no ha golpeado** en esta secuencia y, si no queda ninguno a su alcance, uno de los ya
    golpeados (con más de uno, otro que el último). Ni cofres ni objetos (`warpPick`). **Sin ningún enemigo a su alcance
    no se lanza** (se reintenta cada 0,25 s); si se queda sin enemigos a mitad, la secuencia se acaba ahí.
  - **Cada salto**: aparece **al otro lado del enemigo**, como si lo hubiera atravesado (a su radio más el del personaje
    y 6 px; si allí hay un edificio, justo fuera de él). Donde desaparece, su efecto (`blink`); del sitio que deja al que
    llega, **estelas de velocidad** de su color (tres rayas finas con el centro blanco que se apagan, `warpTrail`) e
    **imágenes residuales** del personaje por el camino (tres fantasmas blancos, los mismos del dash del Super Saiyan,
    `P.ghosts`). Durante 0,04 s (`WARP_HIDE`) no se le ve; luego aparece, se gira hacia el enemigo, hace su gesto de
    golpear (el puñetazo) y le golpea: `dmg` al enemigo y a lo que tenga a `r` px (14; con el área de las pasivas, más),
    con su efecto (`strike`) y un pequeño temblor. Ritmo: `spd` saltos por segundo (7 la base). Cada salto, menos el
    primero (que suena al lanzarla, `cast`), con un `swoosh`.
  - **Mientras dura** (`G.P.warp` en `js/game.js`: `{ fx, hide, left }`): **invulnerable** (a los golpes, a los
    proyectiles, al jefe final y también a la lava) y **sin control** (ni el joystick ni las teclas le mueven; tampoco el
    dash del Super Saiyan ni el empujón de la onda de un jefe). **Al acabar se queda donde dio el último golpe** (no
    vuelve), **recupera el control al instante y deja de ser invulnerable** (0,12 s después del último golpe,
    `WARP_HOLD`, para que se vea), con su efecto final (`end`) donde se queda. Entre el final de una secuencia y el
    principio de la siguiente, al menos 0,4 s de control (`WARP_FREE`: con la recarga muy corta, o con varias técnicas
    de teletransporte, no se encadenan sin dejarle moverse). Al entrar en una grieta o salir de ella, una secuencia a
    medias se acaba. `left`: un seguro por si la secuencia se perdiera (se acaba igual).
  - **Los clones del Kage Bunshin no se mueven**: la secuencia va de enemigo en enemigo desde ellos, con sus estelas y
    sus golpes, sin imágenes residuales ni invulnerabilidad del personaje.
  - Nv 1: un teletransporte con golpe, sin cadena · Nv 2: +1 teletransporte y +10 % de radio de alcance · Nv 3: +1
    teletransporte y +10 % de velocidad de lanzamiento · Nv 4: +1 teletransporte y +20 % de velocidad de movimiento
    (más saltos por segundo: lo deprisa que va de enemigo en enemigo) · Nv 5 (máx.): +1 teletransporte y +25 % de
    potencia. Golpes por secuencia: 1, 2, 3, 4 y 5. 30 de daño (`dmg`) por golpe cada 3,4 s (`cd`) la base.
  - **Diseño** (las partes del ataque con nombre; una hoja, con cada parte en sus fotogramas): `blink`, donde desaparece
    en cada salto (sin girar); `strike`, el golpe, centrado en el cuerpo del enemigo y girado hacia donde iba el salto
    (la imagen mira a la derecha; con `flip`, hacia la izquierda se voltea de arriba abajo), y `end` (opcional), donde se
    queda al acabar (sin girar). De cada una: `src`, `cols`, `rows`, `w` (ancho de la celda en px del juego), `ax` y `ay`
    (el punto de la celda que va en su sitio: en `blink` y `end`, a sus pies, más `lift` px por encima), `rot` y `flip`
    (`strike`), `frames` [primero, último] (repartidos a lo largo de su vida) y `dur` (segundos). Sin diseño, discos y
    chispas de su color. Hoy tiene tres: **Botas de Rayo**, **Hiraishin Asalto Relámpago** y **Shishi Sonson**.
  - En la subida de nivel, «Activa · Teletransporte», en magenta (`.lvo.cat-teletransporte`, `#f03cff`, elegido por
    Claude: el de su perfil, entre el morado del Círculo y el rosa de las Invocaciones, más vivo que los dos); en el
    Entrenamiento, su grupo va el último (`TECH_ORDER`). En Novedades, «¡Llegan los teletransportes encadenados!», con el
    icono del Hiraishin.
  - Comprobado en partida paso a paso (05-12-2026), con las Botas de Rayo: a nivel 1, con dos enemigos a 60 y 100 px,
    salta al más cercano (aparece a 82 px, al otro lado), le golpea una vez y no al de 40 px más allá, y la secuencia se
    acaba 0,15 s después; con el único enemigo a 300 px no se lanza ni se mueve. A nivel 5 (5 saltos, 154 px de radio,
    8,4 saltos por segundo, recarga 3,1 s, potencia ×1,25): el primero al más cercano, los siguientes a los que aún no
    había golpeado y, cuando no quedaba ninguno a su alcance, repite uno ya golpeado (otro que el último); tres golpes
    de 50 durante la secuencia no le quitan vida; se queda donde dio el último golpe. Con el joystick a la derecha no se
    mueve mientras dura y, al acabar, sí. Un clon del Kage Bunshin encadena sus golpes (a la mitad de daño) sin moverse
    ni mover al personaje. Con 150 enemigos y las tres a nivel 5, 400 pasos (y 100 dibujados) en ~490 ms sin errores.
    En pantalla, las tres con sus estelas, imágenes residuales y efectos; la carta de la subida de nivel y Novedades. Los
    6 diccionarios cargan, con todos sus textos.
- **Ataque en círculo a distancia** (`zona`; 05-12-2026, por la noche, a petición: la mecánica y sus niveles, del
  usuario; los números, de Claude): un círculo en el suelo, **lejos de quien lo lanza**, que **atrae** a los enemigos
  cercanos hacia su centro, los **atrapa** dentro y les hace **daño cada segundo** mientras están en él; al acabar su
  duración, **suelta** a los que siguen vivos.
  - **Dónde**: sobre el enemigo (a 210 px como mucho, `range`) que tiene más enemigos alrededor, a su radio de atracción
    (de los 40 más cercanos; a igualdad, el más cercano). Solo se lanza si hay alguno.
  - **Atracción**: los enemigos a 2 × su radio del centro (`reach`) quedan **inmovilizados** (`e.held`, como las trampas
    con `hold`: no andan ni les apartan los demás; siguen golpeando si tienen al personaje a su alcance) y el círculo los
    **arrastra** hacia su centro a 90 px/s (`pull`; dentro del círculo, a la mitad), hasta el 60 % de su radio
    (`ZONE_CORE`): así se quedan repartidos dentro y no en un punto. Chocan con las mesetas como al andar
    (`world.move`). Cada enemigo, de un solo círculo a la vez (`e._zone`). **Los jefes** (también Shenlong) ni se mueven
    ni se quedan: solo reciben el daño.
  - **Daño**: 6 por segundo (`dmg`; desde el 15-12-2026, ver **Equilibrio del juego entero**; antes, 9), en golpes cada 0,5 s, a los que están dentro del círculo (los de fuera que se
    acercan, aún no). Radio 44 px (`r`), dura 3 s (`dur`) y se lanza cada 5 s (`cd`). Mientras se deshace (`vanish`) ya
    no atrae ni daña: los suelta.
  - **Niveles** (los del usuario): 1, el círculo con atracción y daño continuo; 2, +25 % de radio (`area`; con él crece
    lo que atrae); 3, +10 % de velocidad de lanzamiento; 4, +25 % de fuerza de atracción (`pull`, mejora nueva de
    `stats`) y +20 % de duración; 5, +25 % de potencia.
  - **Dibujo** (`zoneAI` hace la atracción y el daño, como efecto: `updateFx`, después de mover a los enemigos): la parte
    `zone`, ajustada al radio (`fit`, con `rw`); lo que está en el suelo, debajo de los personajes; con `front`, delante
    (con `lift`, más arriba; con `alpha`, translúcido). Sin diseño, un círculo de su color que late.
  - **Su color** (subida de nivel, `.lvo.cat-zona`; elegido por Claude): frambuesa, `#c8507a`. Etiqueta «Atracción»
    («Activa · Atracción»). En el Entrenamiento, su grupo va el último (`TECH_ORDER`). En Novedades, «¡Llegan los
    ataques en círculo a distancia!», con el icono de Room. Traducciones: `tools/i18n/<idioma>.part130.json`.
  - **Comprobado en partida** (05-12-2026), con Room a nivel 1 y Naruto: con 6 enemigos agrupados a 140 px, uno a 70
    px del grupo y otro a 160, el círculo sale sobre el grupo; los que estaban a su alcance (también el de 70 px, que
    entra en 1 s) quedan quietos y se juntan a ~26 px del centro, el de 160 no se mueve; cada uno recibe 6 golpes en
    3 s (×0,75: Room es Normal contra Sakura, Normal) y, al acabar, quedan libres y vuelven a moverse. Los seis,
    dibujados en 6 momentos con enemigos dentro.

### De los enemigos

Los usan los personajes enemigos de rareza Épica o más (ver **Enemigos**, en **La partida**). El daño es el del
puñetazo del enemigo multiplicado por el del perfil; la recarga, un valor al azar entre las dos de `cd`, más corta a
medida que sube la dificultad y en los élite.

- **Tirador** (`tirador`): conserva la forma de moverse de los enemigos a distancia: se queda a entre 70 y 120 px del
  jugador (si se acerca, retrocede) y le dispara un proyectil recto cada 2,2 a 3,2 s (×0,8 de daño, 110 px/s, lo paran
  los edificios), con el gesto de su puñetazo. Si el jugador le alcanza, le golpea cuerpo a cuerpo como todos.
  - Partes del diseño: `proj` (su proyectil en vuelo) y `hit` (cómo se deshace al dar al jugador, al chocar con algo o
    al acabar su recorrido: donde estaba, siguiendo un poco hacia delante, 0,25 s).
  - **Su proyectil tiene 6 diseños** (`shots`): **Sombra** (`sombra`, llamas moradas), **Viento** (`viento`, hojas
    verdes con ráfagas), **Relámpago** (`relampago`, rayo amarillo), **Roca** (`roca`, piedra que se agrieta), **Agua**
    (`agua`) y **Fuego** (`fuego`). Cada personaje que usa el Tirador **lanza siempre el mismo**: el `foeShot` de su
    ficha o, si no lo tiene, por turnos en el orden de la Colección (`SS.foeShotOf`), así salen todos más o menos por
    igual. Imágenes: `assets/attacks/tirador/<id>.png` (original en `src/`), 10 fotogramas en una cuadrícula de 5 × 2
    alineados por la punta delantera, hechas con `tools/pack-attack.ps1`. Fotogramas 1-5: se forma al salir (0,2 s); 5
    y 6: se alternan en vuelo (10 fps); 7-10: se deshace (la parte `hit`). Miran a la derecha y giran hacia donde van.
    Miden unos 22 px del juego de largo (`SHOT_K`: px del juego por px de la hoja) y el punto que golpea (radio de 4
    px, como antes) va 4 px por detrás de la punta (`SHOT_HEAD`).
- (Los otros tres perfiles de enemigo, **Onda** (`onda`, una onda alrededor del enemigo), **Rayo** (`rayo`, un rayo en
  línea hacia el jugador) y **Meteorito individual** (`meteorito`, uno que caía donde estaba el jugador), con sus
  avisos en el suelo y su gesto a cámara lenta (`windup`, `castAnim`, `G.foeFx`), nunca tuvieron diseño y se quitaron
  el 02-12-2026: copia en `_retirado/limpieza-2026-12-02/`.)

Las habilidades de los esbirros de `SS.ENEMIES` (cono, abanico y estallido de proyectiles de enemigo: `enemyCast`, con
los avisos `cone` y `fan`) se quitaron también el 02-12-2026, con el patrón de jefe que los invocaba (`summon`). Los
demás patrones de los jefes (abanico, anillo y espiral de esferas, meteoritos, rayo, teletransporte…) siguen en
`js/game.js` (`bossPattern`), sin perfil.

## Perfiles de mejora

Las **habilidades pasivas** (las mejoras de subida de nivel) que se eligen en partida, junto a las activas (las
técnicas: ver **Habilidades del jugador: activas y pasivas**). Cada una tiene su
**perfil** en `js/data/jutsus.js` (`SS.PASSIVES[id]`): su nombre, su mecánica (`tag`), lo que suma cada nivel a las
estadísticas del personaje (`s`), **cuántas veces sale** (`max`, su nivel máximo), sus textos y su diseño. Se ofrecen a
**todos los personajes**, se llevan **todas a la vez** (`SS.MAX_PASSIVES`, en `js/data/jutsus.js`: caben las 8; las
habilidades activas tienen su propio máximo, 4, `SS.MAX_SLOTS`) y cada una sale hasta llegar a su nivel máximo.
**Cada una tiene su tope** (21-11-2026): su nivel máximo es **aquel en el que llega a lo más que tiene sentido
subirla**, con la misma lógica que la Bolsa imantada (que llega hasta recogerlo todo desde donde sea, su premio `top`)
y que **Manos ágiles**, cuyo tope es el de velocidad: a nivel 50 (+20 % por nivel, +1000 %) las recargas son 11 veces
más cortas y el **Rasen Shuriken se lanza cada 0,11 s** (1,2 s sin ella; 0,4 con 10 niveles, 0,2 con 25). Al llegar
a su tope, su mejora deja de salir. Lo de cada nivel se suma (nivel 3 = 3 veces lo del nivel 1), siempre lo mismo. Si
ya no queda nada que mejorar (las 4 técnicas y todas las pasivas al máximo), la subida de nivel ofrece ramen o
ShuriKoins. Ninguna técnica se lanza más de una vez cada 0,05 s (`MIN_CD` en `js/attacks.js`; 0,18 hasta el
21-11-2026): solo un seguro para que el navegador no se ahogue; con Manos ágiles al tope no se llega.
(Historia del 21-11-2026: primero todas subieron sin límite menos la Bolsa imantada, con Agilidad y Manos ágiles
rindiendo cada vez menos; luego Manos ágiles sin tope a +10 % por nivel; y al final, estos topes.)

La fila de subida de nivel muestra su icono, su nombre en partida, «Pasiva» y su mecánica (`tag`, con los nombres de
la lista: «Pasiva · Coraza», «Pasiva · Síntesis»…; solo «Pasiva» si se llama igual, como Potencia), el nivel que sube (`Nv 7 → MÁX` en el último) y lo que da el nivel siguiente (con el total). Al final de la línea del nombre, su
nivel: rayitas si sale hasta 10 veces y una barra con «13/50» si sale más (la barra «Sin límite», para una sin
máximo, se quitó el 02-12-2026 con `SIN_LIMITE`: hoy todas lo tienen). Los números
por nivel son provisionales y se retocan en su `s`. Las 13 pasivas anteriores (Fortaleza, Sharingan, Clones de
Sombra…) ya no existen; de sus iconos solo queda `p_byakugan`, que usa el objeto imán del botín mientras carga el suyo
(los demás se quitaron el 02-12-2026, y `p_sharingan`, el de Puntos Vitales en el Entrenamiento, el 07-12-2026: ahora
es `i_vital`, el Rinnegan del usuario).

| Mecánica | Perfil (id) | Nombre en partida | Por nivel | Sale (nivel máximo) | Al máximo |
| --- | --- | --- | --- | --- | --- |
| Potencia | `potencia` | **Potencia** | +10 % de daño de las técnicas (hasta el 02-12-2026 decía también ataques básicos y definitivo) | 50 veces | +500 % (seis veces el daño) |
| Velocidad | `velocidad` | **Agilidad** | +5 % de velocidad de movimiento | 20 veces | +100 % (el doble; más, y el personaje sería incontrolable) |
| Imán | `iman` | **Bolsa imantada** | +30 % de radio de recogida: la experiencia y los objetos del suelo (ramen, ShuriKoins…) vuelan hacia ti desde más lejos | 10 veces (la única con máximo) | Del 1 al 9, +270 % (el radio pasa de 34 a unos 126 px); el 10, **todo lo que hay en el suelo, a cualquier distancia** (`magnetAll`: el radio se vuelve infinito) |
| Síntesis | `regeneracion` | **Regeneración** | +0,5 de vida por segundo | 50 veces | +25 de vida por segundo |
| Vitalidad | `vitalidad` | **Vitalidad** | +10 % de vida máxima (y te curas lo que sube) | 50 veces | +500 % (seis veces la vida) |
| Aprendizaje | `aprendizaje` | **Sabelotodo** | +10 % de experiencia | 20 veces | +200 % (el triple) |
| Coraza | `armadura` | **Armadura** | +2 de armadura (cada golpe recibido se reduce armadura ÷ (armadura + 15): −57 % con 10 niveles, −73 % con 20) | 30 veces | +60 (−80 % de daño recibido; más, y serías invulnerable) |
| Velocidad de cast | `casteo` | **Manos ágiles** | +20 % de velocidad de casteo: la recarga de las técnicas se divide entre 1 + el total | 50 veces | +1000 % (recargas 11 veces más cortas: el Rasen Shuriken, cada 0,11 s) |

Vitalidad es nueva (antes había 7 mejoras). Los ids de Síntesis (`regeneracion`) y Coraza (`armadura`) no cambian, para
no tocar nada de lo que ya los usa.

**Diseños.** Para pedirlo: **«Añade este diseño a la pasiva: Bolsa imantada»** (o por su mecánica: «…a la pasiva de
Imán»). De momento cada perfil admite una parte (`parts`): `icon`, el icono de la carta de subida de nivel, del HUD y
de la pausa (cuadrado, se guarda en `assets/passives/<id>/icono.png`, 128 px, con el original en `src/`; se pone en su
`icon`, con `ICON('<id>')`). El icono lo hace `tools/pack-icons.ps1` a partir de la imagen de `src/` (con fondo
transparente), igual que los de la interfaz: recorta la figura, la centra con 4 px de margen y la reduce sin perder los
bordes. Mientras no tiene diseño (o mientras carga, en un lienzo) se usa su icono provisional en pixel art (`p_<id>` en
`js/sprites/icons.js`). Si un diseño trae algo más (un aura o un destello en el personaje, por ejemplo), se le añade
como una parte nueva.

**Las 8 tienen ya su icono con diseño** (18-11-2026; pixel art de 1254×1254 con fondo transparente, originales en
`Iconos habilidades pasivas/<mecánica>/`, fuera del proyecto, copiados en `assets/passives/<id>/src/<id>.png`):

| Mecánica | Nombre en partida | Diseño |
| --- | --- | --- |
| Potencia | Potencia | Un puño cerrado con dos dedos vendados |
| Velocidad | Agilidad | Una zapatilla naranja con alas y un rayo (1312×1199) |
| Imán | Bolsa imantada | Un imán de herradura rojo con puntas plateadas que atrae destellos dorados |
| Síntesis | Regeneración | Un orbe verde con una cruz brillante, un anillo y destellos |
| Vitalidad | Vitalidad | Un corazón rojo brillante |
| Aprendizaje | Sabelotodo | Un cerebro rosa |
| Coraza | Armadura | Una armadura plateada con ribetes dorados |
| Velocidad de cast | Manos ágiles | Un reloj de arena dorado |

Los pixelados de antes (un estallido, un rayo, un imán, un corazón con una cruz, un corazón con una flecha, un pergamino,
un escudo y un reloj de arena) siguen en `js/sprites/icons.js` como reserva.

## Retratos (ilustraciones)

Para añadir o cambiar la ilustración de un personaje en la Colección, el menú y la Tienda:

1. Guarda la imagen en `assets/portraits/src/<id>.webp` (o `.png` / `.jpg`), con el id del personaje.
   Funciona mejor con fondo liso claro y contorno oscuro.
2. Ejecuta `powershell -ExecutionPolicy Bypass -File tools\pack-portraits.ps1`.
   Quita el fondo y las sombras grises bajo los pies, recorta al personaje, lo reduce a 288×288, lo guarda en `assets/portraits/<id>.png` y actualiza `js/data/portraits.js`.

`$NO_HOLES`, al principio del script, sirve para diseños con zonas grandes del mismo color que el fondo (piel muy pálida, rayas blancas): en ellos no se buscan huecos cerrados entre brazos y cuerpo.

## Guardado

Las cuentas se guardan en el navegador (`localStorage`). Para pasar el progreso a otro dispositivo:
Ajustes → Cuenta → «Generar código de transferencia», y en el otro dispositivo pegarlo en la pantalla de inicio de sesión.
(Los códigos se quitarán cuando todo se guarde en la nube.) El idioma es del dispositivo (`shinobiSurvivors.lang`), no
de la cuenta.
Al abrir una cuenta antigua se le quitan los personajes que ya no existen (y sus partidas y misiones); conserva ShuriKoins, entrenamiento y logros (y sus tickets, que desde el 01-12-2026 pasan a ser llaves normales: ver **Tienda**). Desde la partida por tiempo, también se le quita
el récord de rondas (`best`) y sus misiones de rondas pasan a minutos (con el mismo objetivo). Desde el Entrenamiento de
cada personaje (18-11-2026), su entrenamiento de toda la cuenta (`training`) pasa a cada personaje que ya tenía. Desde
que se quitaron los territorios (29-11-2026), su récord de cada uno (`bestTime`) pasa al de la cuenta
(`stats.bestTime`), se quita el último desbloqueado (`unlocked`), sus misiones se quedan sin territorio y su historial
(`history`, las 30 últimas partidas) pasa a `runs`, las partidas de los rankings de Récords. Desde la limpieza del
02-12-2026 se le quitan también las evoluciones (`stats.evos` y los logros e1 y e2), las misiones de evolucionar, de
enemigos de un tipo y de jefes (`evo`, `killsType`, `boss`) y la tecla del definitivo.

## Estructura

```
index.html, css/style.css
js/dibujo.js           motor de pixel art (rasterizado, contornos, sombreado); antes pixel.js, nombre que bloquean los bloqueadores de anuncios
js/sprites/            anim.js (animación de los personajes; descarga sus hojas bajo demanda), icons.js (iconos de la interfaz),
                       fx.js (humo, anillos, portal de las grietas, flecha, números y FX.pixCell para el pixel art)
js/data/               characters.js (rarezas, animes y personajes), levels.js (terrenos, grietas,
                       habilidades especiales y jefes; los esbirros, SS.ENEMIES, se quitaron el 02-12-2026),
                       tipos.js (tabla de tipos: los 11 tipos y los de cada ataque, personaje y jefe),
                       pasivas.js (la habilidad pasiva única de cada personaje),
                       jutsus.js (técnicas y pasivas), progression.js, charsheets.js y portraits.js (generados por tools/pack-characters.ps1 y tools/pack-portraits.ps1)
assets/characters/     hojas de animación (src/<id>/ = originales, una por animación; <id>.png = fotogramas recortados,
                       sin las filas de $PL_SKIP)
assets/portraits/      retratos de la Colección (src/ = ilustraciones sueltas; <id>.png = recortadas)
assets/fx/             efectos de la partida (grieta.png: el portal de las grietas, pixel art de PixelLab, con su GIF
                       original en src/; flecha.webp: la flecha ilustrada que señala la grieta; flecha-borde.png: la
                       del borde de la pantalla, de src/flecha-borde.png con tools/pack-icons.ps1)
assets/fotos/          fotos de los personajes para los menús (tiras de tools/pack-photos.ps1; src/<id>.gif = originales)
assets/pickups/        lo que hay en el suelo de la partida, en pixel art: xp.png (el orbe de experiencia, una tira de
                       tools/pack-strip.ps1), cofre.png y cofre-maldito.png (los cofres) y ramen.png, iman.png y sello.png (los objetos del
                       botín), estos de tools/pack-pixel.ps1; sus originales en src/ y la versión de 128 px
                       (-icono.png) del orbe, los cofres, el ramen y el imán para Novedades (sello-icono.png,
                       cofre-madera-icono.png y cofre-escamas-icono.png se quitaron el 02-12-2026)
assets/tienda/         la Tienda (01-12-2026; tools/pack-tienda.ps1): cajas/<anime>-<categoría>.png (480 px, apertura),
                       cajas/mini/ (240 px, tarjetas) y llaves/<llave>.png e <llave>-icono.png
(hasta el 01-12-2026) assets/gacha/: animación de invocación, en pixel art (hoy en _retirado/invocacion/assets-gacha/; sobre.png: hoja de 4×4 del sobre; altar.png: hoja de
                       4×2 del altar, las dos rehechas con tools/pack-sheet.ps1; comun, raro, epico, legendario y
                       unico.png: placas de rareza, la de Único en rojo ennegrecido (tools/make-unico-badge.ps1: ver
                       Celestial pasa a llamarse Único); src/ = los originales tal como llegaron; fondos/<anime>.webp: fondo de cada colección;
                       sobre-icono.png: el primer fotograma del sobre, 128 px, para Novedades, con
                       tools/pack-attack-icon.ps1 -Sheet assets\gacha\sobre.png -Cols 4 -Rows 4 -Frame 1)
assets/terrain/        elementos de los mapas: src/<escenario>-elementos.png = la hoja de elementos de cada mapa, y
                       <escenario>/elementos/ = sus objetos en pixel art (tools/pack-elementos.ps1, con
                       js/data/elementos.js); src/<escenario>.webp = la ilustración de cada escenario, solo como
                       referencia de su temática (ya no la usa nada); los recortes ilustrados de antes, en
                       _retirado/elementos-anteriores/; suelo-icono.png: 64 px del suelo en pixel art del Bosque,
                       ampliados a 128, para Novedades; src/suelo/ = las referencias del dibujo del suelo (cesped.webp,
                       agua.webp, lava.webp, electricidad.webp); cielo/icono.png = el icono del Santuario Celestial
                       en Novedades (el Santuario se dibuja por código: js/cielo.js)
js/suelo.js            el dibujo del suelo en pixel art (copiado de assets/terrain/src/suelo/): césped con motas, matas y
                       flores, la franja de hierba, la pared de bloques de tierra y su sombra de los desniveles, los
                       colores de cada papel y de cada escenario (lut), para el suelo de los terrenos (js/terrain.js)
js/data/suelo.js       texturas del agua, la lava y la electricidad (tools/pack-suelo.ps1)
tools/pack-suelo.ps1   reduce las referencias del agua, la lava y la electricidad a sus píxeles y colores → js/data/suelo.js
assets/passives/       iconos de las habilidades pasivas (<id>/icono.png, 128 px, de tools/pack-icons.ps1; su original
                       en <id>/src/)
assets/specials/       iconos de las habilidades especiales de los jefes (<nombre>/icono.png, 128 px, de
                       tools/pack-pixel.ps1; su original en <nombre>/src/)
js/world.js            mundo por sectores: colisiones (también con las mesetas), charcos (zoneAt, slowAt), elementos
                       rotos (breakProp), sombras y nubes, y el dibujo de los 7 terrenos de pixel
                       art (la aldea de Konoha, el clima y el suelo neutro, vacio, se quitaron el 02-12-2026)
js/terrain.js          el terreno de los mapas, el mismo en todos los escenarios: suelo de césped con los colores de
                       cada uno (SUELOS, que es también la lista de escenarios), mesetas (HIGH), charcos (ZONE) y
                       elementos (KINDS, TUNE), generados por sectores; el suelo de cada sector, pintado píxel a píxel
                       en pixel art
js/cielo.js            el Santuario Celestial, el terreno de la batalla final (05-12-2026), dibujado por código en pixel
                       art: su cielo con nubes, la plataforma (FLOOR) con su barandilla, sus adornos y sus objetos (OBJS,
                       elementos a doble resolución); por dónde se anda (clamp)
js/game.js             bucle de partida, reloj (partida por tiempo), enemigos, jefes, jefe final, grietas, botín y lo
                       que hacen los charcos (ZONES) y los elementos rompibles (PROP_BREAK)
js/attacks.js          perfiles de ataque (técnicas del jugador y de los enemigos: mecánica, niveles y diseño) y
                       ataques con nombre (Rasen Shuriken); sus diseños, en assets/attacks/<id>/
js/save.js             cuentas, colección, misiones, logros y la Tienda (llaves y cajas)
js/ui.js               interfaz (la Tienda: SCREENS.shop)
js/tienda.js           la apertura de una caja (SS.Cajas; hasta el 01-12-2026, js/gacha.js: la animación de invocación)
js/data/shop.js        cajas, llaves y sus probabilidades (SS.BOXES, SS.KEYS, SS.boxOdds, SS.boxRoll)
js/data/pergaminos.js  Pergaminos de Técnicas: pergaminos, compatibles y la Tienda del día (SS.PERGAMINOS, SS.pergHoy)
js/data/desafio.js     Desafío semanal: climas, reglas, premio y el desafío de cada semana (SS.CLIMAS, SS.REGLAS,
                       SS.desafioSemana)
js/data/dificultad.js  dificultades: Normal, Difícil y Pesadilla con sus multiplicadores (SS.DIFICULTADES, SS.difOf)
js/data/maestria.js    Maestría: puntos por partida y recompensas de cada personaje (SS.MAESTRIA, SS.maePts,
                       SS.MAE_TIERS)
js/data/prestigio.js   Prestigio, Voluntad legendaria, el de cada personaje: hasta 50, +0,4 % a sus estadísticas
                       cada uno, sus cuatro misiones y las metas cada 5 (SS.PRESTIGIO, SS.PREST_TRAMOS,
                       SS.PREST_MIS, SS.prestBonus, SS.prestOtro)
js/logotext.js         letra del menú principal al estilo del logo (títulos dibujados en pixel art: SS.LogoText)
js/input.js            controles: teclas de cada acción (cambiables en Ajustes → Controles) y mando (SS.Input)
js/perf.js             contador de FPS y ping de arriba a la derecha (Ajustes → Gráficos: SS.Perf)
js/i18n.js             idiomas: traduce la página y los lienzos con el diccionario del idioma elegido (SS.I18N)
js/i18n/<idioma>.js    diccionarios (en, fr, pt, ja, ko, zh), hechos con tools/i18n-build.js
tools/i18n-extract.js  saca del código los textos en español a tools/i18n-source.json (la lista que se traduce)
tools/i18n-build.js    junta y comprueba tools/i18n/<idioma>*.json y escribe js/i18n/<idioma>.js
dev/i18n-check.js      recorre el juego en un idioma y lista lo que quede en español
dev/world.html         visor genérico de escenarios: abre bosque por defecto (?b=<escenario>&x=0&y=0; con &boxes=1
                       dibuja las cajas de colisión y las casillas de meseta y de charco; con &anim=1, animado;
                       ?b=cielo, el Santuario Celestial: con &boxes=1, en amarillo, por dónde no se anda)
_retirado/             copia de todo lo retirado (no la carga el juego; se puede borrar)
```
