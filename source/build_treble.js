/* Builds the all-instrument pages. Run from the repo root: node source/build_treble.js
   Uses the live 404 page as the page shell. Safe to run again: every patch is wrapped in markers. */
const fs = require('fs'), path = require('path'), T = require(path.resolve('treble.js'));
const SITE = 'https://freeviolinscales.com/', rd = f => fs.readFileSync(f, 'utf8'), wr = (f, t) => fs.writeFileSync(f, t);
const E = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const TAG = 'bumblepickleb-20', amz = q => `https://www.amazon.com/s?k=${encodeURIComponent(q).replace(/%20/g, '+')}&amp;tag=${TAG}`;

/* ---------- menu link on every page ---------- */
const LINK = '<a href="treble-clef-scales.html">All Instruments</a>';
for (const f of fs.readdirSync('.').filter(f => f.endsWith('.html'))) {
  let t = rd(f); if (t.includes('<nav class="nav">') && !t.includes(LINK)) { t = t.replace(/(<nav class="nav"><a href="index\.html"[^>]*>Scales<\/a>)/, '$1' + LINK); wr(f, t); }
}

/* ---------- shell ---------- */
const shell = rd('404.html');
function page(fn, title, desc, body, call, og, ld) {
  let t = shell.replace(/<!--og:start-->[\s\S]*?<!--og:end-->/, '').replace(/<meta name="robots"[^>]*>/, '').replace(/<base [^>]*>/, '');
  t = t.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${E(title)}</title>`).replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${E(desc)}">`);
  const o = `<!--og:start--><link rel="canonical" href="${SITE}${fn}"><meta property="og:type" content="website"><meta property="og:site_name" content="Free Violin Scales"><meta property="og:title" content="${E(title)}"><meta property="og:description" content="${E(desc)}"><meta property="og:url" content="${SITE}${fn}"><meta property="og:image" content="${SITE}og/${og}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="img/icon-192.png"><meta name="theme-color" content="#6b1c2e">${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}<!--og:end-->`;
  t = t.replace('</head>', () => o + '</head>').replace(/<main>[\s\S]*<\/main>/, () => `<main>${body}</main>`);
  t = t.replace(/<script src="app\.js"><\/script>[\s\S]*?<\/body>/, () => `<script src="app.js"></script><script src="share.js"></script><script src="treble.js"></script><script>${call}</script>\n</body>`);
  t = t.replace(LINK, LINK.replace('">', '" class="on">'));
  wr(fn, t);
}
const sec = (k, h, intro, inner, soft, tag = 'h2') => `<section${soft ? ' style="background:var(--soft)"' : ''}><div class="wrap"><div class="kicker">${k}</div><${tag} class="${tag === 'h1' ? 'page' : 'sec'}">${h}</${tag}><div class="rule"></div>${intro ? `<p class="intro">${intro}</p>` : ''}${inner}</div></section>`;
const share = (txt, kind, subj) => `<div class="srow"><button class="btn wine" type="button" data-share="${E(txt)}" data-kind="${kind}">Share</button><button class="btn line" type="button" data-copy="" data-kind="${kind}">Copy link</button><button class="btn line" type="button" data-fb="" data-kind="${kind}">Facebook</button><button class="btn line" type="button" data-mail="${E(txt)}" data-subject="${E(subj)}" data-kind="${kind}">Email</button></div>`;
const card = (h, p, u, b) => `<div class="card"><h3>${h}</h3><p>${p}</p><p style="margin-top:12px"><a class="btn wine" href="${u}">${b}</a></p></div>`;
const faq = list => list.map(([q, a]) => `<details class="block tq"><summary>${q}</summary><p>${a}</p></details>`).join('');

