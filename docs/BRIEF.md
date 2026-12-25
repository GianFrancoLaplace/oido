# Oído — brief compartido para los agentes

## Qué es
App web para **sacar temas de oído**, publicada en https://gianfrancolaplace.github.io/oido/ (repo git en esta carpeta, rama main). Es un solo `index.html` (~1350 líneas) en HTML/CSS/JS sin framework y sin paso de build. Usa Web Audio y además es una PWA (`manifest.webmanifest`, `sw.js`).

Analiza un audio (archivo, audio de la compu o micrófono en el celular) y detecta tonalidad, acordes y notas del bajo. Las respuestas quedan **ocultas con "?" hasta que el usuario las destapa**, como tarjetas de Anki.

Hoy tiene:
- **Línea de tiempo unificada**: onda arriba, después carril de acordes, después carril de bajo. Cada ficha del bajo queda bajo su golpe en la onda.
- **Panel del paso elegido**: respuesta, comprobar, calificar ✓≈✗, escuchar el bajo en guitarra.
- **Tonalidad**.
- **Diapasón de guitarra criolla**: toca sonidos reales, que son samples en `samples/<inst>/<Nota>.mp3`.
- **Afinador**.
- **Biblioteca "Mis temas guardados"** en IndexedDB.

## El usuario
- Gian, guitarrista **principiante**, toca una **criolla (nylon) modelo M2**. Su práctica principal es sacar **el bajo** de canciones de oído.
- Escribe en español rioplatense: todos los textos de la UI van **en voseo** ("tocá", "elegí"), cortos y con analogías simples.
- **No quiere que le digan las notas o acordes de sus temas**: todo lo detectado se oculta hasta que lo pide. El material de referencia general (diagramas de acordes, guías) sí puede mostrarse abierto.
- Nombres de notas: por defecto **A B C…**, con opción **Do Re Mi**. Sin número de octava salvo que lo pida.
- Usa la compu (Linux, Chrome) y un **iPhone**. El celular debe funcionar de primera: táctil, 375 px de ancho, sin hover, botones de 44 px como mínimo.
- Eligió un estilo **claro, cálido, tipo cuaderno** (papel crema, tinta azul, acento rojo). Ahora pide subirlo de nivel. Lo que no le gusta: los patrones de diseño, los **emojis usados como íconos** y las **tipografías genéricas** (system-ui, Georgia).

## Reglas técnicas para todos
- JS vanilla, sin build, sin npm y sin frameworks. Cada módulo nuevo es un archivo `js/<nombre>.js` que se carga con `<script src>` clásico y expone **un solo global** (`window.OidoX`). Su CSS va en `css/<nombre>.css` y usa solo las variables de `css/tokens.css` (las define el agente de diseño). Si todavía no existen, usá nombres de variables razonables y documentalos.
- **No edites `index.html`, `sw.js` ni archivos de otro agente.** La integración la hace otra etapa.
- **No descargues archivos ni paquetes** (ni curl, ni npm, ni pip). Lo que haga falta se escribe a mano: SVG inline, datos en JS. Única excepción: fuentes de Google Fonts referenciadas por `<link>` y documentadas para el integrador.
- No leer `.env*` ni `last_code.txt`. No hacer commits ni push.
- Accesibilidad: contraste AA, foco visible, `aria-label` en botones que son solo ícono.
- Probalo con un HTML de prueba propio en `docs/demo-<nombre>.html`. Para verlo, el servidor local ya corre en http://localhost:8767/ y sirve esta carpeta.
- Cuando termines, informá **en menos de 25 líneas**: archivos creados, API pública (funciones y parámetros), qué probaste y qué quedó dudoso.
