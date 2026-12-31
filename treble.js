/* Treble clef scales for every instrument: spelling, notation, play-along, group warm-ups, note race.
   Runs in the browser and in Node (source/build_treble.js uses it to draw the printed scales). */
var T = (function () {
  var GL = {"clef": "M434 -2Q464 103 464 170Q464 223 427 257Q390 291 337 291Q287 291 250 262Q213 232 213 190Q213 160 234 134Q254 107 284 107Q313 107 332 128Q350 150 350 178Q350 240 280 240Q298 268 338 268Q353 268 368 264Q384 259 401 248Q418 237 428 214Q439 190 439 157Q439 136 411 6Q389 12 356 12Q259 12 190 -60Q120 -132 120 -232Q120 -267 132 -303Q143 -339 158 -366Q172 -394 200 -428Q229 -463 248 -484Q268 -504 303 -539Q280 -621 280 -689Q280 -779 313 -840Q346 -900 379 -900Q389 -900 402 -887Q414 -874 426 -851Q438 -828 446 -790Q455 -753 455 -710Q455 -551 342 -447L368 -329Q384 -332 397 -332Q458 -332 500 -282Q542 -233 542 -162Q542 -44 434 -2ZM426 -746Q426 -801 394 -801Q358 -801 333 -748Q308 -695 308 -630Q308 -588 321 -557Q359 -580 392 -640Q426 -699 426 -746ZM498 -128Q498 -183 466 -216Q434 -249 383 -249L428 -23Q498 -52 498 -128ZM407 -17 361 -247Q334 -241 312 -214Q289 -187 289 -158Q289 -143 295 -128Q301 -114 310 -104Q318 -94 327 -86Q336 -78 342 -74Q348 -71 348 -71L340 -66Q307 -75 278 -106Q248 -137 248 -184Q248 -231 278 -270Q307 -310 343 -323L325 -430Q168 -299 168 -177Q168 -104 223 -55Q278 -6 348 -6Q365 -6 407 -17Z", "sharp": "M365 -24 319 -6V193L275 209V10L138 63V262L94 279V80L50 96V0L94 -17V-262L50 -245V-341L94 -358V-589L138 -606V-376L275 -429V-659L319 -675V-446L365 -464V-366L319 -348V-104L365 -122ZM275 -88V-332L138 -279V-34Z", "flat": "M222 -441Q275 -441 302 -408Q329 -375 329 -317Q329 -273 300 -234Q270 -195 192 -117Q115 -39 56 34V-783L99 -802V-402Q148 -441 222 -441ZM232 -308Q232 -373 183 -373Q159 -373 134 -358Q110 -344 99 -319V-87Q159 -155 196 -214Q232 -274 232 -308Z", "nat": "M324 273 280 290V-3L56 87V-656L99 -675V-344L324 -433ZM280 -93V-328L99 -254V-19Z", "dsharp": "M328 -232Q310 -232 299 -216Q288 -201 288 -178Q288 -126 328 -126H413V7H276V-78Q276 -117 222 -117Q200 -117 184 -105Q168 -93 168 -78V7H37V-126H122Q161 -126 161 -178Q161 -201 150 -216Q138 -232 122 -232H37V-366H168V-281Q168 -263 184 -252Q200 -240 222 -240Q276 -240 276 -281V-366H413V-232Z", "four": "M412 -255H475V-144H412V0H267V-144H19V-257Q100 -385 273 -611L332 -688H412ZM269 -255V-552L60 -255Z"};
  var L = 'CDEFGAB', SEMI = [0, 2, 4, 5, 7, 9, 11];
  var SHARPS = [[3, 38], [0, 35], [4, 39], [1, 36], [5, 33], [2, 37], [6, 34]], FLATS = [[6, 34], [2, 37], [5, 33], [1, 36], [4, 32], [0, 35], [3, 31]];

  /* t = sounding pitch minus written pitch in semitones; lo and hi = written range; home = lowest start for one octave */
  var INST = [
    { id: 'violin', name: 'Violin', t: 0, lo: 55, hi: 88, home: 55, tone: 'string' },
    { id: 'flute', name: 'Flute', t: 0, lo: 60, hi: 96, home: 62, tone: 'flute' },
    { id: 'oboe', name: 'Oboe', t: 0, lo: 58, hi: 87, home: 60, tone: 'reed' },
    { id: 'clarinet', name: 'Clarinet', full: 'B♭ clarinet', t: -2, lo: 52, hi: 88, home: 57, tone: 'clar' },
    { id: 'soprano-sax', name: 'Soprano Sax', t: -2, lo: 58, hi: 89, home: 58, tone: 'reed' },
    { id: 'alto-sax', name: 'Alto Sax', t: -9, lo: 58, hi: 89, home: 58, tone: 'reed' },
    { id: 'tenor-sax', name: 'Tenor Sax', t: -14, lo: 58, hi: 89, home: 58, tone: 'reed' },
    { id: 'bari-sax', name: 'Bari Sax', t: -21, lo: 58, hi: 89, home: 58, tone: 'reed' },
    { id: 'trumpet', name: 'Trumpet', full: 'B♭ trumpet', t: -2, lo: 54, hi: 84, home: 55, tone: 'brass', valves: 1 },
    { id: 'french-horn', name: 'French Horn', full: 'F horn', t: -7, lo: 54, hi: 81, home: 55, tone: 'brass' },
    { id: 'baritone-tc', name: 'Baritone T.C.', full: 'baritone (treble clef)', t: -14, lo: 54, hi: 84, home: 55, tone: 'brass', valves: 1 },
    { id: 'recorder', name: 'Recorder', full: 'soprano recorder', t: 12, lo: 60, hi: 86, home: 60, tone: 'flute' },
    { id: 'guitar', name: 'Guitar', t: -12, lo: 52, hi: 88, home: 52, tone: 'pluck' },
    { id: 'mandolin', name: 'Mandolin', t: 0, lo: 55, hi: 88, home: 55, tone: 'pluck' },
    { id: 'piano', name: 'Piano', full: 'piano, right hand', t: 0, lo: 60, hi: 96, home: 60, tone: 'pluck' },
    { id: 'bells', name: 'Bells', full: 'orchestra bells', t: 24, lo: 53, hi: 84, home: 60, tone: 'bell' },
    { id: 'voice', name: 'Voice', full: 'treble voice', t: 0, lo: 57, hi: 81, home: 57, tone: 'flute' }
  ];
  function inst(id) { return INST.filter(function (x) { return x.id === id; })[0]; }

  /* off = semitones from the tonic up to the major key that gives the key signature */
  var TYPES = {
    major: { n: 'Major', off: 0, up: [0, 2, 4, 5, 7, 9, 11], let: [0, 1, 2, 3, 4, 5, 6] },
    minor: { n: 'Natural Minor', off: 3, up: [0, 2, 3, 5, 7, 8, 10], let: [0, 1, 2, 3, 4, 5, 6] },
    harmonic: { n: 'Harmonic Minor', off: 3, up: [0, 2, 3, 5, 7, 8, 11], let: [0, 1, 2, 3, 4, 5, 6] },
    melodic: { n: 'Melodic Minor', off: 3, up: [0, 2, 3, 5, 7, 9, 11], dn: [0, 2, 3, 5, 7, 8, 10], let: [0, 1, 2, 3, 4, 5, 6] },
    pent: { n: 'Major Pentatonic', off: 0, up: [0, 2, 4, 7, 9], let: [0, 1, 2, 4, 5] },
    blues: { n: 'Blues', off: 3, up: [0, 3, 5, 6, 7, 10], let: [0, 2, 3, 4, 4, 6] },
    dorian: { n: 'Dorian', off: 10, up: [0, 2, 3, 5, 7, 9, 10], let: [0, 1, 2, 3, 4, 5, 6] },
    mixolydian: { n: 'Mixolydian', off: 5, up: [0, 2, 4, 5, 7, 9, 10], let: [0, 1, 2, 3, 4, 5, 6] },
    chromatic: { n: 'Chromatic', off: 0, up: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }
  };
  /* major keys by pitch class: tonic letter, tonic alteration, key signature (+ sharps, - flats) */
  var KEYS = [[0, 0, 0], [1, -1, -5], [1, 0, 2], [2, -1, -3], [2, 0, 4], [3, 0, -1], [3, 1, 6], [4, 0, 1], [5, -1, -4], [5, 0, 3], [6, -1, -2], [6, 0, 5]];
  var ORDER = [0, 7, 5, 2, 10, 9, 3, 4, 8, 11, 1, 6];
  function mod(a, b) { return ((a % b) + b) % b; }
  function sgn(a) { return { '-2': '𝄫', '-1': '♭', 0: '', 1: '♯', 2: '𝄪' }[a]; }
  function sigAlters(n) { var a = [0, 0, 0, 0, 0, 0, 0]; (n > 0 ? SHARPS : FLATS).slice(0, Math.abs(n)).forEach(function (x) { a[x[0]] = n > 0 ? 1 : -1; }); return a; }
  /* tonic spelling for a pitch class in a scale type */
  function tonic(pc, type) {
    var pk = mod(pc + TYPES[type].off, 12), k = TYPES[type].off === 3 && pk === 6 ? [4, -1, -6] : KEYS[pk], al = sigAlters(k[2]);
    if (type === 'chromatic') return { l: k[0], a: k[1], sig: 0 };
    for (var l = 0; l < 7; l++) if (mod(SEMI[l] + al[l], 12) === mod(pc, 12)) return { l: l, a: al[l], sig: k[2] };
  }
  function keyName(pc, type) { var k = tonic(pc, type); return L[k.l] + sgn(k.a); }
  function spell(midi, l) {           /* written pitch from a midi number and a letter */
    var o = Math.floor(midi / 12) - 1, best = null;
    [o - 1, o, o + 1].forEach(function (oc) { var a = midi - (12 * (oc + 1) + SEMI[l]); if (Math.abs(a) <= 2 && (!best || Math.abs(a) < Math.abs(best.a))) best = { l: l, a: a, o: oc }; });
    best.m = midi; best.d = best.o * 7 + l; return best;
  }
  var CU = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]], CD = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
  function start(ins, pc, oct) {      /* lowest comfortable tonic that fits; null if the range is too small */
    var from = oct === 1 ? ins.home : ins.lo;
    for (var m = from; m < from + 12; m++) if (mod(m, 12) === mod(pc, 12)) return m + 12 * oct <= ins.hi ? m : null;
    return null;
  }
  /* pc is the WRITTEN tonic */
  function build(ins, pc, type, oct) {
    var ty = TYPES[type], s = start(ins, pc, oct), k = tonic(pc, type), up = [], dn = [];
    if (s === null) { oct = 1; s = start(ins, pc, 1); }
    function run(st, down) {
      var r = [];
      for (var o = 0; o < oct; o++) st.forEach(function (x, i) {
        var m = s + 12 * o + x;
        if (type === 'chromatic') { var c = (down ? CD : CU)[mod(m, 12)]; r.push(x === 0 ? spell(m, k.l) : spell(m, c[0])); }
        else { var l = mod(k.l + ty.let[i], 7), p = spell(m, l); if (type === 'blues' && x === 6 && Math.abs(p.a) > 1) p = spell(m, mod(l - 1, 7)); r.push(p); }
      });
      return r;
    }
    up = run(ty.up); dn = run(ty.dn || ty.up, true).reverse();
    var notes = up.concat([spell(s + 12 * oct, k.l)], dn);
    notes = notes.map(function (n) { return { l: n.l, a: n.a, o: n.o, m: n.m, d: n.d, q: 1 }; });
    notes[notes.length - 1].q = (notes.length - 1) % 4 === 2 ? 2 : 4;
    return { ins: ins, pc: mod(pc, 12), type: type, oct: oct, sig: k.sig, notes: notes, name: keyName(pc, type) + ' ' + ty.n };
  }
  function noteName(n) { return L[n.l] + sgn(n.a); }
  function names(sc) { return sc.notes.slice(0, TYPES[sc.type].up.length * sc.oct + 1).map(noteName).join(' '); }
  var VAL = ['0', '123', '13', '23', '12', '1', '2', '0', '23', '12', '1', '2'];
  function valve(m) { if (m === 54) return '123'; if (m === 55) return '13'; if (m <= 64) return VAL[mod(m, 12)]; return { 73: '12', 74: '1', 75: '2', 76: '0' }[m] || VAL[mod(m, 12)]; }

  /* ---------- notation ---------- */
  function g(k, x, y, s) { return '<path d="' + GL[k] + '" transform="translate(' + (+x.toFixed(1)) + ' ' + (+y.toFixed(1)) + ') scale(' + s + ')"/>'; }
  function Y(d) { return -(d - 30) * 5; }
  function acc(a, x, y) { return a === -2 ? g('flat', x - 7, y + 3.8, .029) + g('flat', x, y + 3.8, .029) : a === 2 ? g('dsharp', x, y + 5, .029) : g(a === 1 ? 'sharp' : a === -1 ? 'flat' : 'nat', x, y + (a === -1 ? 3.8 : 5.7), .029); }
  function head(n, x) {
    var y = Y(n.d), s = '', dn = n.d >= 34, e, i;
    for (i = 28; i >= n.d; i -= 2) s += '<path d="M' + (x - 10) + ' ' + Y(i) + 'h20" stroke="currentColor" stroke-width="1"/>';
    for (i = 40; i <= n.d; i += 2) s += '<path d="M' + (x - 10) + ' ' + Y(i) + 'h20" stroke="currentColor" stroke-width="1"/>';
    if (n.q === 4) s += '<path fill-rule="evenodd" d="M' + (x - 8) + ' ' + y + 'a8 5 0 1 0 16 0a8 5 0 1 0 -16 0M' + (x - 3.6) + ' ' + (y - 1) + 'a3.4 4.2 -28 0 0 7.2 2a3.4 4.2 -28 0 0 -7.2 -2"/>';
    else {
      s += n.q === 2 ? '<ellipse cx="' + x + '" cy="' + y + '" rx="5.4" ry="3.7" transform="rotate(-24 ' + x + ' ' + y + ')" fill="none" stroke="currentColor" stroke-width="2"/>' : '<ellipse cx="' + x + '" cy="' + y + '" rx="6.4" ry="4.5" transform="rotate(-24 ' + x + ' ' + y + ')"/>';
      e = dn ? Math.max(y + 35, -20) : Math.min(y - 35, -20);
      s += '<path d="M' + (dn ? x - 5.6 : x + 5.6) + ' ' + (dn ? y + 2 : y - 2) + 'V' + e + '" stroke="currentColor" stroke-width="1.3"/>';
    }
    return s;
  }
  /* o: width (units), names, valves, max (bars per line) */
  function svg(sc, o) {
    o = o || {}; var W = o.width || 420, bars = [[]], c = 0, al = sigAlters(sc.sig);
    sc.notes.forEach(function (n, i) { n.i = i; if (c >= 4) { bars.push([]); c = 0; } bars[bars.length - 1].push(n); c += n.q; });
    bars.forEach(function (b) {
      var st = {}; b.w = 14;
      b.forEach(function (n) { var cur = n.d in st ? st[n.d] : al[n.l]; n.acc = cur === n.a ? null : n.a; st[n.d] = n.a; n.w = 31 + (n.acc === null ? 0 : Math.abs(n.acc) === 2 ? 14 : 9); b.w += n.w; });
    });
    var hw = 44 + Math.abs(sc.sig) * 10, lines = [], cur = [], w = 0;
    bars.forEach(function (b) { var lim = W - hw - (lines.length ? 0 : 27); if (cur.length && (w + b.w > lim / .8 || cur.length >= (o.max || 99))) { lines.push(cur); cur = []; w = 0; } cur.push(b); w += b.w; });
    lines.push(cur);
    var out = '', top = 0, rows = (o.names ? 1 : 0) + (o.valves ? 1 : 0);
    lines.forEach(function (ln, li) {
      var ds = [].concat.apply([], ln).map(function (n) { return n.d; }), hi = Math.max.apply(null, ds), lo = Math.min.apply(null, ds);
      var ya = Math.min(-54, Y(hi) - 12), yb = Math.max(18, Y(lo) + 12), H = yb - ya + rows * 15 + 6, x = 2, s = '';
      var x0 = hw + (li ? 0 : 27), need = ln.reduce(function (a, b) { return a + b.w; }, 0), avail = W - x0 - 2, full = need > avail * .62 || (li === 0 && lines.length === 1 && need > avail * .5), k = full || lines.length > 1 && li < lines.length - 1 ? avail / need : 1, end = x0 + need * k;
      for (var i = 0; i < 5; i++) s += '<path d="M2 ' + (-10 * i) + 'H' + end.toFixed(1) + '" stroke="currentColor" stroke-width=".8"/>';
      s += g('clef', x - 4, 0.5, .059); x = 38;
      (sc.sig > 0 ? SHARPS : FLATS).slice(0, Math.abs(sc.sig)).forEach(function (q) { s += acc(sc.sig > 0 ? 1 : -1, x, Y(q[1])); x += 10; });
      if (!li) s += g('four', x + (sc.sig ? 8 : 4), -20.5, .0285) + g('four', x + (sc.sig ? 8 : 4), -0.5, .0285);
      x = x0;
      ln.forEach(function (b, bi) {
        var bx = x; x += 8 * k;
        b.forEach(function (n) {
          var nx = x + (n.w - 31) * k * .5 + 15 * k + (n.acc === null ? 0 : 4);
          s += '<g class="n" data-i="' + n.i + '">' + (n.acc === null ? '' : acc(n.acc, nx - 18, Y(n.d))) + head(n, +nx.toFixed(1));
          var ty = yb + 12; if (o.names) { s += '<text x="' + nx.toFixed(1) + '" y="' + ty + '">' + noteName(n) + '</text>'; ty += 15; }
          if (o.valves) s += '<text class="v" x="' + nx.toFixed(1) + '" y="' + ty + '">' + valve(n.m) + '</text>';
          s += '</g>'; x += n.w * k;
        });
        x = bx + b.w * k; var last = li === lines.length - 1 && bi === ln.length - 1;
        s += last ? '<path d="M' + (x - 5).toFixed(1) + ' 0v-40" stroke="currentColor" stroke-width="1"/><path d="M' + (x - 1.5).toFixed(1) + ' 0v-40" stroke="currentColor" stroke-width="3"/>' : '<path d="M' + x.toFixed(1) + ' 0v-40" stroke="currentColor" stroke-width="1"/>';
      });
      out += '<g transform="translate(0 ' + (top - ya).toFixed(1) + ')">' + s + '</g>'; top += H + 6;
    });
    return '<svg class="tsvg" viewBox="0 0 ' + W + ' ' + Math.ceil(top) + '" role="img" aria-label="' + sc.name + ' scale for ' + sc.ins.name.toLowerCase() + ': ' + names(sc) + '" fill="currentColor">' + out + '</svg>';
  }
  function one(n) {                   /* a single big note, for the note race */
    return '<svg class="tsvg" viewBox="0 0 150 130" role="img" aria-label="A note on the treble staff" fill="currentColor"><g transform="translate(0 85)">' + [0, 1, 2, 3, 4].map(function (i) { return '<path d="M8 ' + (-10 * i) + 'H142" stroke="currentColor" stroke-width=".8"/>'; }).join('') + g('clef', 10, .5, .059) + head(n, 92) + '</g></svg>';
  }

  var api = { INST: INST, inst: inst, TYPES: TYPES, ORDER: ORDER, build: build, svg: svg, names: names, keyName: keyName, valve: valve, one: one, mod: mod, start: start };
  if (typeof window === 'undefined') return api;

  /* ====================== browser only ====================== */
  function el(id) { return document.getElementById(id); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function int(v, a, b, d) { var n = parseInt(v, 10); return n >= a && n <= b ? n : d; }

  /* ---------- sound: simple guide tones, one colour per family ---------- */
  var ctx = null, live = [], run = null;
  var TONE = { string: [1, .6, .45, .35, .25, .2, .12, .08], flute: [1, .28, .1, .03], reed: [.7, .8, .6, .5, .35, .25, .2, .12], clar: [1, .05, .6, .06, .35, .05, .18], brass: [.8, .8, .7, .5, .35, .2, .12], pluck: [1, .5, .3, .2, .1, .06], bell: [1, 0, .15, .3] };
  var waves = {};
  function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running' && ctx.resume) ctx.resume(); return ctx; }
  function tone(kind, midi, t, d, vol, out) {
    var c = ctx, o = c.createOscillator(), e = c.createGain(), p = TONE[kind];
    if (!waves[kind]) waves[kind] = c.createPeriodicWave(new Float32Array(p.length + 1), new Float32Array([0].concat(p)));
    o.setPeriodicWave(waves[kind]); o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    var dec = kind === 'pluck' || kind === 'bell'; e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(vol, t + (dec ? .006 : .035));
    if (dec) { e.gain.setTargetAtTime(0, t + .01, kind === 'bell' ? .5 : .38); e.gain.setTargetAtTime(0, t + d, .05); } else e.gain.setTargetAtTime(0, t + d - .05, .018);
    o.connect(e); e.connect(out); o.start(t); o.stop(t + d + .35); live.push(o);
  }
  function click(t, hi, out) { var o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hi ? 1760 : 1320; e.gain.setValueAtTime(hi ? .3 : .16, t); e.gain.exponentialRampToValueAtTime(.0001, t + .05); o.connect(e); e.connect(out); o.start(t); o.stop(t + .06); live.push(o); }
  function stop() { if (run) { cancelAnimationFrame(run.raf); var f = run.done; run = null; live.forEach(function (o) { try { o.stop(); } catch (e) { } }); live = []; f(false); } }
  /* parts: scales that share one rhythm. on(i) marks the sounding note; done(finished) */
  function play(parts, bpm, o, on, done) {
    stop(); var c = ac(), out = c.createDynamicsCompressor(); out.connect(c.destination); var q = 60 / bpm, t0 = c.currentTime + .12, times = [], t;
    if (o.count) { for (var i = 0; i < 4; i++) click(t0 + i * q, i === 0, out); t0 += 4 * q; }
    parts.forEach(function (sc) { t = t0; sc.notes.forEach(function (n, i) { if (sc === parts[0]) times[i] = t; tone(sc.ins.tone, n.m + sc.ins.t, t, n.q * q, .34 / Math.sqrt(parts.length), out); t += n.q * q; }); });
    if (o.click) for (var k = 0, tot = Math.round((t - t0) / q); k < tot; k++) click(t0 + k * q, k % 4 === 0, out);
    var me = run = { done: done }, last = -1;
    (function tick() {
      if (run !== me) return; var now = c.currentTime, j = -1; for (var i = 0; i < times.length && times[i] <= now; i++) j = i;
      if (j !== last) { last = j; on(j); }
      if (now > t + .15) { run = null; live = []; done(true); return; }
      me.raf = requestAnimationFrame(tick);
    })();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  function mark(box, i) { box.querySelectorAll('.n.on').forEach(function (x) { x.classList.remove('on'); }); if (i >= 0) box.querySelectorAll('.n[data-i="' + i + '"]').forEach(function (x) { x.classList.add('on'); }); }
  function fit(box) { return Math.max(340, Math.min(900, Math.round((box.clientWidth || 340) * (window.innerWidth < 640 ? 1.18 : 1)))); }
  function opt(v, t, on) { return '<option value="' + v + '"' + (on ? ' selected' : '') + '>' + t + '</option>'; }
  function keyOpts(type, pc) { return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (p) { return opt(p, keyName(p, type), p === pc); }).join(''); }
  function typeOpts(t) { return Object.keys(TYPES).map(function (k) { return opt(k, TYPES[k].n, k === t); }).join(''); }
  function bar(b) { return '<div class="player"><button class="btn wine play" type="button">▶ Play</button><span class="bpm"></span><input type="range" min="40" max="200" value="' + b + '" aria-label="Tempo"><label><input type="checkbox" class="clk" checked> click</label><label><input type="checkbox" class="cnt" checked> count-in</label><label><input type="checkbox" class="lp"> repeat</label><label><input type="checkbox" class="up"> faster each time</label></div>'; }
  /* wires a player bar; parts() returns what to play */
  function wire(box, view, parts, tag) {
    var b = box.querySelector('.play'), r = box.querySelector('input[type=range]'), s = box.querySelector('.bpm'), on = false;
    function show() { s.textContent = '♩ = ' + r.value; } r.oninput = show; show();
    function go(cnt) {
      var p = parts(); if (!p.length) return V.toast('Add an instrument first.');
      on = true; b.textContent = '■ Stop';
      play(p, +r.value, { click: box.querySelector('.clk').checked, count: cnt }, function (i) { mark(view, i); }, function (fin) {
        mark(view, -1); on = false; b.textContent = '▶ Play';
        if (fin && (box.querySelector('.lp').checked || box.querySelector('.up').checked)) { if (box.querySelector('.up').checked) { r.value = +r.value + 4; show(); } go(false); }
      });
    }
    b.onclick = function () { if (on) return stop(); track('scale_play', { tool: tag, tempo: +r.value }); go(box.querySelector('.cnt').checked); };
    return { tempo: function () { return +r.value; }, set: function (v) { r.value = v; show(); } };
  }
  function chips(list, on) { return list.map(function (x) { return '<button type="button" class="chip' + (on.indexOf(x.id) >= 0 ? ' on' : '') + '" data-i="' + x.id + '" aria-pressed="' + (on.indexOf(x.id) >= 0) + '">' + x.name + '</button>'; }).join(''); }

  /* ---------- the scale maker (hub page and every instrument page) ---------- */
  function tool(box, fixed) {
    var q = new URLSearchParams(location.search), I = inst(fixed) || inst(q.get('i')) || inst(load('v100-inst', 'flute')) || INST[1];
    var S = { pc: int(q.get('k'), 0, 11, 0), type: TYPES.hasOwnProperty(q.get('s')) ? q.get('s') : 'major', oct: int(q.get('o'), 1, 2, 1), con: false };
    box.innerHTML = '<div class="block">' + (fixed ? '' : '<h2>1. What do you play?</h2><div class="chips tin" style="margin:10px 0 18px">' + chips(INST, [I.id]) + '</div><h2>2. Pick a scale</h2>') +
      '<div class="tsel"><label>Key<select class="tk"></select></label><label>Scale<select class="tt">' + typeOpts(S.type) + '</select></label><label>Octaves<select class="to">' + opt(1, 'One', S.oct === 1) + opt(2, 'Two', S.oct === 2) + '</select></label></div>' +
      '<div class="tck"><label><input type="checkbox" class="tn"> show note names</label><label class="tvl"><input type="checkbox" class="tv" checked> show valves</label><label class="tcl"><input type="checkbox" class="tc"> choose by concert key</label></div>' +
      '<div class="tname" aria-live="polite"></div>' + bar(int(q.get('t'), 40, 200, 80)) + '<div class="tview"></div>' +
      '<div class="srow no-print"><button class="btn wine tshare" type="button">Send this scale</button><button class="btn line tprint" type="button">Print</button><a class="btn line tband">Play it with friends</a></div></div>';
    function $(s) { return box.querySelector(s); }
    var sc, P;
    function url() { return V.SITE + (fixed ? location.pathname.split('/').pop() : 'treble-clef-scales.html') + '?' + (fixed ? '' : 'i=' + I.id + '&') + 'k=' + S.pc + '&s=' + S.type + '&o=' + S.oct + '&t=' + P.tempo(); }
    function draw() {
      stop(); sc = build(I, S.pc, S.type, S.oct); var con = mod(S.pc + I.t, 12), v = $('.tview');
      $('.tk').innerHTML = S.con ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (p) { return opt(p, 'Concert ' + keyName(p, S.type), p === con); }).join('') : keyOpts(S.type, S.pc);
      $('.tvl').hidden = !I.valves; $('.tcl').hidden = mod(I.t, 12) === 0;
      $('.tname').innerHTML = '<b>' + sc.name + '</b><span>' + (I.full || I.name) + (mod(I.t, 12) ? ' · sounds as concert ' + keyName(con, S.type) : '') + (sc.oct < S.oct ? ' · one octave fits this range best' : '') + '</span>';
      v.innerHTML = svg(sc, { width: fit(v), max: fit(v) < 520 ? 2 : 4, names: $('.tn').checked, valves: I.valves && $('.tv').checked });
      $('.tband').href = 'play-together.html?k=' + con + '&s=' + S.type;
    }
    P = wire(box, $('.tview'), function () { return [sc]; }, 'maker'); draw();
    if (!fixed) $('.tin').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; var con = mod(S.pc + I.t, 12); I = inst(b.dataset.i); if (S.con) S.pc = mod(con - I.t, 12); save('v100-inst', I.id); $('.tin').innerHTML = chips(INST, [I.id]); track('instrument_pick', { instrument: I.id }); draw(); };
    $('.tk').onchange = function () { S.pc = S.con ? mod(+this.value - I.t, 12) : +this.value; draw(); };
    $('.tt').onchange = function () { S.type = this.value; draw(); }; $('.to').onchange = function () { S.oct = +this.value; draw(); };
    $('.tc').onchange = function () { S.con = this.checked; draw(); }; $('.tn').onchange = $('.tv').onchange = draw;
    $('.tshare').onclick = function () { V.share(sc.name + ' for ' + (I.full || I.name).toLowerCase().replace(/^b♭/, 'B♭').replace(/^f horn/, 'F horn') + ', free with play-along:', url(), 'treble_scale'); };
    $('.tprint').onclick = function () { stop(); track('print', { tool: 'maker' }); window.print(); };
    var w = window.innerWidth; window.addEventListener('resize', function () { if (window.innerWidth !== w) { w = window.innerWidth; draw(); } });
    document.querySelectorAll('[data-pc]').forEach(function (b) { b.onclick = function () { S.pc = +b.dataset.pc; S.type = 'major'; $('.tt').value = 'major'; draw(); box.scrollIntoView({ behavior: 'smooth' }); }; });
  }

  /* ---------- play together ---------- */
  var SETS = [['Concert band', ['flute', 'clarinet', 'alto-sax', 'trumpet', 'french-horn', 'bells']], ['Horn section', ['trumpet', 'alto-sax', 'tenor-sax']], ['Worship team', ['voice', 'violin', 'guitar', 'piano']], ['Folk jam', ['violin', 'mandolin', 'guitar', 'flute']]];
  function band(box) {
    var q = new URLSearchParams(location.search), inv = q.get('by') !== null, by = V.cleanName(q.get('by')), S = { pc: int(q.get('k'), 0, 11, 10), type: TYPES.hasOwnProperty(q.get('s')) ? q.get('s') : 'major', oct: 1 }, ON = inv ? [] : ['flute', 'clarinet', 'alto-sax', 'trumpet'];
    var give = (q.get('p') || '').split('.').filter(inst); if (!inv && give.length) ON = give;
    box.innerHTML = (inv ? '<div class="dare"><div><b>' + (by ? V.esc(by) : 'A friend') + ' wants to play a scale with you.</b><br>Tap your instrument below. Your part is ready in your own key.</div></div>' : '') +
      '<div class="block"><h2>1. Pick the sound you all want</h2><div class="tsel"><label>Concert key<select class="tk"></select></label><label>Scale<select class="tt">' + typeOpts(S.type) + '</select></label></div>' +
      '<h2 style="margin-top:20px">2. ' + (inv ? 'What do you play?' : 'Who is playing?') + '</h2><div class="srow tsets">' + SETS.map(function (s, i) { return '<button type="button" class="mini" data-set="' + i + '">' + s[0] + '</button>'; }).join('') + '<button type="button" class="mini" data-set="x">Clear</button></div><div class="chips tin" style="margin:14px 0 4px"></div></div>' +
      '<div class="block"><h2>3. Play it together</h2><p class="note">Every part below sounds the same note at the same time.</p>' + bar(int(q.get('t'), 40, 200, 80)) + '<div class="tparts"></div></div>' +
      '<div class="block no-print"><h2>4. Send everyone their part</h2><p class="note">One link works for the whole group. Each person taps their own instrument.</p><div class="srow"><label>First name (optional) <input class="tby" maxlength="20" size="12" autocomplete="off"></label></div><div class="srow"><button class="btn gold tgo" type="button">Invite my group</button><button class="btn line tcopy" type="button">Copy link</button><button class="btn line tprint" type="button">Print all parts</button></div></div>';
    function $(s) { return box.querySelector(s); }
    var parts = [], P; $('.tby').value = V.cleanName(load('v100-name', ''));
    function draw() {
      stop(); $('.tk').innerHTML = keyOpts(S.type, S.pc); $('.tin').innerHTML = chips(INST, ON); var v = $('.tparts');
      parts = INST.filter(function (x) { return ON.indexOf(x.id) >= 0; }).map(function (x) { return build(x, S.pc - x.t, S.type, 1); });
      v.innerHTML = parts.length ? parts.map(function (p) { return '<div class="tpart"><div class="tname"><b>' + p.ins.name + '</b><span>reads ' + p.name + '</span></div>' + svg(p, { width: fit(v), max: fit(v) < 520 ? 2 : 4, valves: p.ins.valves, names: parts.length === 1 }) + '</div>'; }).join('') : '<p class="note" style="margin-top:16px">Tap an instrument above to see its part.</p>';
    }
    P = wire(box, $('.tparts'), function () { return parts; }, 'band'); draw();
    function link() { var n = V.cleanName($('.tby').value); save('v100-name', n); return V.SITE + 'play-together.html?k=' + S.pc + '&s=' + S.type + '&t=' + P.tempo() + '&by=' + encodeURIComponent(n); }
    $('.tin').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; var i = ON.indexOf(b.dataset.i); if (i >= 0) ON.splice(i, 1); else { ON.push(b.dataset.i); if (inv) track('invite_joined', { instrument: b.dataset.i }); } draw(); };
    $('.tsets').onclick = function (e) { var b = e.target.closest('[data-set]'); if (!b) return; ON = b.dataset.set === 'x' ? [] : SETS[b.dataset.set][1].slice(); draw(); };
    $('.tk').onchange = function () { S.pc = +this.value; draw(); }; $('.tt').onchange = function () { S.type = this.value; draw(); };
    $('.tgo').onclick = function () { V.share('Let’s play concert ' + keyName(S.pc, S.type) + ' ' + TYPES[S.type].n + ' together at ' + P.tempo() + '. Tap your instrument and your part is ready:', link(), 'band_invite'); };
    $('.tcopy').onclick = function () { track('share', { method: 'copy_link', content_type: 'band_invite' }); V.copy(link()); };
    $('.tprint').onclick = function () { stop(); track('print', { tool: 'band' }); window.print(); };
    var w = window.innerWidth; window.addEventListener('resize', function () { if (window.innerWidth !== w) { w = window.innerWidth; draw(); } });
  }

  /* ---------- the 60-second note race ---------- */
  function race(box) {
    var q = new URLSearchParams(location.search), beat = int(q.get('beat'), 1, 200, 0), lv = q.get('l') === 'h' ? 'h' : 'e', by = V.cleanName(q.get('by')), R = null, last = 0, iv;
    function best(l) { return int(load('v100-race-' + l, 0), 0, 999, 0); }
    function idle() {
      box.innerHTML = (beat ? '<div class="dare"><div><b>' + (by ? V.esc(by) : 'A friend') + ' named ' + beat + (beat === 1 ? ' note' : ' notes') + ' in 60 seconds.</b><br>Can you beat that? (' + (lv === 'h' ? 'Hard' : 'Easy') + ' level)</div></div>' : '') +
        '<div class="block" style="text-align:center"><div style="max-width:300px;margin:0 auto">' + one({ d: 32, q: 1 }) + '</div><p>Name as many notes as you can in 60 seconds.</p><div class="srow" style="justify-content:center"><button class="btn wine" type="button" data-l="e">Easy: on the staff</button><button class="btn line" type="button" data-l="h">Hard: ledger lines too</button></div><p class="note" style="margin-top:14px">' + (best('e') || best('h') ? 'Your best: Easy ' + best('e') + ', Hard ' + best('h') : 'No sound needed. Fine for the bus or the back row.') + '</p></div>';
      box.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { begin(b.dataset.l); }; });
    }
    function next() { var a = R.l === 'e' ? 30 : 26, z = R.l === 'e' ? 38 : 42, d; do d = a + Math.floor(Math.random() * (z - a + 1)); while (d === last); last = R.d = d; box.querySelector('.rn').innerHTML = one({ d: d, q: 1 }); }
    function begin(l) {
      lv = l; R = { l: l, s: 0, miss: 0, end: Date.now() + 60000 };
      box.innerHTML = '<div class="block"><div class="gtop"><span>Score <b class="rs">0</b></span><span><b class="rt">60</b> sec</span></div><div class="rn" style="max-width:360px;margin:0 auto"></div><div class="rmsg" aria-live="polite"></div><div class="rk">' + 'CDEFGAB'.split('').map(function (c) { return '<button class="btn line" type="button" data-n="' + c + '">' + c + '</button>'; }).join('') + '</div></div>';
      box.querySelector('.rk').onclick = function (e) { var b = e.target.closest('[data-n]'); if (b) ans(b.dataset.n); };
      next(); track('race_start', { level: l }); clearInterval(iv); iv = setInterval(function () { var s = Math.max(0, Math.ceil((R.end - Date.now()) / 1000)); box.querySelector('.rt').textContent = s; if (!s) { clearInterval(iv); fin(); } }, 200);
    }
    function ans(c) {
      if (!R || R.lock || Date.now() >= R.end) return; var ok = L[mod(R.d, 7)] === c, m = box.querySelector('.rmsg');
      if (ok) { R.s++; box.querySelector('.rs').textContent = R.s; m.textContent = ''; next(); }
      else { R.miss++; R.lock = 1; m.textContent = 'That one is ' + L[mod(R.d, 7)] + '.'; var me = R; setTimeout(function () { if (R !== me) return; R.lock = 0; m.textContent = ''; next(); }, 900); }
    }
    document.addEventListener('keydown', function (e) { var k = (e.key || '').toUpperCase(); if (R && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT)$/.test((e.target || {}).tagName) && k.length === 1 && L.indexOf(k) >= 0) ans(k); });
    function fin() {
      var s = R.s, miss = R.miss, old = best(lv), rec = s > old; R = null; if (rec) save('v100-race-' + lv, s); track('race_end', { level: lv, score: s });
      box.innerHTML = '<div class="block" style="text-align:center"><div class="kicker">Time</div><div class="gmsg">' + s + (s === 1 ? ' note' : ' notes') + ' in 60 seconds</div><p>' + (beat && lv === (q.get('l') === 'h' ? 'h' : 'e') ? (s > beat ? 'You beat ' + (by ? V.esc(by) : 'your friend') + ' by ' + (s - beat) + '.' : s === beat ? 'A tie. One more try?' : (beat - s) + ' short of ' + (by ? V.esc(by) : 'your friend') + '. One more try?') : rec && old ? 'New personal best. The old one was ' + old + '.' : 'Your best: ' + Math.max(s, old) + '.') + (miss ? ' You missed ' + miss + '.' : ' No misses.') + '</p>' +
        '<div class="srow" style="justify-content:center"><label>First name (optional) <input class="tby" maxlength="20" size="12" autocomplete="off"></label></div><div class="srow" style="justify-content:center"><button class="btn gold rgo" type="button"' + (s ? '' : ' disabled') + '>Challenge a friend</button><button class="btn line rpic" type="button"' + (s ? '' : ' disabled') + '>Make a picture to post</button><button class="btn wine rag" type="button">Play again</button></div><div class="rout"></div></div>';
      var nb = box.querySelector('.tby'); nb.value = V.cleanName(load('v100-name', ''));
      function u() { var n = V.cleanName(nb.value); save('v100-name', n); return V.SITE + 'note-race.html?beat=' + s + '&l=' + lv + (n ? '&by=' + encodeURIComponent(n) : ''); }
      box.querySelector('.rgo').onclick = function () { V.share('I named ' + s + ' treble clef note' + (s === 1 ? '' : 's') + ' in 60 seconds. Beat me:', u(), 'race'); };
      box.querySelector('.rpic').onclick = function () { V.showPicture({ top: 'Treble Clef Note Race', title: s + (s === 1 ? ' note' : ' notes') + ' in 60 seconds', sub: lv === 'h' ? 'Hard level, ledger lines and all' : 'Easy level', big: 'Beat me', line: 'Any instrument. No sound needed.' }, box.querySelector('.rout'), 'Can you beat my note race score?', u()); };
      box.querySelector('.rag').onclick = function () { begin(lv); };
    }
    idle();
  }
  api.tool = tool; api.band = band; api.race = race; return api;
})();
if (typeof module !== 'undefined') module.exports = T;