/* ---------- instruments with their own page ---------- */
const P = [
 ['flute', 'flute-scales.html', 'Flute', 'The flute reads and sounds at concert pitch, so the note on the page is the note everyone hears.', 'Keep the air moving through the whole scale. Low notes like a slower, warmer stream. High notes like a smaller, faster one. Aim for the same tone color from the bottom note to the top.', [['Flute swab and cleaning rod', 'flute cleaning swab rod', 'Dry the inside after every session.']]],
 ['oboe', 'oboe-scales.html', 'Oboe', 'The oboe reads and sounds at concert pitch.', 'Start each scale with a steady column of air before you think about fingers. Watch the change between the half hole and the octave keys, and keep the reed opening relaxed.', [['Oboe reeds', 'oboe reeds medium', 'A fresh reed makes scales far easier to tune.']]],
 ['clarinet', 'clarinet-scales.html', 'Clarinet', 'The B♭ clarinet sounds a whole step lower than written. When you read C, the piano hears B♭.', 'Crossing the break, from A or B♭ in the staff up to B, is where most clarinet scales stumble. Practice just those two notes back and forth, keep the right hand down when you can, and keep the air going.', [['Clarinet reeds', 'B flat clarinet reeds', 'Rotate a few so one is always ready.']]],
 ['alto-sax', 'alto-saxophone-scales.html', 'Alto Saxophone', 'The alto saxophone is in E♭. It sounds a major sixth lower than written, so your C is a concert E♭.', 'Keep your mouth shape the same when the octave key goes down. If the upper octave jumps out or goes sharp, use the same warm air you use for the low notes.', [['Alto sax reeds', 'alto saxophone reeds', 'Keep a few in rotation.']]],
 ['tenor-sax', 'tenor-saxophone-scales.html', 'Tenor Saxophone', 'The tenor saxophone is in B♭. It sounds an octave and a whole step lower than written, so your C is a concert B♭.', 'Fill the horn. Low notes need relaxed, steady air, and the scale should sound just as full going up as it does coming down.', [['Tenor sax reeds', 'tenor saxophone reeds', 'Keep a few in rotation.']]],
 ['trumpet', 'trumpet-scales.html', 'Trumpet', 'The B♭ trumpet sounds a whole step lower than written. Your C is a concert B♭. The valves are printed under every note.', 'Blow through the scale as if it were one long note, and let the valves do the rest. Press them quickly and all the way, even when the tempo is slow. Rest as much as you play.', [['Valve oil', 'trumpet valve oil', 'Fast, clean scales start with quick valves.']]],
 ['french-horn', 'french-horn-scales.html', 'French Horn', 'The horn in F sounds a perfect fifth lower than written. Your C is a concert F.', 'Sing the scale first. Notes on the horn sit close together, so hearing each pitch before you play it is half the work. Start in the middle and grow outward.', [['Rotor oil', 'french horn rotor oil', 'Keeps slurs smooth and valves quiet.']]],
 ['recorder', 'recorder-scales.html', 'Recorder', 'These are for soprano (descant) recorder. It sounds an octave higher than written.', 'Use gentle air, like fogging a window. Say “doo” to start each note, and cover the holes with the soft pads of your fingers.', [['Soprano recorder', 'soprano recorder baroque fingering', 'A spare is handy for a classroom or a family.']]],
 ['guitar', 'guitar-scales-treble-clef.html', 'Guitar', 'Guitar is written in treble clef and sounds an octave lower than written. These scales are for players who want to read notes, not only tab.', 'Say the note names out loud as you play. Pick one position on the neck and stay in it, then play the same scale in another position and listen for the difference.', [['Clip-on tuner', 'clip on guitar tuner', 'Tune before every session.']]],
 ['mandolin', 'mandolin-scales.html', 'Mandolin', 'The mandolin is tuned like a violin, G D A E, and sounds as written.', 'Alternate down and up strokes on every note. Because the tuning matches the violin, every violin scale on this site is also a mandolin scale.', [['Mandolin picks', 'mandolin picks', 'Try a few thicknesses. The tone changes a lot.']]],
 ['piano', 'piano-right-hand-scales.html', 'Piano Right Hand', 'These are right-hand scales in treble clef. The piano is a concert pitch instrument, so it sounds as written.', 'Keep the wrist loose and pass the thumb under early, before you need it. Play slowly enough that every note has the same weight.', [['Digital metronome', 'digital metronome', 'A real one keeps your phone out of the way.']]],
 ['bells', 'bells-glockenspiel-scales.html', 'Bells and Glockenspiel', 'Orchestra bells sound two octaves higher than written.', 'Alternate hands on every note and strike the center of the bar. Let each note ring into the next.', [['Bell mallets', 'glockenspiel mallets', 'Harder heads give a brighter sound.']]],
 ['voice', 'vocal-scales-treble-clef.html', 'Treble Voice', 'For sopranos, altos and any singer who reads treble clef. Use it for warm-ups and sight-singing.', 'Start in the middle of your voice and move up or down by a half step. Sing on “ah,” then on the note names or solfege. Stop if anything feels tight.', [['Pitch pipe', 'chromatic pitch pipe', 'Find your starting note anywhere.']]]
];
const MAJ = [0, 7, 5, 2, 10, 9, 3, 4, 8, 11, 1, 6];
const ALSO = [['violin', 'index.html', 'Violin']].concat(P.map(p => [p[0], p[1], p[2]]));
const others = id => '<div class="tlinks">' + ALSO.filter(a => a[0] !== id).map(a => `<a href="${a[1]}">${a[2]}</a>`).join('') + '</div>';

