/* Oído — acordes con diagramas. Expone window.OidoChords.
   Convenciones: root 0–11 (C=0); trastes y dedos van de la 6ª a la 1ª cuerda;
   'x' = no se toca, 0 = al aire; barre = {fret, from, to} con números de cuerda (6..1). */
(function () {
  'use strict';

  var OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // E A D G B E
  var EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var MAX_FRET = 12; // la criolla se une al cuerpo en el traste 12

  var QUALITIES = {
    maj:  { suffix: '',     label: 'Mayor', iv: [0, 4, 7],      deg: ['1', '3', '5'],
            text: 'El mayor suena alegre y firme, como llegar a casa. Es la base de casi todas las canciones.',
            why: 'La 3ª mayor (4 trastes arriba de la raíz) es la que lo hace sonar luminoso.' },
    m:    { suffix: 'm',    label: 'Menor', iv: [0, 3, 7],      deg: ['1', '♭3', '5'],
            text: 'El menor suena triste o pensativo, como un día nublado. Va en baladas, tangos y zambas.',
            why: 'La 3ª menor (3 trastes arriba) es la que lo hace triste. Un traste de diferencia cambia el humor.' },
    '7':  { suffix: '7',    label: '7',     iv: [0, 4, 7, 10],  deg: ['1', '3', '5', '♭7'],
            text: 'El 7 suena con tensión, pide resolver. Usalo justo antes de volver al acorde de casa: E7 y después Am. Es la sal del blues y el folclore.',
            why: 'Es un mayor con una ♭7 encima: choca un poco con la 3ª y por eso te empuja al acorde que sigue.' },
    maj7: { suffix: 'maj7', label: 'maj7',  iv: [0, 4, 7, 11],  deg: ['1', '3', '5', '7'],
            text: 'El maj7 suena suave y soñador, como una tarde tranquila. Aparece en bossa nova, jazz y pop relajado.',
            why: 'La 7 está un traste antes de la raíz: ese roce suave le da el color nostálgico.' },
    m7:   { suffix: 'm7',   label: 'm7',    iv: [0, 3, 7, 10],  deg: ['1', '♭3', '5', '♭7'],
            text: 'El m7 es un menor más relajado, menos dramático. Muy usado en funk, soul y bossa.',
            why: 'Es un menor con una ♭7 encima, que le saca peso a la tristeza.' },
    m7b5: { suffix: 'm7b5', label: 'm7♭5',  iv: [0, 3, 6, 10],  deg: ['1', '♭3', '♭5', '♭7'],
            text: 'El m7♭5 (semidisminuido) suena tenso y melancólico. Suele ir antes de un 7 para llegar a un menor: Bm7b5, E7 y Am.',
            why: 'Es un m7 con la 5ª un traste más abajo.' },
    sus2: { suffix: 'sus2', label: 'sus2',  iv: [0, 2, 7],      deg: ['1', '2', '5'],
            text: 'El sus2 suena abierto y liviano, ni alegre ni triste. Sirve para adornar un acorde mayor o menor.',
            why: 'No tiene 3ª: la cambiás por la 2ª, por eso queda flotando.' },
    sus4: { suffix: 'sus4', label: 'sus4',  iv: [0, 5, 7],      deg: ['1', '4', '5'],
            text: 'El sus4 queda en suspenso, como una pregunta sin responder. Suele volver enseguida al mayor: Dsus4 y después D.',
            why: 'No tiene 3ª: la 4ª ocupa su lugar y quiere bajar un traste.' },
    '5':  { suffix: '5',    label: '5',     iv: [0, 7],         deg: ['1', '5'],
            text: 'El 5 o power chord suena fuerte y seco. Es el del rock: sirve igual donde va un mayor o un menor.',
            why: 'Solo tiene raíz y 5ª. Sin 3ª no es alegre ni triste, solo potente.' },
    dim:  { suffix: 'dim',  label: 'dim',   iv: [0, 3, 6],      deg: ['1', '♭3', '♭5'],
            text: 'El dim (disminuido) suena inquieto, como música de suspenso. Se usa de paso entre dos acordes.',
            why: 'Es un menor con la 5ª un traste más abajo: queda apretado e inestable.' },
    aug:  { suffix: 'aug',  label: 'aug',   iv: [0, 4, 8],      deg: ['1', '3', '♯5'],
            text: 'El aug (aumentado) suena raro y misterioso, como que algo está por pasar. Se usa de puente.',
            why: 'Es un mayor con la 5ª un traste más arriba: parece que se estira.' }
  };
  var ORDER = ['maj', 'm', '7', 'maj7', 'm7', 'm7b5', 'sus2', 'sus4', '5', 'dim', 'aug'];

  /* ---------- Digitaciones ---------- */
  // Formas abiertas (y otras sin cejilla completa): [trastes, dedos, cejilla?, 'alt'?]
  // 'alt' = variante que va después de la cejilla principal.
  var OPEN = {
    'C':     [['x32010', 'x32010']],
    'A':     [['x02220', 'x01230']],
    'G':     [['320003', '210003']],
    'E':     [['022100', '023100']],
    'D':     [['xx0232', 'xx0132']],
    'F':     [['xx3211', 'xx3211', [1, 2, 1], 'alt']],
    'Am':    [['x02210', 'x02310']],
    'Em':    [['022000', '023000']],
    'Dm':    [['xx0231', 'xx0231']],

    'C7':    [['x32310', 'x32410']],
    'A7':    [['x02020', 'x02030'], ['x02223', 'x01234', null, 'alt']],
    'G7':    [['320001', '320001']],
    'E7':    [['020100', '020100'], ['022130', '023140', null, 'alt']],
    'D7':    [['xx0212', 'xx0213']],
    'B7':    [['x21202', 'x21304']],

    'Cmaj7': [['x32000', 'x32000']],
    'Amaj7': [['x02120', 'x02130']],
    'Gmaj7': [['320002', '320001']],
    'Emaj7': [['021100', '031200']],
    'Dmaj7': [['xx0222', 'xx0123']],
    'Fmaj7': [['xx3210', 'xx3210']],

    'Am7':   [['x02010', 'x02010']],
    'Em7':   [['020000', '020000'], ['022030', '012030', null, 'alt']],
    'Dm7':   [['xx0211', 'xx0211', [1, 2, 1]]],
    'Bm7':   [['x20202', 'x20304']],

    'Am7b5': [['x0101x', 'x0102x']],
    'Dm7b5': [['xx0111', 'xx0111', [1, 3, 1]]],
    'Em7b5': [['010030', '010030']],

    'Asus2': [['x02200', 'x01200']],
    'Dsus2': [['xx0230', 'xx0130']],
    'Esus2': [['024400', '013400', null, 'alt']],
    'Csus2': [['x30013', 'x30014', null, 'alt']],
    'Fsus2': [['xx3011', 'xx3011', [1, 2, 1], 'alt']],
    'Gsus2': [['300033', '200034']],

    'Asus4': [['x02230', 'x01230']],
    'Dsus4': [['xx0233', 'xx0134']],
    'Esus4': [['022200', '023400']],
    'Csus4': [['x33011', 'x34011', [1, 2, 1]]],
    'Gsus4': [['3x0013', '3x0014']],

    'E5':    [['022xxx', '012xxx']],
    'A5':    [['x022xx', 'x012xx']],
    'D5':    [['xx023x', 'xx013x']],

    'Edim':  [['0120xx', '0120xx']],
    'Adim':  [['x0121x', 'x0132x']],
    'Ddim':  [['xx0131', 'xx0132']],

    'Caug':  [['x32110', 'x43120']],
    'Eaug':  [['032110', '043120']],
    'Aaug':  [['x03221', 'x04231']],
    'Daug':  [['xx0332', 'xx0231']],
    'Gaug':  [['321003', '321004']],
    'Faug':  [['xx3221', 'xx4231']]
  };

  // Formas móviles: trastes relativos a la cejilla. rootStr: cuerda donde está la raíz.
  // barreTo: hasta qué cuerda llega la cejilla (null = sin cejilla).
  function form(name, rootStr, openRoot, rel, fingers, barreTo) {
    return { name: name, rootStr: rootStr, openRoot: openRoot, rel: rel, fingers: fingers, barreTo: barreTo };
  }
  function E(rel, fingers, barreTo) { return form('E', 6, 4, rel, fingers, barreTo); }
  function A(rel, fingers, barreTo) { return form('A', 5, 9, rel, fingers, barreTo); }
  function Dshape(rel, fingers, barreTo) { return form('D', 4, 2, rel, fingers, barreTo); }

  var MOVABLE = {
    maj:  [E('022100', '134211', 1),  A('x02220', 'x12341', 1)],
    m:    [E('022000', '134111', 1),  A('x02210', 'x13421', 1)],
    '7':  [E('020100', '131211', 1),  A('x02020', 'x13141', 1)],
    maj7: [E('021100', '142311', 1),  A('x02120', 'x13241', 1)],
    m7:   [E('020000', '131111', 1),  A('x02010', 'x13121', 1)],
    m7b5: [A('x0101x', 'x1324x', null), Dshape('xx0111', 'xx1234', null)],
    sus2: [A('x02200', 'x13411', 1), Dshape('xx0230', 'xx1341', 1)],
    sus4: [E('022200', '123411', 1),  A('x02230', 'x12341', 1)],
    '5':  [E('022xxx', '134xxx', null), A('x022xx', 'x134xx', null)],
    dim:  [A('x0121x', 'x1243x', null), E('0120xx', '1231xx', 3)],
    aug:  [A('x0322x', 'x1423x', null), Dshape('xx0332', 'xx1342', null)]
  };

  function chars(s) { return s.split('').map(function (c) { return c === 'x' ? 'x' : parseInt(c, 10); }); }
  function fingerChars(s) { return s.split('').map(function (c) { return c === 'x' ? 0 : parseInt(c, 10); }); }

  function baseFretOf(frets) {
    var on = frets.filter(function (f) { return f !== 'x' && f > 0; });
    return Math.max.apply(null, on) <= 4 ? 1 : Math.min.apply(null, on);
  }

  function makeVoicing(frets, fingers, barre, shape) {
    var label;
    if (shape === 'open') {
      label = frets.indexOf(0) >= 0 ? 'Abierta' : (barre ? 'Mini cejilla' : 'Sin cuerdas al aire');
    } else {
      var on = frets.filter(function (f) { return f !== 'x'; });
      var low = Math.min.apply(null, on);
      label = (barre ? 'Cejilla en el traste ' : 'Desde el traste ') + low + ' · forma de ' + shape;
    }
    return { frets: frets, fingers: fingers, barre: barre, baseFret: baseFretOf(frets), shape: shape, label: label };
  }

  function movable(root, f) {
    var fret = ((root - f.openRoot) % 12 + 12) % 12;
    if (fret === 0) return null; // esa posición es la forma abierta, ya cargada a mano
    var frets = chars(f.rel).map(function (r) { return r === 'x' ? 'x' : r + fret; });
    if (frets.some(function (x) { return x !== 'x' && x > MAX_FRET; })) return null;
    var barre = f.barreTo ? { fret: fret, from: f.rootStr, to: f.barreTo } : null;
    var v = makeVoicing(frets, fingerChars(f.fingers), barre, f.name);
    v._fret = fret;
    return v;
  }

  function voicingsFor(root, q) {
    var main = [], alt = [];
    (OPEN[EN[root] + QUALITIES[q].suffix] || []).forEach(function (d) {
      var barre = d[2] ? { fret: d[2][0], from: d[2][1], to: d[2][2] } : null;
      (d[3] === 'alt' ? alt : main).push(makeVoicing(chars(d[0]), fingerChars(d[1]), barre, 'open'));
    });
    var mov = MOVABLE[q].map(function (f) { return movable(root, f); }).filter(Boolean);
    // La más cerca de la cejuela primero; en sus2 manda la forma de A (la más usada).
    if (q !== 'sus2') mov.sort(function (a, b) { return a._fret - b._fret; });
    mov.forEach(function (v) { delete v._fret; });
    var out = main.concat(mov.slice(0, 1), alt, mov.slice(1));
    return out.slice(0, 3);
  }

  var EASY = ['C', 'A', 'G', 'E', 'D', 'Am', 'Em', 'Dm', 'E7', 'A7', 'D7', 'Am7', 'Em7', 'Cmaj7', 'Fmaj7', 'Asus2'];
  var CORE = 8; // los primeros de EASY son "los de siempre"

  function mod12(n) { return ((n % 12) + 12) % 12; }
  function defaultNames(pc) { return EN[mod12(pc)]; }

  function get(root, quality, names) {
    var q = QUALITIES[quality];
    if (!q || typeof root !== 'number' || root % 1 !== 0) return null;
    root = mod12(root);
    names = names || defaultNames;
    return {
      root: root,
      quality: quality,
      name: names(root) + q.suffix,
      notes: q.iv.map(function (i) { return mod12(root + i); }),
      degrees: q.deg.slice(),
      easy: EASY.indexOf(EN[root] + q.suffix) >= 0,
      voicings: voicingsFor(root, quality)
    };
  }

  /* ---------- Parser ---------- */
  var SOLFEGE = [['sol', 7], ['do', 0], ['re', 2], ['mi', 4], ['fa', 5], ['la', 9], ['si', 11]];
  var LETTER = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  var SUFFIX = {
    '': 'maj', 'M': 'maj', 'maj': 'maj', 'mayor': 'maj', 'major': 'maj',
    'm': 'm', 'min': 'm', '-': 'm', 'menor': 'm', 'minor': 'm',
    '7': '7', 'dom7': '7',
    'maj7': 'maj7', 'M7': 'maj7', 'Maj7': 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7',
    'm7': 'm7', 'min7': 'm7', '-7': 'm7', 'menor7': 'm7',
    'm7b5': 'm7b5', 'm7♭5': 'm7b5', 'min7b5': 'm7b5', '-7b5': 'm7b5', 'ø': 'm7b5', 'ø7': 'm7b5',
    'sus2': 'sus2', 'sus4': 'sus4', 'sus': 'sus4',
    '5': '5',
    'dim': 'dim', '°': 'dim', 'º': 'dim',
    'aug': 'aug', '+': 'aug'
  };

  function tail(rest, base) {
    var acc = 0;
    if (/^[#♯]/.test(rest)) { acc = 1; rest = rest.slice(1); }
    else if (/^[b♭]/.test(rest)) { acc = -1; rest = rest.slice(1); }
    if (!Object.prototype.hasOwnProperty.call(SUFFIX, rest)) return null;
    return { root: mod12(base + acc), quality: SUFFIX[rest] };
  }

  function parse(text) {
    var s = String(text == null ? '' : text).replace(/\s+/g, '');
    if (!s) return null;
    var low = s.toLowerCase();
    // Primero Do Re Mi; si lo que sobra no tiene sentido ("Faug"), probamos con letra.
    for (var i = 0; i < SOLFEGE.length; i++) {
      var syl = SOLFEGE[i][0];
      if (low.indexOf(syl) === 0) {
        var r = tail(s.slice(syl.length), SOLFEGE[i][1]);
        if (r) return r;
      }
    }
    var c = low.charAt(0);
    return Object.prototype.hasOwnProperty.call(LETTER, c) ? tail(s.slice(1), LETTER[c]) : null;
  }

  /* ---------- Sonido ---------- */
  function midis(voicing) {
    var out = [];
    voicing.frets.forEach(function (f, i) { if (f !== 'x') out.push(OPEN_MIDI[i] + f); });
    return out;
  }

  /* ---------- Diagrama SVG ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var INK = 'var(--ink, #1b2b48)', PAPER = 'var(--sheet, #fffcf5)', RED = 'var(--accent, var(--red, #c0392b))',
      MUTED = 'var(--ink-2, var(--ink2, #3f5170))';
  var FONT = 'var(--font-ui, sans-serif)';
  var TITLE_FONT = 'var(--font-display, serif)';

  function describe(chord, v, names) {
    var parts = v.frets.map(function (f, i) {
      var s = (6 - i) + 'ª ';
      if (f === 'x') return s + 'no se toca';
      if (f === 0) return s + 'al aire';
      return s + 'traste ' + f + ' dedo ' + v.fingers[i];
    });
    return 'Acorde ' + chord.name + '. ' + (v.barre ? 'Cejilla en el traste ' + v.barre.fret + '. ' : '') + 'Cuerdas: ' + parts.join(', ') + '.';
  }

  function diagram(root, quality, opts) {
    opts = opts || {};
    var names = opts.names || defaultNames;
    var chord = get(root, quality, names);
    if (!chord) return '';
    var v = chord.voicings[opts.voicing || 0] || chord.voicings[0];
    var size = opts.size || 120;

    var X0 = 24, DX = 17, TOP = 39, DY = 22, N = 4;
    var base = v.baseFret;
    var maxF = Math.max.apply(null, v.frets.filter(function (f) { return f !== 'x'; }));
    N = Math.max(N, maxF - base + 1);
    var W = 120, bottom = TOP + N * DY, H = bottom + (opts.showNotes ? 17 : 6);
    function sx(i) { return X0 + i * DX; }                       // i: 0 = 6ª
    function fy(f) { return TOP + (f - base) * DY + DY / 2; }    // centro del traste f

    function text(x, y, str, size_, fill, weight, font, extra) {
      return '<text x="' + x + '" y="' + y + '" text-anchor="middle" style="font-family:' + (font || FONT) +
        ';font-size:' + size_ + 'px;font-weight:' + (weight || 600) + ';fill:' + fill + '"' + (extra || '') + '>' + esc(str) + '</text>';
    }
    function line(x1, y1, x2, y2, w, color) {
      return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="stroke:' + (color || INK) +
        ';stroke-width:' + w + ';stroke-linecap:round"/>';
    }

    var o = '<svg xmlns="http://www.w3.org/2000/svg" class="ox-diagram" viewBox="0 0 ' + W + ' ' + H + '" width="' + size +
      '" height="' + Math.round(size * H / W * 100) / 100 + '" role="img" aria-label="' + esc(describe(chord, v, names)) + '">';
    var mid = X0 + DX * 2.5;
    o += text(mid, 18, chord.name, 18, INK, 700, TITLE_FONT, ' class="ox-name"');

    for (var k = 0; k <= N; k++) o += line(X0, TOP + k * DY, sx(5), TOP + k * DY, 1);
    for (var s = 0; s < 6; s++) o += line(sx(s), TOP, sx(s), bottom, 1 + (5 - s) * 0.14);

    if (base === 1) {
      o += '<rect class="ox-nut" x="' + (X0 - 0.9) + '" y="' + (TOP - 3.5) + '" width="' + (DX * 5 + 1.8) + '" height="4.5" rx="1" style="fill:' + INK + '"/>';
    } else {
      o += text(10, fy(base) + 3.5, base + 'ª', 10.5, INK, 700, FONT, ' class="ox-base"');
    }

    if (v.barre) {
      var a = 6 - v.barre.from, b = 6 - v.barre.to;
      o += '<rect class="ox-barre" x="' + (sx(a) - 7.2) + '" y="' + (fy(v.barre.fret) - 7.2) + '" width="' + (sx(b) - sx(a) + 14.4) +
        '" height="14.4" rx="7.2" style="fill:' + INK + '"/>';
      o += text(sx(a), fy(v.barre.fret) + 3.5, '1', 10, PAPER, 700);
    }

    v.frets.forEach(function (f, i) {
      var x = sx(i), y = TOP - 9.5;
      if (f === 'x') {
        o += line(x - 3.2, y - 3.2, x + 3.2, y + 3.2, 1.6, MUTED) + line(x - 3.2, y + 3.2, x + 3.2, y - 3.2, 1.6, MUTED);
      } else if (f === 0) {
        o += '<circle class="ox-open" cx="' + x + '" cy="' + y + '" r="3.6" style="fill:none;stroke:' +
          (mod12(OPEN_MIDI[i]) === chord.root ? RED : INK) + ';stroke-width:1.5"/>';
      } else {
        var isRoot = mod12(OPEN_MIDI[i] + f) === chord.root;
        var covered = v.barre && f === v.barre.fret && v.fingers[i] === 1 && (6 - i) <= v.barre.from && (6 - i) >= v.barre.to;
        if (covered && isRoot) { // raíz pisada por la cejilla: se marca en rojo sobre la barra
          o += '<circle class="ox-root" cx="' + x + '" cy="' + fy(f) + '" r="6.2" style="fill:' + RED + '"/>';
          if (6 - i === v.barre.from) o += text(x, fy(f) + 3.5, '1', 10, PAPER, 700);
        } else if (!covered) {
          o += '<circle class="ox-dot' + (isRoot ? ' ox-root' : '') + '" cx="' + x + '" cy="' + fy(f) + '" r="7.4" style="fill:' + (isRoot ? RED : INK) + '"/>';
          o += text(x, fy(f) + 3.6, v.fingers[i], 10, PAPER, 700);
        }
      }
    });

    if (opts.showNotes) {
      v.frets.forEach(function (f, i) {
        if (f === 'x') return;
        var pc = mod12(OPEN_MIDI[i] + f);
        var n = names(pc);
        o += text(sx(i), bottom + 12, n, n.length > 3 ? 6.8 : 8, pc === chord.root ? RED : INK, 700, FONT, ' class="ox-note"');
      });
    }
    return o + '</svg>';
  }

  /* ---------- Sección "Acordes" ---------- */
  var FALLBACK_ICONS = {
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    play: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/>'
  };
  var ICON_NAMES = { prev: ['chevron-left', 'chevronLeft', 'prev'], next: ['chevron-right', 'chevronRight', 'next'], play: ['speaker', 'volume', 'sound', 'play'] };

  function icon(key) {
    var lib = typeof window !== 'undefined' && window.OidoIcons;
    if (lib && typeof lib.svg === 'function') {
      var list = ICON_NAMES[key];
      for (var i = 0; i < list.length; i++) {
        if (typeof lib.has === 'function' && !lib.has(list[i])) continue;
        if (lib.names && lib.names.indexOf && lib.names.indexOf(list[i]) < 0) continue;
        var s = lib.svg(list[i]);
        if (s && /<(path|circle|rect|line|poly|use)/.test(s)) return s;
      }
    }
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + FALLBACK_ICONS[key] + '</svg>';
  }

  var mounted = 0;

  function mount(el, opts) {
    opts = opts || {};
    var names = opts.names || defaultNames;
    var play = opts.play || function () {};
    var uid = 'ox' + (++mounted);
    var st = { root: 0, quality: 'maj', voicing: 0, showNotes: false };

    el.innerHTML =
      '<section class="ox" aria-labelledby="' + uid + '-h">' +
        '<h2 class="ox-title" id="' + uid + '-h">Acordes</h2>' +
        '<p class="ox-lead">Tu machete: elegí la nota y el tipo, mirá dónde van los dedos y escuchalo.</p>' +
        '<div class="ox-layout">' +
          '<div class="ox-pick">' +
            '<h3 class="ox-lab" id="' + uid + '-r">Nota</h3>' +
            '<div class="ox-roots" role="group" aria-labelledby="' + uid + '-r"></div>' +
            '<h3 class="ox-lab" id="' + uid + '-q">Tipo</h3>' +
            '<div class="ox-quals" role="group" aria-labelledby="' + uid + '-q"></div>' +
            '<p class="ox-about" aria-live="polite"></p>' +
          '</div>' +
          '<div class="ox-stage">' +
            '<div class="ox-viewer">' +
              '<button type="button" class="ox-arrow ox-prev" aria-label="Forma anterior">' + icon('prev') + '</button>' +
              '<div class="ox-big"></div>' +
              '<button type="button" class="ox-arrow ox-next" aria-label="Forma siguiente">' + icon('next') + '</button>' +
            '</div>' +
            '<p class="ox-pos" aria-live="polite"></p>' +
            '<div class="ox-actions">' +
              '<button type="button" class="ox-play">' + icon('play') + '<span>Escuchar</span></button>' +
              '<button type="button" class="ox-notes" aria-pressed="false">Ver notas</button>' +
            '</div>' +
          '</div>' +
          '<div class="ox-formula">' +
            '<h3 class="ox-lab">De qué está hecho</h3>' +
            '<ol class="ox-degrees"></ol>' +
            '<p class="ox-why"></p>' +
            '<p class="ox-hint">Los números cuentan desde la raíz, la nota que le da el nombre. Como en una escalera: cada traste es un escalón.</p>' +
            '<details class="ox-help"><summary>Cómo leer el diagrama</summary><ul>' +
              '<li>Las líneas verticales son las cuerdas. La de la izquierda es la 6ª, la más gruesa.</li>' +
              '<li>Los números en los círculos son dedos: 1 índice, 2 medio, 3 anular, 4 meñique.</li>' +
              '<li>Arriba: <b>×</b> esa cuerda no se toca, <b>○</b> se toca al aire.</li>' +
              '<li>La barra larga es la cejilla: el índice pisa varias cuerdas a la vez.</li>' +
              '<li>En rojo está la raíz, la nota que le da el nombre al acorde.</li>' +
            '</ul></details>' +
          '</div>' +
        '</div>' +
        '<div class="ox-starter">' +
          '<h3 class="ox-h3">Acordes para empezar</h3>' +
          '<p class="ox-hint">Tocá uno para verlo en grande. Con estos ocho ya podés acompañar un montón de temas.</p>' +
          '<div class="ox-grid ox-grid-core"></div>' +
          '<h4 class="ox-h4">Cuando esos ya te salgan</h4>' +
          '<div class="ox-grid ox-grid-more"></div>' +
        '</div>' +
      '</section>';

    function $(sel) { return el.querySelector(sel); }
    var rootsEl = $('.ox-roots'), qualsEl = $('.ox-quals');

    function button(cls, html, data) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = cls;
      b.innerHTML = html;
      Object.keys(data).forEach(function (k) { b.setAttribute('data-' + k, data[k]); });
      return b;
    }
    for (var r = 0; r < 12; r++) rootsEl.appendChild(button('ox-chip ox-root-btn', '', { root: r }));
    ORDER.forEach(function (q) { qualsEl.appendChild(button('ox-chip ox-qual-btn', esc(QUALITIES[q].label), { quality: q })); });
    EASY.forEach(function (nm, i) {
      var p = parse(nm);
      $(i < CORE ? '.ox-grid-core' : '.ox-grid-more').appendChild(button('ox-card', '', { root: p.root, quality: p.quality }));
    });

    function renderStage() {
      var chord = get(st.root, st.quality, names);
      var n = chord.voicings.length;
      st.voicing = ((st.voicing % n) + n) % n;
      var v = chord.voicings[st.voicing];
      $('.ox-big').innerHTML = diagram(st.root, st.quality, { voicing: st.voicing, size: 220, showNotes: st.showNotes, names: names });
      $('.ox-pos').textContent = (n > 1 ? 'Forma ' + (st.voicing + 1) + ' de ' + n + ' · ' : '') + v.label;
      $('.ox-prev').disabled = $('.ox-next').disabled = n < 2;
      $('.ox-play').setAttribute('aria-label', 'Escuchar ' + chord.name + ' rasgueado');
      $('.ox-notes').setAttribute('aria-pressed', String(st.showNotes));
      $('.ox-notes').textContent = st.showNotes ? 'Ocultar notas' : 'Ver notas';
    }

    function render() {
      var chord = get(st.root, st.quality, names);
      Array.prototype.forEach.call(rootsEl.children, function (b) {
        var i = +b.getAttribute('data-root');
        b.textContent = names(i);
        b.setAttribute('aria-pressed', String(i === st.root));
      });
      Array.prototype.forEach.call(qualsEl.children, function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-quality') === st.quality));
      });
      var q = QUALITIES[st.quality];
      $('.ox-about').textContent = q.text;
      $('.ox-why').textContent = q.why;
      $('.ox-degrees').innerHTML = chord.notes.map(function (pc, i) {
        return '<li' + (i === 0 ? ' class="ox-is-root"' : '') + '><span class="ox-deg">' + q.deg[i] + '</span><span class="ox-pc">' + esc(names(pc)) + '</span></li>';
      }).join('');
      renderStage();
    }

    function renderCards() {
      Array.prototype.forEach.call(el.querySelectorAll('.ox-card'), function (b) {
        var root = +b.getAttribute('data-root'), q = b.getAttribute('data-quality');
        b.innerHTML = diagram(root, q, { size: 120, names: names });
        b.setAttribute('aria-label', 'Ver ' + get(root, q, names).name);
      });
    }

    function select(root, quality, voicing) {
      if (!get(root, quality)) return;
      st.root = mod12(root);
      st.quality = quality;
      st.voicing = voicing || 0;
      render();
    }

    function strum() {
      play(midis(get(st.root, st.quality).voicings[st.voicing]), { strum: true });
    }

    $('.ox').addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.classList.contains('ox-root-btn')) select(+b.getAttribute('data-root'), st.quality);
      else if (b.classList.contains('ox-qual-btn')) select(st.root, b.getAttribute('data-quality'));
      else if (b.classList.contains('ox-prev')) { st.voicing--; renderStage(); }
      else if (b.classList.contains('ox-next')) { st.voicing++; renderStage(); }
      else if (b.classList.contains('ox-notes')) { st.showNotes = !st.showNotes; renderStage(); }
      else if (b.classList.contains('ox-play')) strum();
      else if (b.classList.contains('ox-card')) {
        select(+b.getAttribute('data-root'), b.getAttribute('data-quality'));
        strum();
        var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        $('.ox-stage').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      }
    });

    render();
    renderCards();

    return {
      select: select,
      refresh: function () { render(); renderCards(); } // llamalo si cambia A B C / Do Re Mi
    };
  }

  var api = { get: get, parse: parse, diagram: diagram, midis: midis, mount: mount, qualities: ORDER.slice(), easy: EASY.slice() };
  if (typeof window !== 'undefined') window.OidoChords = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
