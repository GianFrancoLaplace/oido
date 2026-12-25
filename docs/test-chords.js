/* Verifica cada digitación de js/chords.js. Correr: node docs/test-chords.js
   Las fórmulas y la afinación se repiten acá a propósito, para no validar el código con sus propios datos. */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'chords.js'));

const OPEN = [40, 45, 50, 55, 59, 64];
const EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FORMULA = {
  maj: [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m7b5: [0, 3, 6, 10],
  sus2: [0, 2, 7], sus4: [0, 5, 7], '5': [0, 7], dim: [0, 3, 6], aug: [0, 4, 8]
};
const SEVENTHS = ['7', 'maj7', 'm7'];

let checks = 0;
const fails = [];
function ok(cond, msg) { checks++; if (!cond) fails.push(msg); }
const code = v => v.frets.join('');
let total = 0;

for (let root = 0; root < 12; root++) {
  for (const q of Object.keys(FORMULA)) {
    const chord = C.get(root, q);
    const id = EN[root] + (q === 'maj' ? '' : q);
    const want = FORMULA[q].map(i => (root + i) % 12);
    ok(chord && chord.name === id, `${id}: nombre incorrecto ${chord && chord.name}`);
    ok(chord.notes.join() === want.join(), `${id}: notas ${chord.notes}`);
    ok(chord.voicings.length >= 1 && chord.voicings.length <= 3, `${id}: ${chord.voicings.length} digitaciones`);
    ok(new Set(chord.voicings.map(code)).size === chord.voicings.length, `${id}: digitaciones repetidas`);

    chord.voicings.forEach((v, n) => {
      total++;
      const tag = `${id} #${n + 1} [${v.frets.join(' ')}]`;
      ok(v.frets.length === 6 && v.fingers.length === 6, `${tag}: faltan cuerdas`);
      ok(v.frets.every(f => f === 'x' || (Number.isInteger(f) && f >= 0 && f <= 12)), `${tag}: trastes raros`);

      // Notas
      const midis = v.frets.map((f, i) => f === 'x' ? null : OPEN[i] + f).filter(m => m !== null);
      ok(C.midis(v).join() === midis.join(), `${tag}: midis() no coincide`);
      const pcs = midis.map(m => m % 12);
      ok(pcs.every(p => want.includes(p)), `${tag}: suena una nota ajena (${pcs.map(p => EN[p])})`);
      const essential = SEVENTHS.includes(q) ? want.filter((_, i) => i !== 2) : want;
      ok(essential.every(p => pcs.includes(p)), `${tag}: falta una nota (${pcs.map(p => EN[p])})`);
      ok(Math.min(...midis) % 12 === root, `${tag}: el bajo no es la raíz`);

      // Dedos
      const used = {};
      v.frets.forEach((f, i) => {
        const d = v.fingers[i], str = 6 - i;
        if (f === 'x' || f === 0) return ok(d === 0, `${tag}: dedo en cuerda ${str} que no se pisa`);
        ok(d >= 1 && d <= 4, `${tag}: cuerda ${str} pisada sin dedo válido`);
        (used[d] = used[d] || []).push({ str, f });
      });
      Object.entries(used).forEach(([d, list]) => {
        if (list.length < 2) return;
        ok(list.every(p => p.f === list[0].f), `${tag}: dedo ${d} en trastes distintos`);
        ok(v.barre && +d === 1 && list[0].f === v.barre.fret, `${tag}: dedo ${d} repetido sin cejilla`);
      });
      const pressed = Object.entries(used).flatMap(([d, l]) => l.map(p => ({ d: +d, f: p.f })));
      ok(pressed.every(a => pressed.every(b => !(a.d < b.d && a.f > b.f))), `${tag}: dedos cruzados`);
      const frs = pressed.map(p => p.f);
      ok(Math.max(...frs) - Math.min(...frs) <= 3, `${tag}: estiramiento de más de 4 trastes`);

      // Cejilla
      if (v.barre) {
        const { fret, from, to } = v.barre;
        ok(from > to && from <= 6 && to >= 1, `${tag}: rango de cejilla`);
        for (let str = from; str >= to; str--) {
          const f = v.frets[6 - str], d = v.fingers[6 - str];
          ok(f !== 'x' && f >= fret, `${tag}: cuerda ${str} al aire o muda bajo la cejilla`);
          ok((f === fret) === (d === 1), `${tag}: cuerda ${str} no coincide con el índice`);
        }
        ok(v.frets[6 - from] === fret && v.frets[6 - to] === fret, `${tag}: extremos de cejilla sin apoyar`);
      }
      ok((used[1] || []).every(p => !v.barre || p.f === v.barre.fret), `${tag}: índice fuera de la cejilla`);

      // Traste inicial y diagrama
      const top = Math.max(...frs);
      ok(v.baseFret === (top <= 4 ? 1 : Math.min(...frs)), `${tag}: traste inicial ${v.baseFret}`);
      const svg = C.diagram(root, q, { voicing: n, size: 120, showNotes: true });
      ok(svg.startsWith('<svg') && svg.endsWith('</svg>') && !/NaN|undefined/.test(svg), `${tag}: SVG roto`);
      ok(svg.includes('ox-nut') === (v.baseFret === 1), `${tag}: cejuela`);
      ok(svg.includes('ox-base') === (v.baseFret > 1), `${tag}: número de traste`);
    });
  }
}

// Digitaciones de manual: la primera tiene que ser exactamente esta.
const GOLD = {
  C: 'x32010', A: 'x02220', G: '320003', E: '022100', D: 'xx0232', Am: 'x02210', Em: '022000', Dm: 'xx0231',
  F: '133211', Bm: 'x24432', B: 'x24442', 'F#m': '244222', Cm: 'x35543', Gm: '355333', 'A#': 'x13331',
  C7: 'x32310', A7: 'x02020', G7: '320001', E7: '020100', D7: 'xx0212', B7: 'x21202', F7: '131211',
  Am7: 'x02010', Em7: '020000', Dm7: 'xx0211', Cmaj7: 'x32000', Fmaj7: 'xx3210', Asus4: 'x02230',
  Dsus2: 'xx0230', Bm7b5: 'x2323x', F5: '133xxx', Caug: 'x32110', Ddim: 'xx0131'
};
for (const [nm, frets] of Object.entries(GOLD)) {
  const p = C.parse(nm);
  const got = code(C.get(p.root, p.quality).voicings[0]);
  ok(got === frets, `${nm}: se esperaba ${frets} y salió ${got}`);
}
for (const nm of ['C', 'A', 'G', 'E', 'D', 'Am', 'Em', 'Dm']) {
  const p = C.parse(nm);
  ok(C.get(p.root, p.quality).easy, `${nm}: debería ser fácil`);
}
ok(!C.get(6, 'maj').easy, 'F#: no es fácil');

// Parser
const P = [
  ['F#m7', 6, 'm7'], ['Fa#m7', 6, 'm7'], ['Solm', 7, 'm'], ['Do', 0, 'maj'], ['Dom7', 0, 'm7'], ['Domaj7', 0, 'maj7'],
  ['Dm', 2, 'm'], ['Ddim', 2, 'dim'], ['Re7', 2, '7'], ['Mim', 4, 'm'], ['Faug', 5, 'aug'], ['Fa', 5, 'maj'],
  ['Sib', 10, 'maj'], ['Bb', 10, 'maj'], ['Bbm', 10, 'm'], ['Lab', 8, 'maj'], ['La menor', 9, 'm'], ['Si7', 11, '7'],
  ['Csus4', 0, 'sus4'], ['G5', 7, '5'], ['A+', 9, 'aug'], ['am', 9, 'm'], ['CM7', 0, 'maj7'], ['Bm7b5', 11, 'm7b5'], ['Sim7b5', 11, 'm7b5'], ['Bø', 11, 'm7b5'], ['Cb', 11, 'maj'], ['E♭', 3, 'maj']
];
for (const [s, root, q] of P) {
  const r = C.parse(s);
  ok(r && r.root === root && r.quality === q, `parse(${s}) → ${JSON.stringify(r)}`);
}
for (const s of ['', 'H', 'Cxyz', 'constructor', null]) ok(C.parse(s) === null, `parse(${s}) debería ser null`);
for (let root = 0; root < 12; root++) for (const q of Object.keys(FORMULA)) {
  const r = C.parse(C.get(root, q).name);
  ok(r && r.root === root && r.quality === q, `parse ida y vuelta: ${C.get(root, q).name}`);
}
ok(C.get(0, 'xx') === null && C.diagram(0, 'xx') === '', 'tipo inválido');
ok(C.get(9, 'm', pc => 'La Sib Si Do Do# Re Mib Mi Fa Fa# Sol Sol#'.split(' ')[(pc + 3) % 12]).name.length > 0, 'names');

if (process.argv.includes('--list')) {
  for (let root = 0; root < 12; root++) console.log(Object.keys(FORMULA).map(q => {
    const c = C.get(root, q);
    return c.name + ':' + c.voicings.map(code).join('/');
  }).join('  '));
}
if (fails.length) {
  console.error(fails.join('\n'));
  console.error(`\nFALLÓ: ${fails.length} de ${checks} comprobaciones`);
  process.exit(1);
}
console.log(`OK: ${12 * Object.keys(FORMULA).length} acordes, ${total} digitaciones, ${checks} comprobaciones`);