for (const [id, fn, name, pitch, tip, gear] of P) {
  const I = T.inst(id), low = name === 'French Horn' ? 'French horn' : name.toLowerCase(), con = T.keyName(10 - I.t, 'major');
  const grid = '<div class="tgrid">' + MAJ.map(pc => { const s = T.build(I, pc, 'major', 1); return `<div class="card"><h3>${s.name}</h3>${T.svg(s, { width: 400, max: 2, valves: I.valves })}<p class="tnotes">${T.names(s)}</p><button class="btn line no-print" type="button" data-pc="${pc}">Play this one</button></div>`; }).join('') + '</div>';
  const q = [[`What scale should I learn first on ${low}?`, `C major is the easiest to read because it has no sharps or flats. ${con !== 'C' && T.mod(I.t, 12) ? `If you play in a band, learn ${con} major early too, because that is what you read when the director asks for concert B♭.` : 'G major and F major come next, with one sharp and one flat.'}`],
    [`What is a concert B♭ scale on ${low}?`, `You play ${con} major: ${T.names(T.build(I, 10 - I.t, 'major', 1))}. ${T.mod(I.t, 12) ? 'You read a different key from the piano, but you sound the same notes.' : 'You read the same key that you sound.'}`],
    ['How often should I practice scales?', 'A few minutes every day helps more than one long session. Pick one key, play it slowly and cleanly, then nudge the tempo up. Tap “faster each time” above and the site does the nudging.']];
  page(fn, `${name} Scales: All 12 Major Scales, Free Sheet Music and Play-Along`, `Free ${low} scales in treble clef. All 12 major scales written out, plus minor, blues, pentatonic and chromatic, with play-along audio and a metronome. No sign-up.`,
    sec('Free treble clef scales', `${name} Scales`, pitch, '<div id="tool"></div><div id="pday" class="pday no-print"></div>', false, 'h1') +
    sec('Written out', `All 12 major scales for ${low}`, `In order from no sharps or flats to the most.${I.valves ? ' Valves are under each note.' : ''}`, grid, true) +
    sec('Sound better today', 'One thing to work on', '', `<div class="focus"><p>${tip}</p></div>${id === 'mandolin' ? '<div class="srow"><a class="btn wine" href="index.html">See the 100 violin scales</a></div>' : ''}`) +
    sec('Better with friends', 'Play it with someone', 'Send one link. A clarinet, a violin and a trumpet each see their own part, and it all sounds like one scale.', `<div class="srow"><a class="btn gold" href="play-together.html?k=${T.mod(I.t + T.mod(10 - I.t, 12), 12)}&amp;p=${id}.${id === 'violin' ? 'flute' : 'violin'}">Play together</a><a class="btn line" href="note-race.html">Try the note race</a></div><h3 class="tsh">Know another ${id === 'voice' ? 'singer' : low + ' player'}?</h3>${share(`Free ${low} scales with sheet music and play-along audio`, 'instrument', `Free ${low} scales`)}`, true) +
    sec('Questions', 'Quick answers', '', faq(q)) +
    sec('Helpful, never required', `Gear for ${low} practice`, '', `<div class="gmini">${gear.concat([['Folding music stand', 'folding music stand', 'Eyes up, shoulders down.']]).map(g => `<div class="gitem"><h3>${g[0]}</h3><p>${g[2]}</p><a class="btn line" href="${amz(g[1])}" target="_blank" rel="sponsored noopener">See on Amazon</a></div>`).join('')}</div><p class="adnote">As an Amazon Associate I earn from qualifying purchases. These are affiliate links and cost you nothing extra.</p>`, true) +
    sec('Every treble clef instrument', 'What do your friends play?', '', others(id)),
    `T.tool(V.el('tool'),'${id}');V.practiceBox();`, 'tr-' + id,
    { '@context': 'https://schema.org', '@type': 'LearningResource', name: `${name} Scales`, url: SITE + fn, isAccessibleForFree: true, learningResourceType: 'Sheet music', inLanguage: 'en', teaches: `Major, minor, blues, pentatonic and chromatic scales for ${low}` });
}

