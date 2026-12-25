/* Oído — icons.js
   Set de íconos propio, dibujado a mano en una grilla de 24px, trazo 1.75,
   puntas y uniones redondeadas, currentColor. Reemplaza los emojis.
   API: OidoIcons.svg(name, {size=24, label, className, stroke=1.75}) -> string SVG
        OidoIcons.names -> array de nombres · OidoIcons.has(name) -> bool          */
(function () {
  'use strict';
  // F = relleno sólido con el color actual (puntos, triángulos de play)
  var F = ' fill="currentColor" stroke="none"';
  var P = {
    /* ---- reproductor ---- */
    play:    '<path d="M7.5 5.2v13.6c0 .8.9 1.3 1.6.9l11-6.8c.6-.4.6-1.4 0-1.8l-11-6.8c-.7-.4-1.6.1-1.6.9z"' + F + '/>',
    pause:   '<rect x="6.5" y="5" width="3.75" height="14" rx="1.2"' + F + '/><rect x="13.75" y="5" width="3.75" height="14" rx="1.2"' + F + '/>',
    stop:    '<rect x="6" y="6" width="12" height="12" rx="2"' + F + '/>',
    prev:    '<path d="M6 5.5v13"/><path d="M18 6.6v10.8c0 .8-.9 1.2-1.5.8L9 12.8a1 1 0 0 1 0-1.6l7.5-5.4c.6-.4 1.5 0 1.5.8z"' + F + '/>',
    next:    '<path d="M18 5.5v13"/><path d="M6 6.6v10.8c0 .8.9 1.2 1.5.8l7.5-5.4a1 1 0 0 0 0-1.6L7.5 5.8C6.9 5.4 6 5.8 6 6.6z"' + F + '/>',
    loop:    '<path d="M16.5 3.5 19.5 6.5l-3 3"/><path d="M4.5 11.5v-1a4 4 0 0 1 4-4h11"/><path d="M7.5 20.5l-3-3 3-3"/><path d="M19.5 12.5v1a4 4 0 0 1-4 4h-11"/>',
    speed:   '<path d="M4.6 18.5a8.5 8.5 0 1 1 14.8 0"/><path d="M12 14.5 8.6 9.6"/><circle cx="12" cy="14.5" r="1.6"' + F + '/><path d="M12 6.5v1.3M6.6 9l.9.9M17.4 9l-.9.9"/>',
    record:  '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"' + F + '/>',
    volume:  '<path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>',

    /* ---- fuentes de audio ---- */
    mic:        '<rect x="9" y="3" width="6" height="11.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3M8.5 21h7"/>',
    headphones: '<path d="M4.5 15.5V12a7.5 7.5 0 0 1 15 0v3.5"/><rect x="3.5" y="14" width="4.5" height="6.5" rx="1.75"/><rect x="16" y="14" width="4.5" height="6.5" rx="1.75"/>',
    laptop:     '<rect x="4.5" y="5" width="15" height="10.5" rx="1.5"/><path d="M2.5 19h19"/><path d="M10 9.2v2.6M12 8v5M14 9.2v2.6"/>',
    scissors:   '<circle cx="6.5" cy="6.5" r="2.75"/><circle cx="6.5" cy="17.5" r="2.75"/><path d="M8.7 8.2 20 17.5"/><path d="M8.7 15.8 20 6.5"/>',
    upload:     '<path d="M12 15V4.5"/><path d="M7.5 9 12 4.5 16.5 9"/><path d="M4.5 14.5v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3.5"/>',
    file:       '<path d="M13.5 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5"/><circle cx="10.5" cy="16" r="1.75"/><path d="M12.25 16v-5l2.5 1"/>',
    waveform:   '<path d="M3.5 12h1.5M7 8.5v7M10 5v14M13 8v8M16 10v4M19 7.5v9"/>',

    /* ---- biblioteca ---- */
    save:     '<path d="M6.5 4.5A1 1 0 0 1 7.5 3.5h9a1 1 0 0 1 1 1v16l-5.5-4-5.5 4z"/><path d="M12 7.5v5M9.5 10h5"/>',
    saved:    '<path d="M6.5 4.5A1 1 0 0 1 7.5 3.5h9a1 1 0 0 1 1 1v16l-5.5-4-5.5 4z"' + F + '/>',
    library:  '<rect x="3.5" y="4" width="3.75" height="16" rx=".9"/><rect x="8.75" y="4" width="3.75" height="16" rx=".9"/><path d="M14.3 5.4l3.5-.9 3.8 14.6-3.5.9z"/><path d="M3.5 8h3.75M8.75 8h3.75"/>',
    trash:    '<path d="M4.5 6.5h15"/><path d="M9.5 6.5v-2h5v2"/><path d="M6.5 6.5l.9 12.6a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4l.9-12.6"/><path d="M10.2 10.5v6M13.8 10.5v6"/>',
    search:   '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',

    /* ---- respuesta (Anki) ---- */
    reveal:  '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    hide:    '<path d="M4 4l16 16"/><path d="M9.8 5.8A9.4 9.4 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.6 16.6 0 0 1-2.7 3.5"/><path d="M6.6 6.9C3.9 8.7 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.3-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    check:   '<path d="M4.5 12.8 9.2 17.3 19.5 6.7"/>',
    almost:  '<path d="M4.5 9.5c1.7-1.7 3.3-1.7 5 0s3.3 1.7 5 0 3.3-1.7 5 0"/><path d="M4.5 14.5c1.7-1.7 3.3-1.7 5 0s3.3 1.7 5 0 3.3-1.7 5 0"/>',
    cross:   '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    close:   '<path d="M7 7l10 10M17 7 7 17"/>',
    help:    '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.4a2.7 2.7 0 0 1 5.2.9c0 1.9-2.6 2.3-2.6 4"/><circle cx="12" cy="17.2" r="1.1"' + F + '/>',
    info:    '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.1"' + F + '/>',
    hint:    '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',

    /* ---- música / guitarra ---- */
    ear:       '<path d="M6.5 9.5a6 6 0 0 1 12 0c0 2.8-1.7 4-3 5.3-1 1-1.2 2-1.5 3.2a3.2 3.2 0 0 1-5.8.9"/><path d="M9.8 9.8a2.7 2.7 0 0 1 5.4 0c0 1.5-1.4 1.8-2 2.9"/>',
    guitar:    '<path d="M13.6 10.4 19.3 4.7"/><path d="M17.6 3.3l3.1 3.1"/><path d="M12.3 8.5c-1.4-.7-3-.4-4.1.7-.7.7-1 1.6-1 2.5-1.4 0-2.7.4-3.6 1.4-1.9 1.9-1.7 5 .4 7.1 2.1 2.1 5.2 2.3 7.1.4 1-1 1.4-2.3 1.4-3.6.9 0 1.8-.3 2.5-1 1.1-1.1 1.4-2.7.7-4.1"/><circle cx="10" cy="14" r="1.6"/><path d="M6.6 17.4l1.4 1.4"/>',
    tuner:     '<path d="M8.5 3v7.5a3.5 3.5 0 0 0 7 0V3"/><path d="M12 14v7"/><path d="M9.5 21h5"/>',
    chord:     '<path d="M5.5 4.5h13" stroke-width="2.6"/><path d="M5.5 4.5v15.5M9.83 4.5v15.5M14.17 4.5v15.5M18.5 4.5v15.5M5.5 9.7h13M5.5 14.9h13"/><circle cx="9.83" cy="12.3" r="1.9"' + F + '/><circle cx="14.17" cy="7.1" r="1.9"' + F + '/>',
    fretboard: '<path d="M3 7.5h18M3 16.5h18"/><path d="M5 7.5v9M10 7.5v9M15 7.5v9M20 7.5v9" opacity=".6"/><circle cx="12.5" cy="12" r="1.6"' + F + '/>',
    note:      '<path d="M9.5 17.5V5l9-1.5v12"/><ellipse cx="7" cy="17.5" rx="2.5" ry="2"/><ellipse cx="16" cy="15.5" rx="2.5" ry="2"/>',
    bass:      '<path d="M5 10c0-3 2.6-5.5 6-5.5 3.6 0 6 2.6 6 6 0 5-4.4 8.6-11.5 10"/><circle cx="6.6" cy="10" r="1.9"' + F + '/><circle cx="20.2" cy="8" r="1.15"' + F + '/><circle cx="20.2" cy="13" r="1.15"' + F + '/>',
    lowpass:   '<path d="M3.5 8.5H11c2.4 0 3.5 1.8 4.5 4.8s2 6.2 5 6.2"/><path d="M3.5 19.5h7" opacity=".45"/>',
    metronome: '<path d="M9.6 3.5h4.8l4.1 17H5.5z"/><path d="M7 15h10"/><path d="M12 15l2.6-6.6"/><circle cx="14.1" cy="9.6" r="1.3"' + F + '/>',
    capo:      '<path d="M7 3.5v17M10.33 3.5v17M13.67 3.5v17M17 3.5v17" opacity=".5"/><rect x="3.5" y="9.75" width="17" height="4.5" rx="2.25"/><path d="M20.5 12h1.5"/>',
    scale:     '<path d="M3.5 19.5h4v-4h4v-4h4v-4h5"/>',
    key:       '<path d="M4 11 12 4.5l8 6.5"/><path d="M6 9.5v10h12v-10"/><path d="M10 19.5v-5h4v5"/>',  /* tonalidad = la casa */
    strum:     '<path d="M3.5 8h17M3.5 12h17M3.5 16h17" opacity=".5"/><path d="M12 3.5v16"/><path d="M8.5 16 12 19.5l3.5-3.5"/>',

    /* ---- navegación / UI ---- */
    book:      '<path d="M12 6.6C10.2 5.2 7.4 4.5 4 4.5v13c3.4 0 6.2.7 8 2.1 1.8-1.4 4.6-2.1 8-2.1v-13c-3.4 0-6.2.7-8 2.1z"/><path d="M12 6.6v13"/>',
    zoom:      '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5M10.5 8v5M8 10.5h5"/>',
    'zoom-out':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5M8 10.5h5"/>',
    chevron:   '<path d="M6 9.5l6 6 6-6"/>',
    'chevron-up':    '<path d="M6 14.5l6-6 6 6"/>',
    'chevron-left':  '<path d="M14.5 6l-6 6 6 6"/>',
    'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
    'arrow-left':    '<path d="M19.5 12h-15M10 6.5 4.5 12l5.5 5.5"/>',
    'arrow-right':   '<path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5"/>',
    plus:      '<path d="M12 5v14M5 12h14"/>',
    minus:     '<path d="M5 12h14"/>',
    more:      '<circle cx="5.5" cy="12" r="1.5"' + F + '/><circle cx="12" cy="12" r="1.5"' + F + '/><circle cx="18.5" cy="12" r="1.5"' + F + '/>',
    settings:  '<path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>',
    undo:      '<path d="M8.5 5 4.5 9l4 4"/><path d="M4.5 9h10a5 5 0 0 1 0 10h-4"/>',
    sparkle:   '<path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5z"/><path d="M18.5 15.5c.3 1.9 1 2.7 3 3-2 .3-2.7 1.1-3 3-.3-1.9-1-2.7-3-3 2-.3 2.7-1.1 3-3z" opacity=".6"/>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function svg(name, opts) {
    opts = opts || {};
    var body = P[name];
    if (!body) { if (window.console) console.warn('OidoIcons: no existe "' + name + '"'); body = P.help; }
    var size = opts.size || 24;
    var sw = opts.stroke || 1.75;
    var cls = 'icon icon-' + name + (opts.className ? ' ' + opts.className : '');
    var a11y = opts.label
      ? ' role="img" aria-label="' + esc(opts.label) + '"'
      : ' aria-hidden="true" focusable="false"';
    return '<svg xmlns="http://www.w3.org/2000/svg" class="' + cls + '" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + sw +
      '" stroke-linecap="round" stroke-linejoin="round"' + a11y + '>' +
      (opts.label ? '<title>' + esc(opts.label) + '</title>' : '') + body + '</svg>';
  }

  window.OidoIcons = {
    svg: svg,
    names: Object.keys(P),
    has: function (n) { return Object.prototype.hasOwnProperty.call(P, n); }
  };
})();
