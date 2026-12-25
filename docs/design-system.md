# Oído: sistema de diseño "Cuaderno de partitura"

Demo viva: `docs/demo-design.html`. Fuente de verdad: `css/tokens.css` y `js/icons.js`.

## 1. Dirección y por qué
Sigue siendo el cuaderno que eligió Gian: **papel crema, tinta azul y lápiz rojo de corrección**. Lo que cambia es la ejecución, que pasa de "planilla" a **edición impresa**:
- **Tipografía con voz.** Fraunces, una serif blanda con eje óptico, para títulos, acordes y respuestas. Schibsted Grotesk, una grotesca de diario, para toda la UI. DM Mono para tiempos, Hz y etiquetas en versalitas. Es como un cuaderno con títulos a pluma, texto en imprenta y anotaciones a máquina.
- **Lo oculto se ve como lápiz.** La ficha "?" lleva rayado diagonal y borde punteado, como un casillero sin completar. Al destaparla, la respuesta aparece con un barrido de goma de borrar.
- **Íconos propios** dibujados en una grilla de 24 px con trazo 1.75. Reemplazan los emojis, que se ven distintos en cada sistema y suenan a "app de juguete".
- **Sin gradientes de color ni vidrio.** Profundidad de papel: una línea dura abajo más una sombra larga y suave.

Referentes mirados y la conclusión que sacamos de cada uno:
- **Moises** (finalista del Apple Design Award): la onda como protagonista y el reproductor siempre a mano.
- **Chordify**: carril de acordes sincronizado y vista de cuadrícula. El diccionario va separado de la canción.
- **Soundslice**: arrastrar para hacer un loop no se descubre solo, así que hace falta un botón "Repetir" visible con texto. Al elegir un tramo, el resto se atenúa.
- **GuitarTuna y D'Chords**: selectores separados para tónica y tipo, con el diagrama grande. Nunca mostrar un diagrama que no coincide con el nombre.
- **Yousician y Fender Play**: navegación inferior con 4 o 5 destinos y una tarjeta de "lo siguiente".
- **Anki**: primero la pregunta, después la respuesta y al final la autocalificación con 3 botones. Es divulgación progresiva.
- **Awwwards** (categoría tipografía y paletas crema): serifs editoriales grandes con etiquetas mono chicas.

## 2. Tokens (resumen; los valores están en tokens.css)
| Rol | Variable | Uso |
|---|---|---|
| Papel | `--paper` `--sheet` `--sunk` | fondo · tarjetas · carriles e inputs hundidos |
| Líneas | `--rule` `--line` `--line-strong` | renglón · borde suave · borde de control (3:1) |
| Tinta | `--ink` `--ink-2` `--muted` | texto 12:1 · secundario 7:1 · ayuda 5.4:1 |
| Acento | `--accent` `--accent-ink` `--accent-soft` | botón principal, cursor y selección · acento como texto · fondo seleccionado |
| Calificación | `--ok` `--almost` `--no` (+ `-soft`) | ✓ ≈ ✗ siempre con ícono además del color |
| Ahora | `--marker` | resaltador amarillo: la nota que suena |
| Oculto | `--hid-bg` `--hid-hatch` `--hid-border` `--hid-ink` | ficha "?" |
| Foco | `--focus` | anillo azul de 2.5 px con separación de 2 px |
| Diapasón | `--wood` `--fret` `--nut` `--string` `--string-wound` `--dot-root` `--dot-tone` | |

Escalas: `--fs-2xs…--fs-4xl` (base 16, nunca menos de 16 en inputs del iPhone), espaciado `--s-1…--s-8` (base 4), radios `--r-xs…--r-pill`, sombras `--sh-1` `--sh-2` `--sh-dock`, movimiento `--dur-1/2/3` y `--ease-out`. Con `prefers-reduced-motion` todo pasa a ser instantáneo.
**Alias heredados** (para guide.css, chords.css y el index viejo): `--tint`→`--sunk`, `--ink2`→`--ink-2`, `--red`→`--accent`, `--redbg`→`--accent-soft`, `--meh`→`--almost`, `--blue2`→`--ink-2`, `--font-body`→`--font-ui`. En código nuevo usá los nombres semánticos.