/* ---------- hub ---------- */
page('treble-clef-scales.html', 'Treble Clef Scales for Every Instrument: Free Sheet Music + Play-Along', 'Free treble clef scales for flute, clarinet, sax, trumpet, horn, oboe, violin, guitar, piano and voice. Pick your instrument and key, see the notes and play along.',
  sec('Free for every musician', 'Treble Clef Scales', 'Pick your instrument, pick a key and play along. Seventeen instruments, nine kinds of scale, every key.', '<div id="tool"></div><div id="pday" class="pday no-print"></div>', false, 'h1') +
  sec('Better with friends', 'Do something with it', '', '<div class="cards3">' + card('Play together', 'Everyone gets the same scale in their own key, from one link.', 'play-together.html', 'Start a group') + card('Note race', 'How many treble clef notes can you name in 60 seconds?', 'note-race.html', 'Race') + card('Name That Scale', 'Major or minor? Train your ear in one minute.', 'game.html', 'Listen') + card('Drones', 'Hold one note and tune every scale step against it.', 'drone.html', 'Open') + '</div>', true) +
  sec('Go to your page', 'Scales by instrument', 'Each page has all 12 major scales written out and ready to print.', others('')) +
  sec('Pass it on', 'Know a musician who would use this?', 'It is free, with no sign-up. Send it to your section, your band or your choir.', share('Free treble clef scales for every instrument, with play-along audio', 'hub', 'Free scales for your instrument'), true),
  "T.tool(V.el('tool'));V.practiceBox();", 'tr-hub');

