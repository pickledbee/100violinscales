/* Find My Scale, Name That Scale, Which Scale Are You, weekly video kit */
var G = (function () {
  var el = V.el, esc = V.esc;
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ----- Find My Scale ----- */
  var EASY = /^(Détaché, |Slur [234]$|Whole bows|Slur 2, détaché 2|Slur 4, quarter)/, HARD = /Collé|Slurred staccato|Slur (7|8|14)|sixteenth|Spiccato triplets|slur 6|Slur 2, staccato/;
  function level(b) { return EASY.test(b) ? (/sixteenth/.test(b) ? 2 : 0) : HARD.test(b) ? 2 : 1; }
  function grp(n) { return n <= 22 ? 1 : n <= 36 ? 2 : n <= 52 ? 3 : n <= 67 ? 4 : n <= 82 ? 5 : 6; }
  var PLAN = { 5: [[1, 'Play the bowing on an open string.'], [2, 'Play the scale slowly with separate bows.'], [2, 'Add the written bowing and play along.']], 10: [[1, 'Play the bowing on an open string.'], [3, 'Play the scale slowly with the drone on.'], [4, 'Add the bowing. Climb the metronome.'], [2, 'Play the second exercise on the page.']], 20: [[3, 'Open strings, whole bows. Listen for a ringing tone.'], [5, 'Play the scale slowly with the drone on.'], [7, 'Add the bowing. Two clean runs, then 4 clicks faster.'], [3, 'Play the second exercise on the page.'], [2, 'Play it once for someone, as music.']] };
  function find() {
    var a = {}, shown = [];
    document.querySelectorAll('.ask .chip').forEach(function (c) {
      c.onclick = function () {
        var f = c.closest('.ask'); f.querySelectorAll('.chip').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        c.classList.add('on'); c.setAttribute('aria-pressed', 'true'); a[f.dataset.q] = +c.dataset.v; shown = []; go(true);
      };
    });
    function go(scroll) {
      if (a.l === undefined || a.p === undefined || !a.m) return;
      var g = a.p || [1, 3, 6][a.l], did = {}; var d = V.days(); Object.keys(d).forEach(function (k) { (d[k] || []).forEach(function (n) { did[n] = 1; }); });
      var pool = CAT.filter(function (c) { return grp(c[0]) === g; }), fit = pool.filter(function (c) { return level(c[3]) === a.l; });
      if (!fit.length) fit = pool.filter(function (c) { return Math.abs(level(c[3]) - a.l) === 1; }); if (!fit.length) fit = pool;
      var left = fit.filter(function (c) { return shown.indexOf(c[0]) < 0; }); if (!left.length) { shown = []; left = fit; }
      var fresh = left.filter(function (c) { return !did[c[0]]; }), c = pick(fresh.length ? fresh : left); shown.push(c[0]);
      el('fr').innerHTML = '<div class="block"><div class="kicker">Today’s scale for you</div><h2 class="big">Scale ' + c[0] + ': ' + esc(c[1]) + '</h2><p>' + esc(c[2]) + '<br><b>' + esc(c[3]) + '</b>, goal ' + esc(c[4]) + '</p><ol class="mins">' + PLAN[a.m].map(function (x) { return '<li><b>' + x[0] + ' min</b> ' + x[1] + '</li>'; }).join('') + '</ol><div class="srow"><a class="btn wine" href="' + V.file(c[0]) + '">Open this scale</a><button class="btn line" type="button">Show me another</button></div></div>';
      el('fr').querySelector('button').onclick = function () { go(false); }; if (scroll) el('fr').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      track('find_scale', { scale: c[0], minutes: a.m });
    }
  }

  /* ----- Name That Scale ----- */
  var TY = { major: ['Major', [0, 2, 4, 5, 7, 9, 11, 12], 'Bright and settled. The 3rd note is high.'], nat: ['Natural minor', [0, 2, 3, 5, 7, 8, 10, 12], 'Darker. The last step up is a whole step, so it does not pull as hard to the top.'], har: ['Harmonic minor', [0, 2, 3, 5, 7, 8, 11, 12], 'Listen for one big gap just before the top.'], mel: ['Melodic minor', [0, 2, 3, 5, 7, 9, 11, 12], 'Starts like a minor scale and finishes like a major one.'] };
  function sound(t, root, bpm) { Audio.play(TY[t][1].map(function (s, i) { return [root + s, i === 7 ? 14 : 6, i, '']; }), bpm || 138, [4, 4], { dyn: 0.8 }); }
  function game() {
    var q = new URLSearchParams(location.search), beat = parseInt(q.get('beat'), 10), by = V.cleanName(q.get('by')), lv = q.get('l') === 'h' ? 'h' : 'e';
    if (beat > 0 && beat < 100) { el('gd').innerHTML = '<div class="dare"><div><b>' + (by ? esc(by) : 'A friend') + ' scored ' + beat + ' on ' + (lv === 'h' ? 'Hard' : 'Easy') + '.</b><br>Can you beat it?</div></div>'; track('challenge_open', { game: 'name_that_scale' }); } else beat = 0;
    var L, sc, cur, end, iv, lock, running = false, right;
    function best(l) { try { return parseInt(localStorage.getItem('v100-game-' + l), 10) || 0; } catch (e) { return 0; } }
    function hi() { el('gh').textContent = best('e') || best('h') ? 'Your best: Easy ' + best('e') + ', Hard ' + best('h') : 'Turn your sound on first.'; } hi();
    el('gl').innerHTML = Object.keys(TY).map(function (k) { return '<div class="card"><h3>' + TY[k][0] + '</h3><p>' + TY[k][2] + '</p><p style="margin-top:12px"><button class="btn line" type="button" data-k="' + k + '">▶ Hear it</button></p></div>'; }).join('');
    el('gl').onclick = function (e) { var b = e.target.closest('button'); if (!b || running) return; Audio.load().then(function () { if (!running) sound(b.dataset.k, 62, 100); }); };
    function next() {
      if (!running) return; lock = false; var t = L === 'e' ? pick(['major', 'major', 'major', 'nat', 'har', 'mel']) : pick(['major', 'nat', 'har', 'mel']);
      cur = { t: t, r: 57 + Math.floor(Math.random() * 13) }; el('gm').textContent = 'Listen…'; el('gm').className = 'gmsg'; sound(cur.t, cur.r);
    }
    function start(l, b) {
      L = l; sc = 0; right = 0; b.disabled = true; var old = b.textContent; b.textContent = 'Loading violin…';
      Audio.load().then(function () {
        b.disabled = false; b.textContent = old; el('gs').hidden = true; el('gh').hidden = true; el('ge').hidden = true; el('gp').hidden = false; el('gsc').textContent = 0;
        el('ga').innerHTML = (l === 'e' ? [['major', 'Major'], ['minor', 'Minor']] : Object.keys(TY).map(function (k) { return [k, TY[k][0]]; })).map(function (x) { return '<button class="btn wine" type="button" data-a="' + x[0] + '">' + x[1] + '</button>'; }).join('');
        running = true; end = Date.now() + 60000; el('gt').textContent = 60; clearInterval(iv); iv = setInterval(function () { var s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); el('gt').textContent = s; if (!s) fin(); }, 200); next(); track('game_start', { level: l });
      });
    }
    el('ga').onclick = function (e) {
      var b = e.target.closest('button'); if (!b || lock || !running) return; lock = true; Audio.stop();
      var ok = b.dataset.a === cur.t || (b.dataset.a === 'minor' && cur.t !== 'major'); sc = ok ? sc + 1 : Math.max(0, sc - 1); if (ok) right++;
      el('gsc').textContent = sc; el('gm').textContent = ok ? 'Yes! ' + TY[cur.t][0] + '.' : 'That was ' + TY[cur.t][0].toLowerCase() + '.'; el('gm').className = 'gmsg ' + (ok ? 'yes' : 'no'); setTimeout(next, ok ? 450 : 1300);
    };
    el('gr').onclick = function () { if (running && !lock) sound(cur.t, cur.r); };
    function fin() {
      running = false; clearInterval(iv); Audio.stop(); el('gp').hidden = true; el('gs').hidden = false; el('gh').hidden = false; var b = best(L), nw = sc > b; if (nw) try { localStorage.setItem('v100-game-' + L, sc); } catch (e) { } hi();
      var LN = L === 'h' ? 'Hard' : 'Easy', won = beat && L === lv && sc > beat; el('ge').hidden = false;
      el('ge').innerHTML = '<h2 class="big">' + sc + (sc === 1 ? ' point' : ' points') + '</h2><p>' + (won ? 'You beat ' + (by ? esc(by) : 'your friend') + '! ' : '') + (nw ? 'That is your new best on ' + LN + '.' : 'Your best on ' + LN + ' is ' + b + '.') + ' You named ' + right + ' correctly.</p>' + (sc ? '<div class="srow"><label>First name (optional) <input id="gn" maxlength="20" size="12" autocomplete="off"></label></div><div class="srow"><button class="btn gold" type="button" id="gc">Challenge a friend</button><button class="btn line" type="button" id="gi">Make a picture to post</button></div><div id="gx"></div>' : '');
      track('game_end', { level: L, score: sc }); if (!sc) return;
      try { el('gn').value = V.cleanName(localStorage.getItem('v100-name')); } catch (e) { }
      function url() { var n = V.cleanName(el('gn').value); return V.SITE + 'game.html?l=' + L + '&beat=' + Math.min(99, my) + (n ? '&by=' + encodeURIComponent(n) : ''); }
      var my = sc, txt = 'I got ' + my + ' on Name That Scale (' + LN + '). Can you beat me?';
      el('gc').onclick = function () { V.share(txt, url(), 'game'); };
      el('gi').onclick = function () { V.showPicture({ top: '60-second ear training', title: 'Name That Scale', sub: LN + ' level', big: my + (my === 1 ? ' point' : ' points'), line: 'Can you beat me?' }, el('gx'), txt, url()); };
    }
    el('gs').onclick = function (e) { var b = e.target.closest('button'); if (b) start(b.dataset.l, b); };
  }

  /* ----- Which scale are you? ----- each answer votes for two scales */
  var K = ['g-major', 'd-major', 'c-major', 'e-major', 'b-flat-major', 'g-harmonic-minor', 'a-melodic-minor', 'd-harmonic-minor'];
  var Q = [['It’s Saturday morning. You are…', ['Making pancakes for everyone', 0, 4], ['Already out the door', 1, 3], ['Checking things off a list', 2, 7], ['Seeing where the day goes', 6, 5]],
    ['Your violin case is…', ['Neat, with a place for everything', 2, 4], ['Covered in stickers', 1, 6], ['Full of snacks to share', 0, 6], ['A bit mysterious', 5, 7]],
    ['Pick a concert moment.', ['The loud, fast ending', 1, 3], ['The quiet part where nobody breathes', 7, 4], ['The stormy part', 5, 3], ['Everyone playing together', 0, 2]],
    ['A piece looks too hard. You…', ['Start it right now', 3, 5], ['Make a practice plan', 2, 4], ['Play it slowly until it’s beautiful', 7, 0], ['Change the fingering and make it yours', 6, 1]],
    ['Your friends would call you…', ['Kind', 0, 7], ['Funny', 1, 6], ['Calm', 4, 2], ['Intense, in a good way', 5, 3]],
    ['Choose a place to play.', ['On a big stage with bright lights', 3, 1], ['By a campfire with friends', 0, 6], ['In an old stone hall at night', 5, 7], ['At home by a sunny window', 4, 2]]];
  function which() {
    var s = [0, 0, 0, 0, 0, 0, 0, 0], i = 0, box = el('wq');
    function draw() {
      var q = Q[i]; box.innerHTML = '<p class="note">Question ' + (i + 1) + ' of ' + Q.length + '</p><h2 class="big">' + q[0] + '</h2><div class="gans one">' + q.slice(1).map(function (a, n) { return '<button class="btn line" type="button" data-n="' + n + '">' + a[0] + '</button>'; }).join('') + '</div>';
      box.querySelector('.gans').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var a = Q[i][+b.dataset.n + 1]; s[a[1]] += 3; s[a[2]] += 2; if (++i < Q.length) return draw(); var w = result(s); track('quiz_done', { result: K[w] }); location.href = 'you-are-' + K[w] + '.html'; };
    } draw();
  }
  function result(s) { return s.indexOf(Math.max.apply(null, s)); }

  /* ----- weekly video kit ----- */
  function kit() {
    var w = V.weekNow(), s = V.weekSet(w), r = V.RH[s.rhythm][0], c = CAT[s.scales[0] - 1], d = CAT[s.scales[1] - 1], u = V.SITE + 'challenge.html';
    el('kw').textContent = 'Week ' + w;
    var hooks = ['This scale looks easy. Try it with this rhythm.', 'Can you play this without stopping the bow?', 'Three levels. Which one are you?', 'Play this with me. Ready?', 'Most people rush right here.', 'One scale, 20 seconds, big difference.'], h = hooks[(w - 1) % hooks.length];
    var cap = h + '\n\nThis week’s free violin scale challenge: ' + c[1] + ' (' + c[3] + '). There’s a harder level too: ' + d[1] + ', ' + d[2].split(',')[0].toLowerCase() + '.\n\n7 days, a few minutes a day. Tag your stand partner.\n' + u + '\n\n#violin #violinpractice #violinteacher #suzukiviolin #orchestra';
    var tea = 'Teachers: here is a free weekly scale challenge you can send to your studio. This week has three levels: ' + s.scales.map(function (n) { return CAT[n - 1][1]; }).join(', ') + '. No sign-up.\n' + u;
    el('kt').innerHTML = '<div class="block"><h2>What to film</h2><ol class="mins"><li><b>0 to 3 seconds.</b> Violin up, look at the camera and say: “' + h + '”</li><li><b>3 to 13 seconds.</b> Play Scale ' + c[0] + ', ' + esc(c[1]) + ', ' + esc(c[3]) + '. One time up and down.</li><li><b>13 to 17 seconds.</b> Play the first few notes with this week’s twist: ' + r + '.</li><li><b>17 to 20 seconds.</b> Say: “Try it with me this week. It’s free at Free Violin Scales dot com.”</li></ol><p class="note">Hold the phone upright, by a window, with your bow arm in the picture.</p><a class="btn wine" href="' + V.file(c[0]) + '">Open the scale</a></div><div class="block"><h2>Caption for your video</h2><p class="cap">' + esc(cap) + '</p><button class="btn wine" type="button" id="k1">Copy caption</button></div><div class="block"><h2>Post for teacher groups</h2><p class="cap">' + esc(tea) + '</p><button class="btn wine" type="button" id="k2">Copy post</button></div>';
    el('k1').onclick = function () { V.copy(cap); }; el('k2').onclick = function () { V.copy(tea); };
  }
  return { find: find, game: game, which: which, kit: kit, Q: Q, K: K, result: result, level: level, grp: grp };
})();
