/* Oído — sección "Guía". Global único: window.OidoGuide
   OidoGuide.mount(el, {names:(pc)=>string, play:(midis,{strum,dur})=>void})
   -> {show(id), refresh(), stop(), destroy()} */
(function(){
'use strict';

const OPEN=[40,45,50,55,59,64];               // 6ª..1ª
const STR=['6ª','5ª','4ª','3ª','2ª','1ª'];
const mod=n=>((n%12)+12)%12;
const SUF={maj:'',m:'m','7':'7',m7:'m7',maj7:'maj7',m7b5:'m7b5'};
const IV={maj:[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],m7b5:[0,3,6,10]};

const ICON={
  play:'<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>',
  stop:'<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="1.5" fill="currentColor"/></svg>',
  down:'<svg viewBox="0 0 16 24" width="16" height="24" aria-hidden="true"><path d="M8 2v19M2.5 15.5 8 21.5l5.5-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  up:'<svg viewBox="0 0 16 24" width="16" height="24" aria-hidden="true"><path d="M8 22V3M2.5 8.5 8 2.5l5.5 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

const TOPICS=[
  ['leer','Leer diagramas'],['bajo','Notas del bajo'],['intervalos','Distancias de oído'],['capo','Capo'],
  ['progresiones','Progresiones'],['escalas','Escalas'],['ritmo','Ritmo'],['cuidado','Cuidado']
];

function mount(el,opts){
  const names=opts.names, play=opts.play||function(){};
  const n=pc=>names(mod(pc));
  const chordName=(root,q)=>n(root)+SUF[q];
  const state={
    topic:'leer',
    bajo:{all:false,sel:null},
    iv:{base:45,dir:1,quiz:null,msg:''},
    capo:{shapes:['7:maj','0:maj','2:maj'],fret:2,key:'9:maj'},
    prog:{key:'0:maj',open:0},
    sc:{root:9,type:'pm',box:1},
    met:{bpm:80,pattern:1}
  };
  let timers=[], met=null, ctx=null, taps=[];

  /* ---------- utilidades ---------- */
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const chip=(act,val,label,on,aria)=>`<button type="button" class="og-chip" data-act="${act}" data-v="${val}" aria-pressed="${!!on}"${aria?` aria-label="${esc(aria)}"`:''}>${label}</button>`;
  const card=(title,body,open)=>`<details class="og-card"${open?' open':''}><summary>${title}</summary><div class="og-body">${body}</div></details>`;
  const later=(ms,fn)=>timers.push(setTimeout(fn,ms));
  function clearTimers(){timers.forEach(clearTimeout);timers=[];el.querySelectorAll('.og-now').forEach(x=>x.classList.remove('og-now'));}

  /* ---------- acordes ---------- */
  function voicing(root,q){               // bajo entre E2 y D#3 + notas del acorde hacia arriba
    const low=40+mod(root-4), tones=IV[q].map(i=>mod(root+i)), out=[low];
    let m=low+(mod(root+7-low)===7?7:4);
    for(;out.length<5;m++) if(tones.includes(mod(m))&&m>out[out.length-1]) out.push(m);
    return out;
  }
  function chordMidis(root,q){
    const C=window.OidoChords;
    try{
      const c=C&&C.get&&C.get(mod(root),q);
      if(c&&c.voicings.length)return C.midis(c.voicings[0]);
    }catch(e){}
    return voicing(root,q);
  }
  const strum=(root,q,dur)=>play(chordMidis(root,q),{strum:true,dur:dur||1.6});
  function diagram(root,q){
    try{const C=window.OidoChords;if(C&&C.diagram){const s=C.diagram(mod(root),q,{names:n});if(s&&String(s).indexOf('<svg')>=0)return s;}}catch(e){}
    return '';
  }
  function chordTile(root,q,extra){
    return `<button type="button" class="og-chord" data-act="chord" data-v="${mod(root)}:${q}" aria-label="Escuchar ${esc(chordName(root,q))}">
      ${extra?`<span class="og-degree">${extra}</span>`:''}${diagram(root,q)||`<b>${chordName(root,q)}</b>`}</button>`;
  }

  /* ---------- diapasón SVG (1ª arriba, como en la tablatura) ---------- */
  function neck(dots,lo,hi,label){
    const W=46,H=30,L=34,cols=hi-lo+1,width=L+cols*W+8,height=H*6+26;
    const x=f=>L+(f-lo)*W+W/2, y=s=>14+(5-s)*H;
    let g='';
    for(let s=0;s<6;s++)g+=`<line class="og-string" x1="${L}" x2="${width-8}" y1="${y(s)}" y2="${y(s)}" stroke-width="${1+(5-s)*0.35}"/><text class="og-lbl" x="4" y="${y(s)+4}">${STR[s]}</text>`;
    for(let f=lo;f<=hi+1;f++){const px=L+(f-lo)*W;g+=`<line class="${f===1?'og-nut':'og-fret'}" x1="${px}" x2="${px}" y1="${y(5)}" y2="${y(0)}"/>`;}
    for(let f=lo;f<=hi;f++)g+=`<text class="og-lbl" text-anchor="middle" x="${x(f)}" y="${height-4}">${f}</text>`;
    for(const d of dots){
      const m=OPEN[d.s]+d.f, t=n(m);
      g+=`<g class="og-dot${d.root?' og-root':''}" data-act="note" data-v="${m}" role="button" tabindex="0" aria-label="${esc(t)}, cuerda ${STR[d.s]}, traste ${d.f}"><rect x="${x(d.f)-W/2}" y="${y(d.s)-H/2}" width="${W}" height="${H}" fill="transparent"/><${d.root?`rect x="${x(d.f)-13}" y="${y(d.s)-13}" width="26" height="26" rx="5"`:`circle cx="${x(d.f)}" cy="${y(d.s)}" r="13"`} class="og-mark"/><text text-anchor="middle" x="${x(d.f)}" y="${y(d.s)+4}">${t}</text></g>`;
    }
    return `<div class="og-scroll"><svg class="og-neck" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="group" aria-label="${esc(label)}">${g}</svg></div>`;
  }

  /* ================= 1. Leer ================= */
  function leer(){
    const X=s=>60+s*32, Y=f=>52+f*38;            // Am = x02210
    let g='';
    for(let s=0;s<6;s++)g+=`<line class="og-string" x1="${X(s)}" x2="${X(s)}" y1="${Y(0)}" y2="${Y(4)}"/><text class="og-lbl" text-anchor="middle" x="${X(s)}" y="${Y(4)+18}">${6-s}ª</text>`;
    for(let f=0;f<=4;f++)g+=`<line class="${f?'og-fret':'og-nut'}" x1="${X(0)}" x2="${X(5)}" y1="${Y(f)}" y2="${Y(f)}"/>`;
    for(let f=1;f<=4;f++)g+=`<text class="og-lbl" x="24" y="${Y(f)-15}">${f}</text>`;
    g+=`<text class="og-x" text-anchor="middle" x="${X(0)}" y="40">×</text>`;
    g+=`<circle class="og-openmark" cx="${X(1)}" cy="34" r="6"/><circle class="og-openmark" cx="${X(5)}" cy="34" r="6"/>`;
    [[2,2,2],[3,2,3],[4,1,1]].forEach(([s,f,d])=>g+=`<g class="og-finger"><circle cx="${X(s)}" cy="${Y(f)-19}" r="12"/><text text-anchor="middle" x="${X(s)}" y="${Y(f)-14}">${d}</text></g>`);
    const am=`<svg class="og-fig" viewBox="0 0 250 224" width="250" height="224" role="img" aria-label="Diagrama de La menor">${g}</svg>`;
    const tab=['e|---------------------|','B|---------------------|','G|---------------------|','D|---------------------|','A|--0-----0-----2--3---|','E|-----0-----3---------|'].join('\n');
    return card('El diagrama de acorde',`
      <p>Es una <b>foto de la guitarra parada</b>, mirándola de frente: la 6ª (la gorda) queda a la izquierda.</p>
      <div class="og-split">${am}<ul>
        <li>Rayas verticales: cuerdas. Horizontales: trastes.</li>
        <li>La raya gruesa de arriba es la cejuela.</li>
        <li><b>×</b>: esa cuerda no se toca.</li>
        <li><b>○</b>: se toca al aire.</li>
        <li>Puntos: dónde apretar. El número es el dedo (1 índice, 2 mayor, 3 anular, 4 meñique).</li>
      </ul></div>
      <button type="button" class="og-btn" data-act="chord" data-v="9:m">${ICON.play} Escuchar ${chordName(9,'m')}</button>`,true)
    +card('La tablatura',`
      <p>Son las 6 cuerdas <b>acostadas</b>, como un renglón de cuaderno. Ojo que está “al revés”: la línea de abajo es la 6ª.</p>
      <pre class="og-tab" aria-label="Ejemplo de tablatura de bajo">${tab}</pre>
      <p>El número es el <b>traste</b> (0 = al aire). Se lee de izquierda a derecha. Números uno encima del otro suenan juntos.</p>
      <button type="button" class="og-btn" data-act="tab">${ICON.play} Escuchar este bajo</button>`,true);
  }

  /* ================= 2. Bajo ================= */
  function bajo(){
    const s=state.bajo;
    let rows='';
    for(let f=0;f<=12;f++){
      rows+=`<div class="og-fretn">${f===0?'aire':f}</div>`;
      for(const c of [0,1]){
        const m=OPEN[c]+f, on=s.sel&&s.sel[0]===c&&s.sel[1]===f, show=s.all||on;
        rows+=`<button type="button" class="og-cell${on?' og-sel':''}${show?'':' og-hid'}" data-act="cell" data-v="${c}:${f}" aria-label="Cuerda ${STR[c]}, traste ${f}${show?', '+esc(n(m)):''}">${show?n(m):'?'}</button>`;
      }
    }
    let info='Tocá un casillero. Antes de mirar, probá adivinar la nota.';
    if(s.sel){const [c,f]=s.sel;info=`<b>${n(OPEN[c]+f)}</b> en la ${STR[c]}, traste ${f}. Su octava (más aguda) está en la <b>${STR[c+2]}, traste ${f+2}</b>.`;}
    return card('Mapa de las cuerdas graves',`
      <p>El bajo de casi cualquier tema se puede buscar en estas dos cuerdas. Son tus <b>dos calles principales</b>.</p>
      <div class="og-row">${chip('allnotes','1',s.all?'Ocultar notas':'Mostrar todas',s.all)}</div>
      <p class="og-info" aria-live="polite">${info}</p>
      ${s.sel?`<button type="button" class="og-btn" data-act="octave">${ICON.play} Escuchar nota y octava</button>`:''}
      <div class="og-map"><div></div><div class="og-h">6ª (${n(4)})</div><div class="og-h">5ª (${n(9)})</div>${rows}</div>`,true)
    +card('Truco de las octavas',`
      <p>La misma nota, más aguda: <b>saltás 2 cuerdas hacia las finas y avanzás 2 trastes</b>. Es como el movimiento del caballo en ajedrez, siempre igual (desde la 6ª y la 5ª).</p>
      <p>Si sabés la 6ª y la 5ª, gratis sabés la 4ª y la 3ª.</p>`)
    +card('El traste 12',`
      <p>En el traste 12 todo <b>vuelve a empezar</b>: es la misma nota que la cuerda al aire, un piso más arriba. Como el reloj: después de las 12 viene otra vez la 1.</p>`)
    +card('Para ubicarte rápido',`
      <p>De ${n(4)} a ${n(5)} y de ${n(11)} a ${n(0)} hay un solo traste. Entre las demás letras hay dos (la del medio es el sostenido ${n(1)}, ${n(3)}, ${n(6)}…).</p>
      <p>Aprendé primero los trastes 0, 3, 5 y 7: son tus <b>mojones en la ruta</b>.</p>`);
  }

  /* ================= 3. Intervalos ================= */
  const INTERVALS=[
    [1,'2ª menor','Pegadas, con tensión. Como si algo acechara.',0],
    [2,'2ª mayor','Un pasito normal de escala, caminando.',0],
    [3,'3ª menor','Saltito con color triste o serio.',0],
    [4,'3ª mayor','Saltito luminoso, contento.',0],
    [5,'4ª justa','Salto firme, de “llegamos”. Típico del bajo.',1],
    [6,'Tritono','Raro e inestable, pide moverse.',0],
    [7,'5ª justa','Abierto y hueco, muy estable. Típico del bajo.',1],
    [8,'6ª menor','Salto amplio y melancólico.',0],
    [9,'6ª mayor','Salto amplio y dulce.',0],
    [10,'7ª menor','Casi la octava, con onda blusera.',0],
    [11,'7ª mayor','Casi la octava, tirante: le falta un pelito.',0],
    [12,'Octava','La misma nota en otro piso. Suena “igual pero distinto”.',1]
  ];
  function intervalos(){
    const s=state.iv;
    const list=INTERVALS.map(([semi,name,hint,star])=>`
      <li class="${star?'og-star':''}"><button type="button" class="og-btn" data-act="interval" data-v="${semi}" aria-label="Escuchar ${name} ${s.dir>0?'ascendente':'descendente'}">${ICON.play} ${name}</button>
      <span><b>${semi} ${semi>1?'trastes':'traste'}</b>${star?' <em class="og-tag">bajo</em>':''}<br>${hint}</span></li>`).join('');
    return card('Escuchá cada distancia',`
      <p>Un intervalo es la <b>distancia entre dos notas</b>, como escalones: primero suena la de partida y después la otra.</p>
      <div class="og-row"><span class="og-lab">Desde</span>${[40,45,48].map(m=>chip('ivbase',m,n(m),s.base===m)).join('')}</div>
      <div class="og-row"><span class="og-lab">Sentido</span>${chip('ivdir',1,'Sube',s.dir===1)}${chip('ivdir',-1,'Baja',s.dir===-1)}</div>
      <ul class="og-ivs">${list}</ul>`,true)
    +card('Entrenamiento: ¿4ª, 5ª u octava?',`
      <p>Los tres saltos que más vas a cazar en el bajo. Escuchá y elegí.</p>
      <div class="og-row"><button type="button" class="og-btn og-primary" data-act="quiznew">${ICON.play} Nuevo salto</button>${s.quiz?'<button type="button" class="og-btn" data-act="quizrep">Repetir</button>':''}</div>
      <div class="og-row">${[[5,'4ª'],[7,'5ª'],[12,'Octava']].map(([v,t])=>`<button type="button" class="og-btn" data-act="quizans" data-v="${v}"${s.quiz?'':' disabled'}>${t}</button>`).join('')}</div>
      <p class="og-info" aria-live="polite">${s.msg}</p>`,!!s.quiz)
    +card('Atajos en el mástil (partiendo de la 6ª o la 5ª)',`
      <ul><li><b>Subir una 4ª</b>: mismo traste, una cuerda más fina.</li>
      <li><b>Subir una 5ª</b>: una cuerda más fina, 2 trastes adelante.</li>
      <li><b>Octava</b>: 2 cuerdas más finas, 2 trastes adelante.</li></ul>
      <p>Si el bajo baja una 4ª, cae en la misma letra que si subiera una 5ª.</p>`);
  }
  function playPair(a,b){clearTimers();play([a],{dur:.8});later(750,()=>play([b],{dur:1.1}));}

  /* ================= 4. Capo ================= */
  const SHAPES=['0:maj','9:maj','7:maj','4:maj','2:maj','9:m','4:m','2:m','5:maj','11:m','7:7','4:7','9:7','2:7','11:7','0:7'];
  const EASY={maj:[0,7,2,9,4],m:[9,4,2]};
  const parse=v=>{const [a,b]=v.split(':');return [+a,b];};
  function capo(){
    const s=state.capo, [kr,kq]=parse(s.key);
    const result=s.shapes.length?`<div class="og-table"><table><tr><th scope="row">Ponés los dedos como</th>${s.shapes.map(v=>`<td>${chordName(...parse(v))}</td>`).join('')}</tr><tr><th scope="row">Suena</th>${s.shapes.map(v=>{const [r,q]=parse(v);return `<td><button type="button" class="og-chip og-sound" data-act="chord" data-v="${mod(r+s.fret)}:${q}" aria-label="Escuchar ${esc(chordName(r+s.fret,q))}">${chordName(r+s.fret,q)}</button></td>`;}).join('')}</tr></table></div>`:'<p class="og-info">Elegí al menos una forma.</p>';
    const rows=[];
    for(let f=0;f<=7;f++){
      const shape=mod(kr-f);
      if(!EASY[kq].includes(shape))continue;
      const trio=kq==='maj'?[[shape,'maj'],[shape+5,'maj'],[shape+7,'maj']]:[[shape,'m'],[shape+5,'m'],[shape+7,'7']];
      rows.push(`<li><b>${f?'Capo en el '+f:'Sin capo'}</b>: tocá como en ${chordName(shape,kq)} <span class="og-mut">(${trio.map(([r,q])=>chordName(r,q)).join(' · ')})</span></li>`);
    }
    return card('Para qué sirve el capo',`
      <p>Es un <b>dedo de repuesto</b> que aprieta todas las cuerdas a la vez: corre la cejuela hacia adelante. Cada traste de capo sube todo medio tono.</p>
      <p>Sirve para tocar con formas fáciles (sin cejilla) un tema que está en una tonalidad incómoda, o para acomodarlo a tu voz. Si sacás un tema y no te coincide con tus acordes abiertos, probá con capo.</p>`)
    +card('¿Cómo suenan mis formas?',`
      <div class="og-row" role="group" aria-label="Formas de acordes">${SHAPES.map(v=>chip('shape',v,chordName(...parse(v)),s.shapes.includes(v))).join('')}</div>
      <div class="og-row"><span class="og-lab">Capo en traste</span>${[0,1,2,3,4,5,6,7].map(f=>chip('fret',f,f,s.fret===f,f?'Capo en el traste '+f:'Sin capo')).join('')}</div>
      ${result}`,true)
    +card('Quiero tocar en una tonalidad',`
      <label class="og-row"><span class="og-lab">El tema está en</span><select data-act="capokey">${['maj','m'].map(q=>[0,1,2,3,4,5,6,7,8,9,10,11].map(r=>`<option value="${r}:${q}"${s.key===r+':'+q?' selected':''}>${n(r)} ${q==='m'?'menor':'mayor'}</option>`).join('')).join('')}</select></label>
      <ul>${rows.join('')||'<li>No hay forma fácil hasta el traste 7.</li>'}</ul>`,true);
  }

  /* ================= 5. Progresiones ================= */
  // [semitonos desde casa, calidad, grado]
  const I=[0,'maj','I'],ii=[2,'m','ii'],IVd=[5,'maj','IV'],V=[7,'maj','V'],V7=[7,'7','V7'],vi=[9,'m','vi'];
  const i=[0,'m','i'],iv=[5,'m','iv'],mV7=[7,'7','V7'];
  const PROGS={
    maj:[
      {t:'I – IV – V',d:'La base de folklore, rock y canciones de fogón. Salís de casa, paseás y volvés.',c:[I,IVd,V,I]},
      {t:'I – V – vi – IV',d:'La del pop. La vas a escuchar por todos lados.',c:[I,V,vi,IVd]},
      {t:'vi – IV – I – V',d:'Los mismos cuatro, arrancando por el triste.',c:[vi,IVd,I,V]},
      {t:'ii – V – I',d:'La vuelta a casa clásica del jazz y el bolero.',c:[ii,V7,I]},
      {t:'Blues de 12 compases',d:'Tres acordes en un molde fijo de 12 compases. Cada casillero es un compás.',c:[0,0,0,0,5,5,0,0,7,5,0,7].map(x=>[x,'7',x===0?'I7':x===5?'IV7':'V7']),blues:true}
    ],
    m:[
      {t:'i – iv – V',d:'La base menor: tango, folklore, mucha canción melancólica.',c:[i,iv,mV7,i]},
      {t:'i – VI – III – VII',d:'La del pop y rock en menor.',c:[i,[8,'maj','VI'],[3,'maj','III'],[10,'maj','VII']]},
      {t:'Cadencia andaluza',d:'Baja como una escalera: muy flamenca y muy del rock.',c:[i,[10,'maj','VII'],[8,'maj','VI'],[7,'maj','V']]},
      {t:'ii – V – i',d:'La vuelta a casa del jazz, en menor.',c:[[2,'m7b5','iiø'],mV7,i]},
      {t:'Blues menor de 12 compases',d:'El molde del blues, en menor.',c:[0,0,0,0,5,5,0,0,7,5,0,7].map(x=>x===7?mV7:x===5?iv:i),blues:true}
    ]
  };
  const PKEYS=['0:maj','7:maj','2:maj','9:maj','4:maj','9:m','4:m'];
  function progresiones(){
    const s=state.prog, [kr,kq]=parse(s.key);
    const cards=PROGS[kq].map((p,k)=>{
      const tiles=p.blues
        ?`<div class="og-blues">${p.c.map(([x,q,g],j)=>`<div class="og-bar" data-step="${j}"><span>${g}</span><b>${chordName(kr+x,q)}</b></div>`).join('')}</div>
          <div class="og-chords">${[...new Map(p.c.map(c=>[c[2],c])).values()].map(([x,q,g])=>chordTile(kr+x,q,g)).join('')}</div>`
        :`<div class="og-chords">${p.c.map(([x,q,g],j)=>`<div data-step="${j}">${chordTile(kr+x,q,g)}</div>`).join('')}</div>`;
      return `<details class="og-card" data-prog="${k}"${s.open===k?' open':''}><summary>${p.t} <span class="og-mut">${[...new Set(p.c.map(c=>chordName(kr+c[0],c[1])))].join(' · ')}</span></summary><div class="og-body"><p>${p.d}</p>
        <div class="og-row"><button type="button" class="og-btn og-primary" data-act="prog" data-v="${k}">${ICON.play} Escuchar</button><button type="button" class="og-btn" data-act="progstop">${ICON.stop} Parar</button></div>${tiles}</div></details>`;
    }).join('');
    return `<div class="og-card og-body"><p>Los números romanos son la <b>distancia desde casa</b>. Casa es el I (la tonalidad); el V es el que más ganas da de volver. Mayúscula = mayor, minúscula = menor. Cambiás de tonalidad y el recorrido es el mismo, desde otra casa.</p>
      <div class="og-row"><span class="og-lab">Tonalidad</span>${PKEYS.map(v=>{const [r,q]=parse(v);return chip('pkey',v,chordName(r,q),s.key===v);}).join('')}</div></div>${cards}`;
  }
  function playProg(k){
    clearTimers();
    const [kr,kq]=parse(state.prog.key), p=PROGS[kq][k], step=p.blues?900:1400;
    p.c.forEach(([x,q],j)=>later(j*step,()=>{
      const box=el.querySelector(`[data-prog="${k}"]`);if(!box)return;
      box.querySelectorAll('.og-now').forEach(e=>e.classList.remove('og-now'));
      const cur=box.querySelector(`[data-step="${j}"]`);if(cur)cur.classList.add('og-now');
      strum(kr+x,q,step/1000);
    }));
    later(p.c.length*step,clearTimers);
  }

  /* ================= 6. Escalas ================= */
  const SCALE={pm:[0,3,5,7,10],pM:[0,2,4,7,9],maj:[0,2,4,5,7,9,11]};
  // cajas de la pentatónica menor: trastes por cuerda (6ª..1ª) relativos a la raíz en la 6ª
  const BOXES=[
    [[0,3],[0,2],[0,2],[0,2],[0,3],[0,3]],
    [[3,5],[2,5],[2,5],[2,4],[3,5],[3,5]],
    [[5,7],[5,7],[5,7],[4,7],[5,8],[5,7]],
    [[7,10],[7,10],[7,9],[7,9],[8,10],[7,10]],
    [[10,12],[10,12],[9,12],[9,12],[10,12],[10,12]]
  ];
  function scaleDots(){
    const {root,type,box}=state.sc, pcs=SCALE[type].map(x=>mod(root+x)), dots=[];
    const add=(s,f)=>dots.push({s,f,root:mod(OPEN[s]+f)===root});
    if(box&&type!=='maj'){
      let r=mod((type==='pM'?root-3:root)-4);           // raíz de la relativa menor en la 6ª
      const shape=BOXES[box-1], max=Math.max(...shape.map(a=>a[1])), min=Math.min(...shape.map(a=>a[0]));
      if(r+max>15&&r+min-12>=0)r-=12;
      shape.forEach((fr,s)=>fr.forEach(o=>add(s,r+o)));
    }else{
      let lo=0,hi=12;
      if(box){const r=mod(root-4);lo=r?r-1:0;hi=lo+(r?4:3);}
      for(let s=0;s<6;s++)for(let f=lo;f<=hi;f++)if(pcs.includes(mod(OPEN[s]+f)))add(s,f);
    }
    return dots;
  }
  function escalas(){
    const s=state.sc, dots=scaleDots(), frets=dots.map(d=>d.f);
    let lo=0,hi=12;
    if(s.box){lo=Math.max(0,Math.min(...frets)-1);hi=Math.max(lo+5,Math.max(...frets));}
    const tname={pm:'pentatónica menor',pM:'pentatónica mayor',maj:'escala mayor'}[s.type];
    const boxes=s.type==='maj'?[[0,'Todo el mástil'],[1,'Una posición']]:[[1,'Caja 1'],[2,'Caja 2'],[3,'Caja 3'],[4,'Caja 4'],[5,'Caja 5'],[0,'Todo']];
    const why={
      pm:`Cinco notas que casi nunca suenan mal: las <b>rueditas de la bici</b> para improvisar en blues y rock. La <b>caja 1</b> es la primera para aprender: índice en la raíz de la 6ª y dos notas por cuerda.`,
      pM:`Las mismas cajas que la menor, pero la “casa” es otra: ${n(s.root)} mayor usa los dibujos de ${n(s.root-3)} menor. Suena alegre, a folklore y country. Las cajas se numeran según la menor.`,
      maj:`El Do-Re-Mi de toda la vida. Receta en trastes desde la raíz: 2, 2, 1, 2, 2, 2, 1.`
    }[s.type];
    return card('Elegí tu escala',`
      <div class="og-row">${[['pm','Penta menor'],['pM','Penta mayor'],['maj','Mayor']].map(([v,t])=>chip('stype',v,t,s.type===v)).join('')}</div>
      <label class="og-row"><span class="og-lab">Raíz</span><select data-act="sroot">${[0,1,2,3,4,5,6,7,8,9,10,11].map(r=>`<option value="${r}"${r===s.root?' selected':''}>${n(r)}</option>`).join('')}</select></label>
      <div class="og-row">${boxes.map(([v,t])=>chip('sbox',v,t,s.box===v)).join('')}</div>
      <p>${why}</p>
      ${neck(dots,lo,hi,n(s.root)+' '+tname)}
      <p class="og-mut">El cuadrado es la raíz (la casa). La 1ª cuerda va arriba, como en la tablatura. Deslizá para ver más.</p>
      <button type="button" class="og-btn og-primary" data-act="splay">${ICON.play} Escuchar subiendo</button>`,true);
  }
  function playScale(){
    clearTimers();
    const ms=[...new Set(scaleDots().map(d=>OPEN[d.s]+d.f))].sort((a,b)=>a-b);
    // sin posición elegida: una sola octava, de raíz a raíz
    let seq=ms;
    if(!state.sc.box){const start=ms.find(m=>mod(m)===state.sc.root);seq=ms.filter(m=>m>=start&&m<=start+12);}
    seq.forEach((m,j)=>later(j*320,()=>play([m],{dur:.45})));
  }

  /* ================= 7. Ritmo ================= */
  const PATTERNS=[
    ['Solo abajo','Para arrancar: uno por golpe.','D.D.D.D.'],
    ['Abajo, abajo-arriba','El primer paso con la mano suelta.','D.DUD.DU'],
    ['Fogón','El comodín de casi todo.','D.DU.UDU'],
    ['Todas las corcheas','Mano como péndulo, sin parar.','DUDUDUDU'],
    ['Balada','Aire al principio, movimiento al final.','D...D.DU']
  ];
  const COUNT=['1','y','2','y','3','y','4','y'];
  function ritmo(){
    const s=state.met, on=!!met;
    return `<div class="og-card og-body og-metro"><h3>Metrónomo</h3>
      <div class="og-beats" aria-hidden="true">${[0,1,2,3].map(b=>`<i data-beat="${b}">${b+1}</i>`).join('')}</div>
      <div class="og-row og-center"><button type="button" class="og-btn" data-act="bpm" data-v="-5" aria-label="Bajar 5">−5</button><button type="button" class="og-btn" data-act="bpm" data-v="-1" aria-label="Bajar 1">−1</button>
      <output class="og-bpm" aria-live="polite"><b>${s.bpm}</b> BPM</output>
      <button type="button" class="og-btn" data-act="bpm" data-v="1" aria-label="Subir 1">+1</button><button type="button" class="og-btn" data-act="bpm" data-v="5" aria-label="Subir 5">+5</button></div>
      <input type="range" min="40" max="220" value="${s.bpm}" data-act="bpmrange" aria-label="Velocidad en golpes por minuto">
      <div class="og-row og-center"><button type="button" class="og-btn og-primary og-go" data-act="metro">${on?ICON.stop+' Parar':ICON.play+' Arrancar'}</button><button type="button" class="og-btn og-go" data-act="tap">Marcar el pulso</button></div>
      <p class="og-mut">“Marcar el pulso”: tocalo al ritmo del tema, 4 veces, y te dice la velocidad. En iPhone, sacá el modo silencio para escuchar.</p></div>`
    +card('Rasgueos',`
      <p>La mano va y viene todo el tiempo, como un <b>péndulo</b>: a veces toca las cuerdas y a veces pasa por el aire. Arrancá el metrónomo y seguí la luz.</p>
      ${PATTERNS.map(([t,d,p],k)=>`<div class="og-pattern${s.pattern===k?' og-chosen':''}">
        <button type="button" class="og-chip" data-act="pattern" data-v="${k}" aria-pressed="${s.pattern===k}">${t}</button><span class="og-mut">${d}</span>
        <div class="og-grid" role="img" aria-label="${[...p].map((c,j)=>COUNT[j]+' '+(c==='D'?'abajo':c==='U'?'arriba':'nada')).join(', ')}">${[...p].map((c,j)=>`<div data-eighth="${j}">${c==='D'?ICON.down:c==='U'?ICON.up:'<span class="og-air">·</span>'}<small>${COUNT[j]}</small></div>`).join('')}</div></div>`).join('')}`,true);
  }
  function audio(){
    if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();}
    if(ctx.state!=='running')ctx.resume();
    return ctx;
  }
  function click(t,accent){
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.value=accent?1760:1046;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(accent?.6:.3,t+.001);g.gain.exponentialRampToValueAtTime(.001,t+.05);
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.06);
    met.nodes.push(o);o.onended=()=>{if(met){const k=met.nodes.indexOf(o);if(k>=0)met.nodes.splice(k,1);}};
  }
  function schedule(){                        // agenda por adelantado sobre el reloj de audio
    if(!met)return;
    if(!el.isConnected||!el.getClientRects().length)return stopMetro();   // la guía quedó oculta
    const now=ctx.currentTime;
    if(met.next<now-.05)met.next=now+.05;
    while(met.next<now+.12){
      const k=met.count%8;
      if(k%2===0)click(met.next,k===0);
      met.queue.push({k,t:met.next});
      met.next+=30/state.met.bpm; met.count++;
    }
  }
  function draw(){
    if(!met)return;
    const t=ctx.currentTime-(ctx.outputLatency||0);
    let cur=null;
    while(met.queue.length&&met.queue[0].t<=t)cur=met.queue.shift();
    if(cur){
      el.querySelectorAll('[data-beat]').forEach(e=>e.classList.toggle('og-lit',+e.dataset.beat===cur.k>>1));
      el.querySelectorAll('.og-chosen [data-eighth]').forEach(e=>e.classList.toggle('og-lit',+e.dataset.eighth===cur.k));
    }
    met.raf=requestAnimationFrame(draw);
  }
  function startMetro(){
    audio();
    met={next:ctx.currentTime+.08,count:0,queue:[],nodes:[]};
    met.timer=setInterval(schedule,25);   // solo despierta: el tiempo lo marca ctx.currentTime
    schedule();if(met)draw();
  }
  function stopMetro(){
    if(!met)return;
    clearInterval(met.timer);cancelAnimationFrame(met.raf);
    met.nodes.forEach(o=>{try{o.stop();}catch(e){}});
    met=null;
    el.querySelectorAll('.og-lit').forEach(e=>e.classList.remove('og-lit'));
    const b=el.querySelector('[data-act="metro"]');if(b)b.innerHTML=ICON.play+' Arrancar';
  }
  function setBpm(v){
    state.met.bpm=Math.max(40,Math.min(220,Math.round(v)));
    const o=el.querySelector('.og-bpm b');if(o)o.textContent=state.met.bpm;
    const r=el.querySelector('[data-act="bpmrange"]');if(r)r.value=state.met.bpm;
  }
  function tap(){
    const t=performance.now();
    if(taps.length&&t-taps[taps.length-1]>2000)taps=[];
    taps.push(t);if(taps.length>6)taps.shift();
    if(taps.length>1)setBpm(60000*(taps.length-1)/(t-taps[0]));
  }

  /* ================= 8. Cuidado ================= */
  function cuidado(){
    return card('Cuerdas de nylon',`<ul>
      <li>Las nuevas se desafinan varios días: se están estirando, como zapatillas nuevas. Afiná seguido.</li>
      <li>En la criolla van <b>solo cuerdas de nylon</b>. Las de acero la pueden romper.</li>
      <li>Después de tocar, pasales un trapo seco. Lejos del sol, la estufa y el baúl del auto.</li></ul>`,true)
    +card('Tu mano',`<ul>
      <li>Pulgar detrás del mástil, más o menos enfrente del dedo mayor, sin apretar de más.</li>
      <li>Apretá pegado al traste (del lado de la cejuela): cuesta menos y no chicharrea.</li>
      <li>Si duele la muñeca, pará. La yema cansada es normal; el dolor agudo, no.</li></ul>`,true)
    +card('Practicar lento',`<p>Lento y limpio primero; la velocidad llega sola. Es como aprender un trabalenguas. Mejor 10 minutos todos los días que 2 horas el domingo.</p>`,true);
  }

  const RENDER={leer,bajo,intervalos,capo,progresiones,escalas,ritmo,cuidado};

  /* ---------- armado ---------- */
  el.classList.add('og');
  el.innerHTML=`<nav class="og-nav" aria-label="Temas de la guía">${TOPICS.map(([id,t])=>`<button type="button" data-act="topic" data-v="${id}">${t}</button>`).join('')}</nav><div class="og-main"></div>`;
  const main=el.querySelector('.og-main');

  function render(){                          // conserva tarjetas abiertas, scroll y foco
    const same=main.dataset.topic===state.topic;
    const open=same?[...main.querySelectorAll('details')].map(d=>d.open):[];
    const sx=same?[...main.querySelectorAll('.og-scroll')].map(d=>d.scrollLeft):[];
    const a=document.activeElement, f=same&&a&&main.contains(a)&&a.dataset.act?[a.dataset.act,a.dataset.v]:null;
    main.innerHTML=RENDER[state.topic]();
    main.dataset.topic=state.topic;
    main.querySelectorAll('details').forEach((d,k)=>{if(k<open.length)d.open=open[k];});
    main.querySelectorAll('.og-scroll').forEach((d,k)=>{d.scrollLeft=sx[k]||0;});
    if(f){const b=main.querySelector(`[data-act="${f[0]}"]${f[1]!==undefined?`[data-v="${f[1]}"]`:''}`);if(b)b.focus({preventScroll:true});}
    el.querySelectorAll('.og-nav button').forEach(b=>{if(b.dataset.v===state.topic)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  }
  function show(id){
    if(!RENDER[id])return;
    clearTimers();stopMetro();state.topic=id;render();
    const nav=el.querySelector('.og-nav'),b=nav.querySelector(`[data-v="${id}"]`);
    nav.scrollLeft=b.offsetLeft-nav.offsetLeft-12;
  }

  const ACT={
    topic:v=>{show(v);if(el.getBoundingClientRect().top<0)el.scrollIntoView();},
    note:v=>play([+v],{dur:1.2}),
    chord:v=>strum(...parse(v)),
    tab:()=>{clearTimers();[45,40,45,43,47,48].forEach((m,j)=>later(j*450,()=>play([m],{dur:.5})));},
    cell:v=>{const [c,f]=v.split(':').map(Number);state.bajo.sel=[c,f];play([OPEN[c]+f],{dur:1.2});render();},
    octave:()=>{const [c,f]=state.bajo.sel;playPair(OPEN[c]+f,OPEN[c]+f+12);},
    allnotes:()=>{state.bajo.all=!state.bajo.all;render();},
    ivbase:v=>{state.iv.base=+v;render();},
    ivdir:v=>{state.iv.dir=+v;render();},
    interval:v=>{const b=state.iv.base+(state.iv.dir<0?12:0);playPair(b,b+state.iv.dir*+v);},
    quiznew:()=>{const semi=[5,7,12][Math.random()*3|0];state.iv.quiz={semi,base:40+(Math.random()*8|0)};state.iv.msg='¿Cuál fue?';playPair(state.iv.quiz.base,state.iv.quiz.base+semi);render();},
    quizrep:()=>{const q=state.iv.quiz;playPair(q.base,q.base+q.semi);},
    quizans:v=>{const q=state.iv.quiz,nm={5:'una 4ª',7:'una 5ª',12:'una octava'}[q.semi];state.iv.msg=+v===q.semi?`<b>Bien:</b> era ${nm}.`:'Todavía no. Escuchalo otra vez.';render();},
    shape:v=>{const a=state.capo.shapes,k=a.indexOf(v);if(k>=0)a.splice(k,1);else{a.push(v);if(a.length>6)a.shift();}render();},
    fret:v=>{state.capo.fret=+v;render();},
    pkey:v=>{clearTimers();state.prog.key=v;render();},
    prog:v=>playProg(+v),
    progstop:()=>clearTimers(),
    stype:v=>{clearTimers();state.sc.type=v;state.sc.box=v==='maj'?0:1;render();},
    sbox:v=>{clearTimers();state.sc.box=+v;render();},
    splay:playScale,
    bpm:v=>setBpm(state.met.bpm+ +v),
    metro:()=>{if(met)stopMetro();else{startMetro();const b=el.querySelector('[data-act="metro"]');if(b&&met)b.innerHTML=ICON.stop+' Parar';}},
    tap,
    pattern:v=>{state.met.pattern=+v;render();}
  };
  const onClick=e=>{const t=e.target.closest('[data-act]');if(!t||!el.contains(t)||t.matches('select,input'))return;const f=ACT[t.dataset.act];if(f)f(t.dataset.v);};
  const onKey=e=>{const t=e.target.closest('.og-dot');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();ACT.note(t.dataset.v);}else if(e.key===' '&&e.target.closest('button,summary'))e.stopPropagation();};
  const onChange=e=>{const t=e.target,a=t.dataset.act;if(a==='capokey'){state.capo.key=t.value;render();main.querySelector('[data-act="capokey"]').focus({preventScroll:true});}else if(a==='sroot'){clearTimers();state.sc.root=+t.value;render();main.querySelector('[data-act="sroot"]').focus({preventScroll:true});}};
  const onInput=e=>{if(e.target.dataset.act==='bpmrange')setBpm(+e.target.value);};
  const onHide=()=>{if(document.hidden){stopMetro();clearTimers();}};
  el.addEventListener('click',onClick);el.addEventListener('keydown',onKey);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
  document.addEventListener('visibilitychange',onHide);
  render();

  return {
    show,
    refresh:render,
    stop(){clearTimers();stopMetro();},
    destroy(){
      clearTimers();stopMetro();if(ctx)ctx.close();
      el.removeEventListener('click',onClick);el.removeEventListener('keydown',onKey);el.removeEventListener('change',onChange);el.removeEventListener('input',onInput);
      document.removeEventListener('visibilitychange',onHide);el.innerHTML='';el.classList.remove('og');
    }
  };
}
window.OidoGuide={mount};
})();