/* ---------- play together, with the transposition chart ---------- */
const COL = [['C', 0, 'Flute, oboe, violin, piano, voice'], ['B♭', -2, 'Clarinet, trumpet, tenor sax, soprano sax'], ['E♭', -9, 'Alto sax, bari sax'], ['F', -7, 'French horn']];
const chart = '<div class="tscroll"><table class="t tchart"><tr><th>CONCERT KEY</th>' + COL.slice(1).map(c => `<th>${c[0]} INSTRUMENTS</th>`).join('') + '</tr><tr class="who"><td>' + COL[0][2] + '</td>' + COL.slice(1).map(c => `<td>${c[2]}</td>`).join('') + '</tr>' + [10, 3, 5, 0, 8, 7, 1, 2, 6, 9, 11, 4].map(pc => `<tr><td><b>${T.keyName(pc, 'major')}</b></td>` + COL.slice(1).map(c => `<td>${T.keyName(pc - c[1], 'major')}</td>`).join('') + '</tr>').join('') + '</table></div>';
page('play-together.html', 'Play Scales Together: Every Instrument in the Right Key + Transposition Chart', 'Pick a concert key and see the same scale for flute, clarinet, sax, trumpet, horn, violin and more, each in its own key. Free band warm-up you can send with one link.',
  sec('Band, orchestra, worship team, kitchen table', 'Play Together', 'Pick a key. Everyone sees their own part, and it all sounds like one scale.', '<div id="band"></div>', false, 'h1') +
  sec('Keep this handy', 'Concert pitch transposition chart', 'Find the concert key on the left. Read across to see the key you play.', chart, true) +
  sec('Try it', 'Four ways to use it', '', '<div class="cards3"><div class="card"><h3>Rehearsal opener</h3><p>Text the link the night before. Everyone arrives warmed up in the same key.</p></div><div class="card"><h3>Pass the scale</h3><p>Each player takes one note and passes it on. Speed up until somebody laughs.</p></div><div class="card"><h3>Round</h3><p>Start one instrument, then bring the next one in two notes later. You will hear thirds.</p></div><div class="card"><h3>Mixed family night</h3><p>Violin, trumpet and piano in one living room, with no math about keys.</p></div></div>') +
  sec('Questions', 'Quick answers', '', faq([['What does concert pitch mean?', 'It is the note that actually sounds, the one a piano would play. Some instruments read a different note to make that sound, which is why a clarinet reads C when the piano plays B♭.'], ['Why do trumpets and clarinets read a different key?', 'They are built in B♭, so everything sounds a whole step lower than it is written. Reading a whole step higher makes up for it.'], ['Does it play on everyone’s phone at once?', 'No. The link gives each person their own part. In the room, count off and play, or press Play on one phone and follow it.']]), true) +
  sec('Pass it on', 'Know a band director or a section leader?', '', share('Pick a concert key and every instrument gets its own part, free', 'band', 'A free warm-up for the whole group')),
  "T.band(V.el('band'));", 'tr-band');

/* ---------- note race ---------- */
page('note-race.html', 'Treble Clef Note Race: Free 60-Second Note Reading Game', 'How many treble clef notes can you name in 60 seconds? A free note reading game for every musician. Send your score and challenge a friend.',
  sec('60-second game', 'Treble Clef Note Race', 'One minute. Seven letters. Any instrument.', '<div id="race"></div>', false, 'h1') +
  sec('Need a hint?', 'Lines and spaces', '', '<div class="cards3"><div class="card"><h3>Lines</h3><p>From the bottom: <b>E G B D F</b>. Every Good Boy Does Fine.</p></div><div class="card"><h3>Spaces</h3><p>From the bottom: <b>F A C E</b>. They spell FACE.</p></div><div class="card"><h3>Middle C</h3><p>One short line below the staff. The D just above it hangs under the bottom line.</p></div></div>', true) +
  sec('Pass it on', 'Settle it with your section', 'Violins against flutes? Altos against sopranos? Send the link and compare.', share('How many treble clef notes can you name in 60 seconds?', 'race_page', 'Can you beat me at this?') + '<div class="srow"><a class="btn line" href="treble-clef-scales.html">Scales for your instrument</a><a class="btn line" href="game.html">Name That Scale</a></div>'),
  "T.race(V.el('race'));", 'tr-race');

