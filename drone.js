/* Drone tones: a steady note to tune against. Self-contained Web Audio, no downloads. */
var Drone = (function () {
  var ctx, nodes = null, cur = null;
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  function midiOf(name) {
    var m = /^([A-G])([#♯b♭]?)/.exec(name || ''); if (!m) return null;
    var pc = NOTE[m[1]] + (m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0);
    pc = (pc + 12) % 12; var midi = 48 + pc; if (midi < 55) midi += 12; return midi; // G3 to F#4: the violin's low register
  }
  function stop() {
    if (!nodes) return; var c = ac(), t = c.currentTime;
    nodes.g.gain.cancelScheduledValues(t); nodes.g.gain.setTargetAtTime(0, t, 0.12);
    var n = nodes; setTimeout(function () { n.o.forEach(function (o) { try { o.stop(); } catch (e) { } }); }, 700);
    nodes = null; cur = null;
  }
  function start(midi, vol) {
    stop(); var c = ac(), t = c.currentTime, f = 440 * Math.pow(2, (midi - 69) / 12);
    var g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(vol || 0.16, t, 0.15);
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = 0.4;
    var o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f;
    var o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f; o2.detune.value = 4;
    var o3 = c.createOscillator(); o3.type = 'triangle'; o3.frequency.value = f / 2;
    var g3 = c.createGain(); g3.gain.value = 0.6;
    o1.connect(lp); o2.connect(lp); o3.connect(g3); g3.connect(lp); lp.connect(g); g.connect(c.destination);
    [o1, o2, o3].forEach(function (o) { o.start(t); });
    nodes = { g: g, o: [o1, o2, o3] }; cur = midi;
  }
  function toggle(midi, vol) { if (cur === midi) { stop(); return false; } start(midi, vol); return true; }
  return { start: start, stop: stop, toggle: toggle, midiOf: midiOf, playing: function () { return cur; } };
})();
/* On scale pages: add a "Drone" button next to the first player */
(function () {
  var h = document.querySelector('.shead h1'), p = document.querySelector('.player');
  if (!h || !p) return;
  var midi = Drone.midiOf(h.textContent.trim()); if (midi == null) return;
  var key = h.textContent.trim().split(' ')[0];
  var b = document.createElement('button'); b.className = 'btn line drone-btn'; b.type = 'button'; b.textContent = '♪ Drone on ' + key;
  b.title = 'Play a steady ' + key + ' to tune every note against';
  b.addEventListener('click', function () {
    var on = Drone.toggle(midi); b.textContent = (on ? '■ Stop drone' : '♪ Drone on ' + key);
    try { if (on && typeof gtag === 'function') gtag('event', 'drone_on', { key: key }); } catch (e) { }
  });
  var met = p.querySelector('.met'); if (met && met.nextSibling) p.insertBefore(b, met.nextSibling); else p.appendChild(b);
})();
