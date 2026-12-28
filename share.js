/* 100 Violin Scales: sharing, practice days, streaks, challenges, reminders. Everything stays on the visitor's device. */
var V = (function () {
  var SITE = 'https://freeviolinscales.com/', DKEY = 'v100-days';
  function el(id) { return document.getElementById(id); }
  function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function pad(n) { return ('0' + n).slice(-2); }
  function file(n) { return 'scale-' + ('00' + n).slice(-3) + '.html'; }
  function cleanName(s) { return String(s || '').replace(/[^\p{L}\p{N} .'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20); }
  function cleanTempo(s) { var n = parseInt(String(s || '').replace(/[^0-9]/g, ''), 10); return n >= 20 && n <= 300 ? n : 0; }

  /* ----- practice days ----- */
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function shift(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function days() { try { var o = JSON.parse(localStorage.getItem(DKEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function saveDays(o) { try { localStorage.setItem(DKEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function logDay(n) {
    var o = days(), k = key(new Date()), a = Array.isArray(o[k]) ? o[k] : [];
    if (a.indexOf(n) < 0) a.push(n); o[k] = a; return saveDays(o);
  }
  function streak() {
    var o = days(), d = new Date(), c = 0;
    if (!o[key(d)]) d = shift(d, -1);           /* today not done yet: the streak is still alive */
    while (o[key(d)]) { c++; d = shift(d, -1); }
    return c;
  }
  function weekDots() {
    var o = days(), t = new Date(), mon = shift(t, -((t.getDay() + 6) % 7));
    return '<div class="dots">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (l, i) {
      var d = shift(mon, i), on = o[key(d)];
      return '<span class="' + (on ? 'on' : '') + (key(d) === key(t) ? ' today' : '') + '">' + (on ? '✓' : l) + '</span>';
    }).join('') + '</div>';
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  /* ----- weekly challenge: a new one every Monday, forever ----- */
  function weekNow() { var t = new Date(); return Math.max(1, Math.floor((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2026, 11, 28)) / 6048e5) + 1); }
  function weekSet(w) {
    return { w: w, scales: [1 + (w * 5 + 21) % 22, 23 + (w * 23 + 52) % 60, 83 + (w * 7 + 1) % 18], rhythm: (w * 3) % 8 };
  }

  /* ----- sharing ----- */
  function toast(msg) {
    var t = el('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.className = 'show'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.className = ''; }, 2600);
  }
  function copy(txt) {
    function old() {
      var a = document.createElement('textarea'); a.value = txt; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove();
      toast(ok ? 'Copied. Paste it anywhere.' : 'Could not copy on this browser.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast('Copied. Paste it anywhere.'); }, old); else old();
  }
  function share(text, url, what) {
    track('share', { method: navigator.share ? 'native' : 'copy', content_type: what || 'page', item_id: url });
    if (navigator.share) navigator.share({ title: '100 Violin Scales', text: text, url: url }).catch(function (e) { if (e && e.name !== 'AbortError') copy(text + ' ' + url); });
    else copy(text + ' ' + url);
  }
  /* any element with data-share="text" shares data-url (or this page) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-share],[data-copy],[data-fb],[data-mail]'); if (!b) return;
    var url = b.dataset.url || pageUrl(), kind = b.dataset.kind || 'page';
    if (b.dataset.share !== undefined) share(b.dataset.share, url, kind);
    else if (b.dataset.copy !== undefined) { track('share', { method: 'copy_link', content_type: kind, item_id: url }); copy(b.dataset.copy || url); }
    else if (b.dataset.fb !== undefined) { track('share', { method: 'facebook', content_type: kind, item_id: url }); window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank', 'noopener,width=640,height=560'); }
    else { track('share', { method: 'email', content_type: kind, item_id: url }); location.href = 'mailto:?subject=' + encodeURIComponent('Free violin scales') + '&body=' + encodeURIComponent(b.dataset.mail + '\n\n' + url); }
  });
  function pageUrl() { var f = location.pathname.split('/').pop() || ''; return SITE + (f === 'index.html' ? '' : f); }

  /* ----- pictures to post ----- */
  function wrapText(g, txt, x, y, w, lh) {
    var line = '', words = txt.split(' ');
    words.forEach(function (wd) { var t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = t; });
    g.fillText(line, x, y); return y + lh;
  }
  function picture(o, done) {
    var c = document.createElement('canvas'); c.width = c.height = 1080; var g = c.getContext('2d');
    function draw(img) {
      var bg = g.createLinearGradient(0, 0, 700, 1080); bg.addColorStop(0, '#6b1c2e'); bg.addColorStop(1, '#4f1220');
      g.fillStyle = bg; g.fillRect(0, 0, 1080, 1080); g.strokeStyle = '#b88a3b'; g.lineWidth = 6; g.strokeRect(36, 36, 1008, 1008);
      g.textAlign = 'center'; g.fillStyle = '#e9d6ad'; g.font = '600 34px "Fira Sans",sans-serif'; g.fillText(o.top.toUpperCase(), 540, 130);
      g.fillStyle = '#fff'; g.font = '700 82px "Crimson Text",Georgia,serif'; var y = wrapText(g, o.title, 540, 240, 900, 84);
      g.fillStyle = '#e9d6ad'; g.font = 'italic 42px "Crimson Text",Georgia,serif'; y = wrapText(g, o.sub, 540, y - 14, 900, 50);
      if (img) {
        var w = 900, h = Math.min(330, w * img.height / img.width), iw = h * img.width / img.height;
        g.fillStyle = '#fff'; g.fillRect(70, y - 10, 940, h + 40); g.drawImage(img, 540 - iw / 2, y + 10, iw, h); y += h + 60;
      } else y += 60;
      g.fillStyle = '#fff'; g.font = '700 104px "Fira Sans",sans-serif'; g.fillText(o.big, 540, Math.max(y + 90, 830));
      g.fillStyle = '#e9d6ad'; g.font = '500 38px "Fira Sans",sans-serif'; g.fillText(o.line, 540, Math.max(y + 150, 892));
      g.fillStyle = '#fff'; g.font = '600 38px "Fira Sans",sans-serif'; g.fillText('FreeViolinScales.com', 540, 1000);
      c.toBlob(function (b) { if (b) done(b); else toast('Could not make the picture on this browser.'); }, 'image/png');
    }
    var ready = document.fonts && document.fonts.load ? Promise.all(['700 82px "Crimson Text"', 'italic 42px "Crimson Text"', '700 104px "Fira Sans"', '600 34px "Fira Sans"', '500 38px "Fira Sans"'].map(function (f) { return document.fonts.load(f); })).catch(function () { }) : Promise.resolve();
    ready.then(function () {
      if (!o.img) return draw(null);
      var im = new Image(); im.onload = function () { draw(im); }; im.onerror = function () { draw(null); }; im.src = o.img;
    });
  }
  /* shows the picture first, so the share button has a fresh tap (phones require one) */
  function showPicture(o, box, text, url) {
    box.innerHTML = '<p class="note">Making your picture…</p>';
    picture(o, function (blob) {
      var u = URL.createObjectURL(blob), f = null; try { f = new File([blob], 'violin-scales.png', { type: 'image/png' }); } catch (e) { }
      var can = f && navigator.canShare && navigator.canShare({ files: [f] });
      box.innerHTML = '<img class="pic" alt="Your picture to share" src="' + u + '"><div class="srow">' + (can ? '<button class="btn wine" type="button">Share picture</button>' : '') + '<a class="btn line" download="violin-scales.png" href="' + u + '">Save picture</a></div>';
      if (can) box.querySelector('button').onclick = function () { track('share', { method: 'picture', content_type: 'picture' }); navigator.share({ files: [f], text: text + ' ' + url }).catch(function () { }); };
      track('picture_made', {});
    });
  }

  /* ----- scale page ----- */
  function scalePage(n) {
    var h = document.querySelector('.shead h1').textContent.trim(), bow = document.querySelector('.shead .right b').textContent.trim();
    var pl = document.querySelector('.player'), meter = JSON.parse(pl.dataset.meter), unit = meter[1] === 8 ? '♩. = ' : '♩ = ', url = SITE + file(n);
    var q = new URLSearchParams(location.search), beat = cleanTempo(q.get('beat')), by = cleanName(q.get('by'));
    if (beat) {
      var b = document.createElement('div'); b.className = 'dare no-print';
      b.innerHTML = '<div><b>' + (by ? esc(by) : 'A friend') + ' played this scale at ' + unit + beat + '.</b><br>Can you match it?</div><button class="btn gold" type="button">Try it at ' + beat + '</button>';
      document.querySelector('.shead').after(b);
      b.querySelector('button').onclick = function () {
        var r = pl.querySelector('input[type=range]'); if (beat > +r.max) r.max = beat; r.value = beat; r.dispatchEvent(new Event('input'));
        pl.scrollIntoView({ behavior: 'smooth', block: 'center' }); track('challenge_accept', { scale: n, tempo: beat });
      };
      track('challenge_open', { scale: n, tempo: beat });
    }
    var pd = el('pday');
    function paint() {
      var done = (days()[key(new Date())] || []).indexOf(n) >= 0, s = streak();
      pd.innerHTML = '<div><b>' + (s ? plural(s, 'day') + ' in a row' : 'Start a streak today') + '</b>' + weekDots() + '</div>' +
        '<button class="btn ' + (done ? 'line' : 'wine') + '" type="button"' + (done ? ' disabled' : '') + '>' + (done ? '✓ Practiced today' : 'I practiced this today') + '</button>';
      pd.querySelector('button').onclick = function () { if (!logDay(n)) return toast('This browser is not letting the site save.'); track('practice_day', { scale: n, streak: streak() }); paint(); toast('Nice work. ' + plural(streak(), 'day') + ' in a row.'); };
    }
    paint();
    document.querySelectorAll('.days input').forEach(function (i) { i.addEventListener('change', function () { if (cleanTempo(i.value)) { logDay(n); paint(); } }); });
    function best() { return Math.max.apply(null, [0].concat(Store.get(n).log.map(cleanTempo))); }
    var t = el('dT'), nm = el('dN'), out = el('dOut');
    try { nm.value = cleanName(localStorage.getItem('v100-name')); } catch (e) { }
    if (best()) t.value = best();
    document.querySelectorAll('.days input').forEach(function (i) { i.addEventListener('change', function () { if (best()) t.value = best(); }); });
    function vals() {
      var v = cleanTempo(t.value), m = cleanName(nm.value); if (!v) { toast('Type your tempo first.'); t.focus(); return null; }
      try { localStorage.setItem('v100-name', m); } catch (e) { }
      return { t: v, n: m, url: url + '?beat=' + v + (m ? '&by=' + encodeURIComponent(m) : '') };
    }
    el('dGo').onclick = function () { var v = vals(); if (v) share('I played ' + h + ' (' + bow + ') at ' + v.t + '. Can you match it?', v.url, 'challenge'); };
    el('dPic').onclick = function () {
      var v = vals(); if (!v) return;
      var im = document.querySelector('.notation img');
      showPicture({ top: 'Scale ' + n + ' of 100', title: h, sub: bow, img: im && im.getAttribute('src'), big: unit + v.t, line: (v.n ? 'Played by ' + v.n + '. ' : '') + 'Can you match it?' }, out, 'Can you match my scale?', v.url);
    };
  }

  /* ----- weekly challenge page ----- */
  var RH = [['Long-short', 'The short note makes the next finger drop fast.'], ['Short-long', 'Snap the finger down on the short note, relax on the long one.'], ['Gallop', 'One eighth and two sixteenths. Keep the sixteenths even.'], ['Reverse gallop', 'Two sixteenths and an eighth. Land right on the beat.'], ['Triplets', 'Three even notes per beat.'], ['Sixteenths', 'Four even notes per beat.'], ['Quarter and two eighths', 'A long note to listen for pitch, then two quick ones.'], ['Syncopation', 'Short, long, short. Keep the bow even on the long note.']];
  var LV = [['Level 1', '1st position'], ['Level 2', '2nd to 5th position'], ['Level 3', 'Shifting']];
  function challenge() {
    var now = weekNow(), q = parseInt(new URLSearchParams(location.search).get('w'), 10), w = q >= 1 && q <= now ? q : now, s = weekSet(w), r = RH[s.rhythm];
    el('wk').textContent = 'Week ' + w;
    var mon = new Date(2026, 11, 28 + (w - 1) * 7), sun = shift(mon, 6), f = { month: 'long', day: 'numeric' };
    el('wd').textContent = mon.toLocaleDateString('en-US', f) + ' to ' + sun.toLocaleDateString('en-US', f) + (w === now ? '. A new challenge starts every Monday.' : '.');
    if (w !== now) el('old').innerHTML = '<div class="dare"><div><b>This is an earlier challenge.</b><br>It still works, and there is a newer one.</div><a class="btn gold" href="challenge.html">See this week</a></div>';
    el('lv').innerHTML = s.scales.map(function (n, i) {
      var c = CAT[n - 1];
      return '<div class="card"><div class="kicker">' + LV[i][0] + ' · ' + LV[i][1] + '</div><h3>Scale ' + n + ': ' + esc(c[1]) + '</h3><p>' + esc(c[3]) + '<br>Goal ' + esc(c[4]) + '</p><p style="margin-top:12px"><a class="btn wine" href="' + file(n) + '">Practice this one</a></p></div>';
    }).join('');
    el('tw').innerHTML = '<b>This week’s twist: ' + r[0] + '.</b> ' + r[1] + ' <a href="rhythms.html">Hear the rhythm</a>';
    var plan = ['Listen to the play-along. Then play slowly with separate bows.', 'Do the right-hand warm-up on the open string, then add the written bowing.', 'Turn on the drone and make every note ring.', 'Play the scale with this week’s twist rhythm, separate bows.', 'Climb the metronome. Two clean runs, then four clicks faster.', 'Play the second exercise on the scale page, then the scale again.', 'Play it for someone, write down your best tempo and send a challenge to a friend.'];
    var k = 'v100-week-' + w, st = []; try { st = JSON.parse(localStorage.getItem(k) || '[]') || []; } catch (e) { }
    if (!Array.isArray(st)) st = [];
    el('pl').innerHTML = plan.map(function (p, i) { return '<label><input type="checkbox"' + (st[i] ? ' checked' : '') + '><span><b>Day ' + (i + 1) + '.</b> ' + p + '</span></label>'; }).join('');
    function fin() {
      var c = [].slice.call(document.querySelectorAll('#pl input')).map(function (x) { return x.checked; }), d = c.filter(Boolean).length;
      el('pc').textContent = d + ' of 7 days done'; el('fin').hidden = d < 7; return c;
    }
    document.querySelectorAll('#pl input').forEach(function (x) { x.onchange = function () { var c = fin(); try { localStorage.setItem(k, JSON.stringify(c)); } catch (e) { } if (x.checked) { logDay(0); track('week_day_done', { week: w }); } }; });
    fin();
    var u = SITE + 'challenge.html?w=' + w;
    el('sh').onclick = function () { share('I’m doing the Week ' + w + ' violin scale challenge. Three levels, 7 days, free. Join me:', u, 'weekly'); };
    el('stu').onclick = function () { share('Studio challenge this week! Pick your level: ' + s.scales.map(function (n, i) { return LV[i][0] + ' is ' + CAT[n - 1][1] + ' (' + CAT[n - 1][3] + ')'; }).join('; ') + '. Check off all 7 days:', u, 'weekly_studio'); };
    el('fp').onclick = function () { showPicture({ top: 'Weekly scale challenge', title: 'Week ' + w + ' Complete', sub: 'Twist rhythm: ' + r[0], big: '7 of 7 days', line: 'Three levels. New every Monday.' }, el('fo'), 'I finished the Week ' + w + ' scale challenge!', SITE + 'challenge.html'); };
  }
  function weekCard(box) {
    var s = weekSet(weekNow());
    box.innerHTML = '<div><div class="kicker">This week’s challenge</div><b>Week ' + s.w + ': three levels, 7 days</b><div style="opacity:.8">' + s.scales.map(function (n) { return esc(CAT[n - 1][1]); }).join(' · ') + '</div></div><a class="btn wine" href="challenge.html">Join the challenge</a>';
  }
  function welcome(box) {
    var o = days(), k = Object.keys(o).sort(); if (!k.length) return;
    var last = 0; for (var i = k.length - 1; i >= 0 && !last; i--) last = (o[k[i]] || []).filter(function (n) { return n > 0 && n <= 100; }).slice(-1)[0] || 0;
    var s = streak();
    box.innerHTML = '<div class="pday"><div><b>Welcome back. ' + (s ? plural(s, 'day') + ' in a row' : plural(k.length, 'practice day') + ' so far') + '</b>' + weekDots() + '</div>' + (last ? '<a class="btn wine" href="' + file(last) + '">Go to Scale ' + last + '</a>' : '<a class="btn wine" href="tracker.html">My Tracker</a>') + '</div>';
  }

  /* ----- tracker extras ----- */
  function trackerExtras() {
    var o = days(), all = Store.all(), tot = Object.keys(o).length, s = streak(), seen = {};
    Object.keys(o).forEach(function (k) { (o[k] || []).forEach(function (n) { if (n > 0) seen[n] = 1; }); });
    var mast = 0; Object.keys(all).forEach(function (n) { var r = all[n] || {}; if ((r.log || []).some(cleanTempo) || (r.checks || []).some(Boolean)) seen[n] = 1; if ((r.checks || []).length === 5 && r.checks.every(Boolean)) mast++; });
    var ns = Object.keys(seen).map(Number), cnt = ns.length;
    function any(a, b) { return ns.some(function (n) { return n >= a && n <= b; }); }
    el('stat').innerHTML = [[s, 'day streak'], [tot, tot === 1 ? 'practice day' : 'practice days'], [cnt, cnt === 1 ? 'scale practiced' : 'scales practiced'], [mast, 'mastered']].map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
    el('dots').innerHTML = weekDots();
    var B = [['First day', 'Log one practice day', tot >= 1], ['One week strong', '7 days in a row', s >= 7], ['Habit built', '30 practice days', tot >= 30], ['Hundred days', '100 practice days', tot >= 100], ['Ten scales', 'Practice 10 scales', cnt >= 10], ['Halfway', 'Practice 50 scales', cnt >= 50], ['All 100', 'Practice every scale', cnt >= 100], ['2nd position', 'Play a 2nd position scale', any(23, 36)], ['3rd position', 'Play a 3rd position scale', any(37, 52)], ['High up', 'Play in 4th or 5th position', any(53, 82)], ['Shifter', 'Play a shifting scale', any(83, 100)], ['Ten mastered', 'All five checks on 10 scales', mast >= 10]];
    var had = {}; try { had = JSON.parse(localStorage.getItem('v100-badges') || '{}') || {}; } catch (e) { }
    B.forEach(function (b) { if (b[2]) had[b[0]] = 1; }); try { localStorage.setItem('v100-badges', JSON.stringify(had)); } catch (e) { }
    el('badges').innerHTML = B.map(function (b) { return '<div class="badge' + (had[b[0]] ? ' on' : '') + '"><b>' + (had[b[0]] ? '★ ' : '') + b[0] + '</b><span>' + b[1] + '</span></div>'; }).join('');
    el('pp').onclick = function () { showPicture({ top: 'My violin practice', title: '100 Violin Scales', sub: plural(tot, 'practice day') + ', ' + mast + ' mastered', big: cnt + ' of 100', line: s > 1 ? s + ' days in a row' : 'scales practiced so far' }, el('ppo'), 'My violin scale progress:', SITE); };
    el('bk').onclick = function () { var d = { v: 1, t: Store.all(), d: days() }; copy('V100:' + btoa(unescape(encodeURIComponent(JSON.stringify(d))))); };
    el('rs').onclick = function () {
      try {
        var d = JSON.parse(decodeURIComponent(escape(atob(el('code').value.trim().replace(/^V100:/, ''))))), T = Store.all(), D = days(), ok = function (x) { return x && typeof x === 'object' && !Array.isArray(x); };
        if (d.v !== 1 || !ok(d.t) || !ok(d.d)) throw 0;
        Object.keys(d.t).forEach(function (n) {
          var r = d.t[n], m = T[n]; if (!(+n >= 1 && +n <= 100) || !r || !Array.isArray(r.log) || !Array.isArray(r.checks)) return;
          T[n] = { log: [0, 1, 2, 3, 4, 5, 6].map(function (i) { return String(Math.max(cleanTempo(r.log[i]), m ? cleanTempo(m.log[i]) : 0) || ''); }), checks: [0, 1, 2, 3, 4].map(function (i) { return !!(r.checks[i] || (m && m.checks[i])); }) };
        });
        Object.keys(d.d).forEach(function (k) { if (!/^\d{4}-\d\d-\d\d$/.test(k) || !Array.isArray(d.d[k])) return; D[k] = (D[k] || []).concat(d.d[k].map(Number).filter(function (n) { return n >= 0 && n <= 100; })).filter(function (x, i, a) { return a.indexOf(x) === i; }); });
        localStorage.setItem(Store.key, JSON.stringify(T)); saveDays(D); location.reload();
      } catch (e) { toast('That code did not work. Copy the whole code and try again.'); }
    };
  }

  /* ----- arpeggio pages: count today as a practice day ----- */
  function practiceBox() {
    var box = el('pday'); function paint() {
      var done = days()[key(new Date())], s = streak();
      box.innerHTML = '<div><b>' + (s ? plural(s, 'day') + ' in a row' : 'Start a streak today') + '</b>' + weekDots() + '</div><button class="btn ' + (done ? 'line' : 'wine') + '" type="button"' + (done ? ' disabled' : '') + '>' + (done ? '✓ Practiced today' : 'I practiced today') + '</button>';
      box.querySelector('button').onclick = function () { if (!logDay(0)) return toast('This browser is not letting the site save.'); track('practice_day', { scale: 0, streak: streak() }); paint(); };
    } paint();
  }

  /* ----- Monday email. Paste the Apps Script web app address between the quotes to turn the form on. ----- */
  var EMAIL_URL = '';
  function signup(box) {
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(EMAIL_URL)) return;
    box.className = 'signup card'; box.innerHTML = '<div class="kicker">Every Monday</div><h3>Get the new challenge by email</h3><p>One short email a week. Leave any time. Under 13? Ask a parent to sign up.</p><form class="srow"><label>Email <input type="email" name="email" required maxlength="120" autocomplete="email"></label><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px"><button class="btn wine">Sign me up</button></form>';
    var f = box.querySelector('form'); f.onsubmit = function (e) {
      e.preventDefault(); var b = f.querySelector('button'); b.disabled = true;
      fetch(EMAIL_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ action: 'join', email: f.email.value.trim(), website: f.website.value }) }).then(function () { track('email_signup', {}); f.outerHTML = '<p><b>Almost done.</b> Check your email and tap the button to confirm.</p>'; }, function () { b.disabled = false; toast('That did not go through. Please try again.'); });
    };
  }
  document.querySelectorAll('.signup').forEach(signup);

  /* ----- calendar reminder ----- */
  function reminder(box) {
    box.innerHTML = '<div class="kicker">Never forget</div><h3>Put scale practice on your calendar</h3><p>Pick a time. Your phone or computer reminds you, with a link to the scale of the day.</p><div class="srow"><label>Time <input type="time" value="16:30"></label><label>Days <select><option value="MO,TU,WE,TH,FR,SA,SU">Every day</option><option value="MO,TU,WE,TH,FR">Weekdays</option><option value="MO,WE,FR">Mon, Wed, Fri</option></select></label></div><div class="srow"><button class="btn wine" type="button">Add to my calendar</button><button class="btn line" type="button">Google Calendar</button></div>';
    function data() {
      var tm = (box.querySelector('input').value || '16:30').split(':'), by = box.querySelector('select').value, codes = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], d = shift(new Date(), 0);
      d.setHours(+tm[0], +tm[1], 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1);
      while (by.split(',').indexOf(codes[d.getDay()]) < 0) d.setDate(d.getDate() + 1);
      function f(x) { return x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()) + 'T' + pad(x.getHours()) + pad(x.getMinutes()) + '00'; }
      return { a: f(d), b: f(new Date(d.getTime() + 12e5)), r: 'RRULE:FREQ=WEEKLY;BYDAY=' + by };
    }
    var bt = box.querySelectorAll('button'), T = 'Violin scales', DD = 'Today\'s scale: ' + SITE + '#sotd';
    bt[0].onclick = function () {
      var x = data(), s = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FreeViolinScales.com//EN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@freeviolinscales.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + x.a, 'DTEND:' + x.b, x.r, 'SUMMARY:' + T, 'DESCRIPTION:' + DD, 'URL:' + SITE + '#sotd', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + T, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/calendar' })); a.download = 'violin-scales.ics'; document.body.appendChild(a); a.click(); a.remove(); track('reminder_added', { method: 'ics' }); toast('Open the file to add it.');
    };
    bt[1].onclick = function () { var x = data(); track('reminder_added', { method: 'google' }); window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(T) + '&dates=' + x.a + '/' + x.b + '&recur=' + encodeURIComponent(x.r) + '&details=' + encodeURIComponent(DD), '_blank', 'noopener'); };
  }
  document.querySelectorAll('.reminder').forEach(reminder);
  return { SITE: SITE, el: el, esc: esc, file: file, share: share, copy: copy, toast: toast, scalePage: scalePage, challenge: challenge, weekCard: weekCard, welcome: welcome, trackerExtras: trackerExtras, weekNow: weekNow, weekSet: weekSet, RH: RH, practiceBox: practiceBox, showPicture: showPicture, days: days, cleanName: cleanName };
})();