/* ---------- patch the existing pages ---------- */
function mark(t, name, html, where) { const a = `<!--${name}:start-->`, b = `<!--${name}:end-->`, re = new RegExp(a + '[\\s\\S]*?' + b); if (re.test(t)) return t.replace(re, () => a + html + b); if (!t.includes(where)) throw new Error(name + ': anchor missing'); return t.replace(where, () => a + html + b + where); }
let h = rd('index.html');
h = mark(h, 'quick', '<section class="tight"><div class="wrap"><div class="kicker">Start here</div><h2 class="sec">What do you want to do today?</h2><div class="rule"></div><div class="cards3">' +
  card('Play an arpeggio', 'Major and minor, in every position, with play-along.', 'arpeggios.html', 'See the arpeggios') + card('Follow the 12-week plan', 'It tells you which scales to play each week, plus a 20-minute routine.', 'plan.html', 'Open the plan') + card('Track my practice', 'Keep a streak, log tempos and earn badges. It all stays on your device.', 'tracker.html', 'Open my tracker') + card('Play with a friend', 'Violin, flute, sax or trumpet: one link gives everyone their own part.', 'play-together.html', 'Play together') + '</div></div></section>', '<section><div class="wrap">\n<!--welcome:start-->');
h = mark(h, 'allinst', '<section><div class="wrap"><div class="kicker">Not a violinist?</div><h2 class="sec">Scales for every treble clef instrument</h2><div class="rule"></div><p class="intro">Same site, your instrument, your key. Send it to the flute player next to you.</p>' + others('violin') + '<div class="srow" style="margin-top:18px"><a class="btn wine" href="treble-clef-scales.html">Pick my instrument</a><a class="btn line" href="note-race.html">60-second note race</a></div></div></section>', '<!--homeextra:start-->');
wr('index.html', h);

let g = rd('games.html'); g = mark(g, 'race', card('Note Race', 'Name as many treble clef notes as you can in 60 seconds. For any instrument.', 'note-race.html', 'Race'), '<div class="card">'); wr('games.html', g);
let te = rd('teachers.html'); te = mark(te, 'together', card('Play together', 'One link gives every instrument the same scale in its own key. For band, orchestra and mixed groups.', 'play-together.html', 'Open'), '<div class="card">'); wr('teachers.html', te);

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; let linked = 0;
for (let n = 1; n <= 100; n++) {
  const f = `scale-${String(n).padStart(3, '0')}.html`; let t = rd(f); const m = t.match(/<h1>([A-G])([♭♯]?) (Major|Natural Minor|Harmonic Minor|Melodic Minor)/); if (!m) { console.log('no key found on', f); continue; }
  const pc = T.mod(PC[m[1]] + (m[2] === '♭' ? -1 : m[2] === '♯' ? 1 : 0), 12), ty = { Major: 'major', 'Natural Minor': 'minor', 'Harmonic Minor': 'harmonic', 'Melodic Minor': 'melodic' }[m[3]];
  t = mark(t, 'friends', `<div class="block no-print"><h2>Play it with another instrument</h2><p class="note">Send ${m[1]}${m[2]} ${m[3].toLowerCase()} to a flute, sax, trumpet or clarinet player. They see it in their own key.</p><div class="srow"><a class="btn wine" href="play-together.html?k=${pc}&amp;s=${ty}&amp;p=violin.flute.clarinet">Play together</a></div></div>`, '<div class="block no-print"><h2>Gear for this scale</h2>');
  wr(f, t); linked++;
}
let sm = rd('sitemap.xml'); for (const f of P.map(p => p[1]).concat(['treble-clef-scales.html', 'play-together.html', 'note-race.html'])) if (!sm.includes(SITE + f + '<')) sm = sm.replace('</urlset>', `<url><loc>${SITE}${f}</loc></url>\n</urlset>`); wr('sitemap.xml', sm);