Clases base: `.btn` + `--primary | --secondary | --ink | --ghost | --icon | --play | --sm | --block` (toggle con `aria-pressed="true"`), `.grade--ok/almost/no`, `.btn-row`, `.seg`, `.chip` (+ `--sunk | --accent | aria-pressed`), `.field`, `.input`, `.select`, `.card` (+ `--flat | --sunk | --focus`), `.card__head`, `.appnav`, `.tabs/.tab`, `.dock`, `.hid` / `.hid.shown`, `.hid--lg`, `.empty`, `.staff`, `.t-display | t-h2 | t-h3 | t-label | t-mono | t-time | t-hint | t-italic`, `.sr-only`.

## 3. Arquitectura de información
Cuatro secciones, siempre a un toque:

| Sección | Qué tiene | Ícono |
|---|---|---|
| **Oído** (inicio) | fuente de audio, biblioteca, línea de tiempo, panel del paso, tonalidad, diapasón | `ear` |
| **Acordes** | diccionario con pestañas Mayores · Menores · Séptima (y más), elegir tónica + tipo, diagrama + escuchar | `chord` |
| **Guía** | referencia abierta: nombres de notas, intervalos, cómo sacar un bajo, glosario | `book` |
| **Afinador** | afinador a pantalla completa con aguja grande | `tuner` |

- **Celular (<768 px):** `.appnav` fija abajo, con 4 destinos de ícono y texto, y una cinta roja sobre la sección activa. En Oído, con un audio cargado, aparece el **`.dock`** (play, tiempo, paso anterior y siguiente, repetir) sobre la barra. Así los controles quedan en la zona del pulgar y la onda deja de quedar atrapada en un panel que se pierde al bajar. El cuerpo usa `.has-appnav.has-dock` para reservar ese espacio.
- **Compu (≥768 px):** el mismo `<nav class="appnav">` se vuelve una fila de pestañas en el encabezado, con subrayado rojo. El dock queda abajo a todo el ancho. En Oído conviene un layout de 2 columnas: línea de tiempo y paso a la izquierda (2/3), y tonalidad y diapasón a la derecha (1/3).
- Navegación por hash (`#oido`, `#acordes`, `#guia`, `#afinador`) con `aria-current="page"` en el destino activo. Las preferencias (A B C o Do Re Mi, octava) van a un panel de ajustes (`settings`) y salen del header.

## 4. Componentes clave
**Línea de tiempo (onda / acordes / bajo).** Carriles de 96, 56 y 56 px en la compu y de 84, 56 y 52 px en el celular. Las etiquetas son íconos (`waveform`, `chord`, `bass`) en una columna de 56 px con `aria-label`. La onda va en `--ink-2` al 55 %; la parte ya reproducida, en `--ink`. El cursor de reproducción es una línea de 2 px en `--accent` con un triángulo arriba. Cada ficha de acorde es una `.hid` con el número de paso en mono arriba a la izquierda, y la calificación se marca con una franja de 4 px abajo (`--ok/--almost/--no`). Al elegir una ficha recibe un contorno de 2 px en `--accent`, y los otros pasos bajan al 55 % de opacidad, como el foco de Soundslice. La nota del bajo que suena se pinta con `--marker`. Para recorrer: deslizar de costado y, en el celular, ajustar automáticamente al paso con scroll-snap.

**Panel del paso.** Es un `.card--focus` con etiqueta `PASO 03 · 0:42–0:46`, título en Fraunces y, a la derecha, el botón ghost "Destapar paso" con el ícono `reveal`. Lleva fichas del bajo en fila, Acorde y Grado como `.hid--lg`, el campo de respuesta `.input--mono` y, en orden, Comprobar (primario), Repetir y Bajo en guitarra. La calificación aparece **solo después** de comprobar o destapar, como en Anki, en un `.btn-row` de 3 botones `.grade`.

**Ficha oculta.** `<button class="hid" aria-label="Destapar nota 2 del bajo">?</button>`. Al destaparla se agrega `.shown`, se pone el contenido y el `aria-label` pasa a decir el valor. Tiene 44×44 como mínimo. En hover (solo con mouse) se inclina 1.5°; al tocarla se achica a 0.96.

**Reproductor (`.dock`).** Botón `.btn--play` de 56 px, título con elipsis, `.t-time` (mono tabular), anterior y siguiente como íconos ghost y repetir como toggle. En la compu se suman velocidad (`.seg` ×0.5 ×0.75 ×1), Escuchar (`.seg` con Todo, Graves y Sin graves, ícono `bass`) y zoom. En el celular esos tres van en una hoja que se abre con `settings`.