/* small shared fixes */
let sj = rd('share.js'); sj = sj.replace("encodeURIComponent('Free violin scales') + '&body='", "encodeURIComponent(b.dataset.subject || 'Free violin scales') + '&body='").replace("navigator.share({ title: '100 Violin Scales',", 'navigator.share({ title: document.title,'); wr('share.js', sj);
const CSS = `/*treble:start*/
.tsel{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:10px 0}
.tsel label{display:grid;gap:6px;font:600 14px var(--sans);color:var(--grey)}
.tsel select{font:500 17px var(--sans);padding:11px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--cream);color:var(--ink);width:100%}
.tin .chip{padding:10px 15px;font-size:15px}
.tck{display:flex;flex-wrap:wrap;gap:8px 20px;font:500 15px var(--sans);color:var(--grey);margin:12px 0}
.tck label,.player label{cursor:pointer}.tck label{display:flex;gap:7px;align-items:center;min-height:32px}.tck input{width:18px;height:18px;accent-color:var(--wine)}
.tname{margin:16px 0 4px}.tname b{font:700 27px/1.1 var(--serif);color:var(--wine);margin-right:12px}.tname span{font:500 15px var(--sans);color:var(--grey)}
.tsvg{display:block;width:100%;height:auto;color:var(--ink)}.tview{margin:16px 0 8px}
.tsvg text{font:500 13px var(--sans);text-anchor:middle}.tsvg .v{font-weight:600;fill:var(--teal)}
.tsvg .n.on{color:#b3202f;fill:#b3202f}
.tpart{border-top:1px solid var(--line);padding-top:4px;margin-top:14px;break-inside:avoid}
.tgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:16px;margin-top:20px}.tgrid .card{break-inside:avoid}
.card .tnotes{font:500 15px var(--sans);color:var(--grey);margin:6px 0 12px;word-spacing:6px}
.tlinks{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.tlinks a{font:600 15px var(--sans);text-decoration:none;background:#fff;border:1.5px solid var(--line);border-radius:999px;padding:11px 17px}.tlinks a:hover{border-color:var(--wine)}
.tsh{color:var(--wine);margin:28px 0 8px;font-size:22px}
.tq summary{font:600 17px var(--sans);color:var(--wine);cursor:pointer}.tq p{margin:10px 0 0}
.tscroll{overflow-x:auto}.tchart td,.tchart th{text-align:center;min-width:84px}.tchart .who td{font:14px/1.35 var(--sans);color:var(--grey)}
.rk{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-top:6px}.rk .btn{padding:18px 0;font-size:21px;border-radius:12px;touch-action:manipulation}@media(max-width:560px){.rk{grid-template-columns:repeat(4,1fr)}}
.rmsg{min-height:32px;text-align:center;font:600 18px var(--sans);color:var(--wine)}
section.tight{padding:34px 0 10px}
@media (min-width:1241px){.top .nav a{padding:8px 6px;font-size:13.5px}.brand{margin-right:14px}}
@media (max-width:1240px){.menu-btn{display:block}.nav{display:none;position:absolute;top:60px;left:0;right:0;background:var(--wine-d);flex-direction:column;padding:8px 12px 14px;max-height:calc(100vh - 60px);overflow:auto}.nav.open{display:flex}.nav a{padding:12px}}
@media print{#tool .chips,#tool h2,.tsel,.tck,#band h2,#band .chips,#band .srow,#band .note,.dare{display:none!important}main:has(#tool)>section:not(:first-child),main:has(#band)>section:not(:first-child){display:none}#tool .block,#band .block{page-break-inside:auto;break-inside:auto;border:0;padding:0;margin:0}.tsvg .n.on{color:inherit;fill:inherit}}
/*treble:end*/`;
let cs = rd('style.css').replace(/\n?\/\*treble:start\*\/[\s\S]*?\/\*treble:end\*\//, ''); wr('style.css', cs.trimEnd() + '\n' + CSS + '\n');
console.log('pages', P.length + 3, 'scale pages linked', linked);