**Biblioteca.** Lista de `.card--flat` con el nombre en negrita, la fecha y la duración en mono, y un indicador de progreso (pasos ✓ sobre el total) con barra fina `--ok`. Las acciones son `btn--icon` (`trash` con confirmación). Si está vacía, `.empty` con el ícono `library` y el botón "Abrir un audio".

**Diagrama de acorde (SVG).** Vertical, con 6 cuerdas (las graves en 1.75 px y las agudas en 1.1), 4 trastes en `--line-strong` y cejuela de 4 px en `--ink`; si empieza más arriba, se anota el número de traste en mono a la izquierda. Los dedos son círculos de radio 7 en `--ink` con el número en mono blanco; la **fundamental va en `--accent`**. Las cuerdas al aire llevan ○ arriba (rojo si son la fundamental) y las que no se tocan, × en `--muted`. Debajo van los números de cuerda 6→1 en mono. Arriba, el nombre en Fraunces 2xl y el tipo en mono chico. Tiene `role="img"` y un `aria-label` del estilo "La menor: x 0 2 2 1 0".

## 5. Mejoras de UX para la pantalla Oído actual (prioridad)
1. **Emojis como íconos** (🎧 ✂ 📚 💾 ▶ ⏮ 🔁 👂 🎸 🎤): reemplazarlos por `OidoIcons.svg()`. Los botones que son solo ícono (⏮ ⏭) hoy no tienen `aria-label`, solo `title`.
2. **El header carga ajustes** (Nombres, Octava, Destapar todo, Tapar todo): pasar las preferencias a `settings` y llevar Destapar o Tapar todo al menú del paso o de la línea de tiempo. El header queda con la marca y la `.appnav`.
3. **El transporte tiene 9 controles en una fila** que se desordenan al envolver en 375 px. Además, `#transport` deja de estar fijo con `max-height:950px`, así que en la notebook el play se pierde al bajar. Solución: `.dock` fijo más hoja de opciones.
4. **Los `<select>` de velocidad, filtro y zoom** necesitan dos toques y esconden las opciones: usar `.seg` (se ven y se cambian con un toque).
5. **La calificación ✓≈✗ aparece suelta** y el panel tiene 5 botones del mismo peso. Jerarquía: un solo primario (Comprobar); Repetir y Bajo en guitarra como secundarios; Diapasón como ghost.
6. **El fondo rayado cada 34 px** compite con la onda y los carriles: cambiarlo por papel con grano y `.staff` solo como adorno.
7. **La fuente de audio y la biblioteca** ocupan la cabecera aun con un tema cargado. Plegarlas en una tarjeta compacta, "Tema: nombre · Cambiar", cuando hay audio.
8. **Ayuda en un `<dialog>` larguísimo**: moverla a la sección **Guía** y dejar ayudas contextuales cortas (ícono `help` junto a cada título).
9. **Tamaños táctiles**: `.bn button`, `.tile .n` y `#lib li` miden menos de 44 px. `button.help` mide 38 px.
10. **Colores sueltos sin token** (`#fff1bd`, `#eef3fa`, `#b9c3d3`, `#f0c04a`): mapearlos a `--marker`, `--sunk` y `--line-strong`.
11. **Estados vacíos y de carga mudos** ("Todavía no guardaste nada"): usar `.empty`, que enseña el siguiente paso con un botón.

## 6. Instrucciones para el integrador
En `<head>`, en este orden, antes de cualquier otro CSS:
```html
<meta name="theme-color" content="#f5efe2">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,400..700,0..100,0..1;1,9..144,400..700,0..100,0..1&family=Schibsted+Grotesk:wght@400..700&display=swap">
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/guide.css">   <!-- y demás módulos: chords.css, etc. -->
```
Scripts: `js/icons.js` **primero** (los demás módulos lo usan), después los módulos (`chords.js`, `guide.js`…) y al final el script principal de index.html.
- Borrar el `:root` viejo del index, o dejar solo lo que no esté en tokens. Los alias heredados cubren `--tint`, `--ink2`, `--red`, `--redbg`, `--meh` y `--blue2`.
- Quitar `font-family: Georgia` y `system-ui` del CSS del index: los tokens ya fijan `body` y `h1–h3`.
- En `body`, agregar `class="has-appnav"`, y `has-dock` cuando haya audio cargado.
- **sw.js:** agregar `css/tokens.css` y `js/icons.js` al precache. Las fuentes de Google se cachean en tiempo de ejecución, o se acepta el respaldo del sistema cuando no hay conexión.
- `manifest.webmanifest`: `background_color` y `theme_color` en `#f5efe2`.
