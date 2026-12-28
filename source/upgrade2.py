# Part 2 (run by upgrade.py): play button first, search titles, arpeggio pages, Find My Scale, games, email sign-up, video kit
def slug(x): return re.sub(r'[^a-z0-9]+', '-', x.lower().replace('♭', ' flat').replace('♯', ' sharp')).strip('-')
def low(b): return b[0].lower() + b[1:] if b[0] not in 'D' else b

# ---- scale pages
for s in SC:
    fn = f"scale-{s['num']:03d}.html"; t = rd(fn)
    if t.index('<div class="focus">') < t.index('<h2>The scale</h2>'):
        f = re.search(r'<div class="focus">.*?</p></div>\n?', t, re.S).group(0); t = t.replace(f, '', 1)
        i = t.index('<div class="block"><h2>Right hand first</h2>'); t = t[:i] + f + t[i:]
    a = t.index('<div class="notation">'); b = t.index('<div class="player"')
    if a < b:                                           # player above the music
        e = t.index('</div></div></div>', b) + 12       # end of the player itself
        t = t[:a] + t[b:e] + '\n' + t[a:b] + t[e:]
    t = t.replace('<p class="note">Written bowing, every finger number shown.</p>', '<p class="note">Press Play to hear it, then play along.</p>', 1)
    m = re.match(r'(.*) on the (\w) String', s['title'])
    if m: ti = f"{m.group(1)} Violin Scale on the {m.group(2)} String, 1 Octave ({s['bowing']})"
    elif s['pos'] is None: ti = f"{s['title']} Violin Scale with Shifts, 2 Octaves ({s['bowing']})"
    else: ti = f"{s['title']} Violin Scale, 2 Octaves, {s['sub'].split(',')[0]} ({s['bowing']})"
    de = f"Free {s['title']} violin scale: {s['sub'][0].lower() + s['sub'][1:]}, {s['bowing'].lower()}. Fingerings, play-along audio, metronome and drone. Scale {s['num']} of 100."
    t = re.sub(r'<title>.*?</title>', lambda _: f'<title>{E(ti)}</title>', t, count=1, flags=re.S)
    t = re.sub(r'<meta name="description" content=".*?">', lambda _: f'<meta name="description" content="{E(de)}">', t, count=1, flags=re.S)
    wr(fn, t)

# ---- arpeggio pages
t = strip(rd('arpeggios.html'))
blocks = re.findall(r'<div class="block"><h2>[^\n]*?</h2><p class="note">.*?<div class="prog"><i></i></div></div></div>', t, re.S)
seen, keep, ARP = set(), [], []
for b in blocks:
    h = re.sub('<[^>]*>', '', re.search(r'<h2>(.*?)</h2>', b).group(1))
    if h in seen: t = t.replace(b, '', 1); continue     # three were exact repeats
    seen.add(h); key, pos = h.split(' · '); f = f'arpeggio-{slug(key)}-{slug(pos)}.html'
    nb = re.sub(r'<h2>.*?</h2><p class="note">.*?</p>', f'<h2><a href="{f}">{h}</a></h2><p class="note">Arpeggio {len(ARP) + 1}</p>', b, count=1, flags=re.S)
    t = t.replace(b, nb, 1); ARP.append((key, pos, f, b))
assert len(ARP) == 25
t = t.replace('28 Free Violin Arpeggios', '25 Free Violin Arpeggios').replace('>28 Arpeggios<', '>25 Arpeggios<')
t = before(t, '<div class="block">', B('arplist', '<h2 class="sec" style="font-size:26px">Go to one arpeggio</h2><div class="chips" style="margin:12px 0 24px">' + ''.join(f'<a class="chip" style="text-decoration:none" href="{f}">{k}, {p.replace(" position", "")}</a>' for k, p, f, _ in ARP) + '</div>'))
wr('arpeggios.html', t)
L = 'CDEFGAB'; PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def spell(key):
    root, mode = key.split(' '); r = root[0]; rp = PC[r] + (-1 if '♭' in root else 1 if '♯' in root else 0); out = []
    for step, semi in ((0, 0), (2, 4 if mode == 'Major' else 3), (4, 7)):
        l = L[(L.index(r) + step) % 7]; d = (rp + semi - PC[l] + 6) % 12 - 6; out.append(l + {0: '', 1: '♯', -1: '♭'}[d])
    return out
for i, (key, pos, f, b) in enumerate(ARP):
    n = spell(key); root, mode = key.split(' '); p = int(pos[0])
    ms = [s for s in SC if s['pos'] == p and s['title'].split()[0] == root and (s['mode'] == 'major') == (mode == 'Major')]
    pic = re.search(r'<div class="notation">.*?</picture></div>', b, re.S).group(0); pl = b[b.index('<div class="player"'):-6]
    ev = json.loads(re.search(r"data-events='(.*?)'", b).group(1)); assert {x[0] % 12 for x in ev} == {(PC[x[0]] + (x.count('♯') - x.count('♭'))) % 12 for x in n}, key
    links = ''.join(f'<a class="btn line" href="scale-{s["num"]:03d}.html">Scale {s["num"]}: {E(s["title"])}, {E(s["bowing"])}</a>' for s in ms)
    pv, nx = ARP[i - 1], ARP[(i + 1) % 25]
    txt = f'Free {key} violin arpeggio with play-along, {pos}'
    body = (f'<div class="wrap"><div class="crumbs"><a href="arpeggios.html">All arpeggios</a> › {pos}<button class="mini no-print" type="button" data-kind="arpeggio" data-share="{txt}">Share</button></div>'
     f'<div class="shead"><div class="num">{i + 1}</div><div><h1>{key} Arpeggio</h1><div class="meta">Violin, {pos}, two octaves</div></div><div class="right"><b>Slur 3</b><span>Tempo goal ♩. = 40–66</span></div></div>'
     f'<div class="block"><h2>The arpeggio</h2><p class="note">Press Play to hear it, then play along.</p>{pl}{pic}</div>'
     f'<div class="focus"><b>THE NOTES</b><p>{"An" if key[0] in "AEF" else "A"} {key} arpeggio uses only three notes: {n[0]}, {n[1]} and {n[2]}. They are the 1st, 3rd and 5th notes of the {key.lower().replace(root.lower(), root, 1)} scale. The {n[1]} is what makes it sound {mode.lower()}, so tune that one with extra care.</p></div>'
     '<div class="block"><h2>How to practice it</h2><ol><li>Play one note per bow, slowly, with the drone on. Hold each note until it sounds calm.</li><li>Say the string crossings before you play them. Let the elbow arrive a little early.</li><li>Add the slurs: three notes in one bow, all the same length.</li><li>Raise the tempo 4 clicks after two clean runs in a row.</li></ol></div>'
     f'<div class="block no-print"><h2>Matching scales</h2><p class="note">Same key, same position.</p><div class="srow">{links}</div><div class="pday" id="pday"></div></div>'
     f'<div class="block no-print"><h2>Share this arpeggio</h2>{share_btns(txt, kind="arpeggio")}</div>'
     f'<div class="qrfoot"><img src="img/qr-{f[:-5]}.svg" alt=""><span>Scan to play along<br>FreeViolinScales.com/{f}</span></div>'
     f'<div class="pn"><a class="btn line" href="{pv[2]}">← {pv[0]}</a><button class="btn line no-print" type="button" onclick="window.print()">Print</button><a class="btn wine" href="{nx[2]}">{nx[0]} →</a></div></div>')
    page(f, f'{key} Arpeggio for Violin, {pos.replace("position", "Position")}, 2 Octaves', f'Free {key} violin arpeggio in {pos}: notes {n[0]}, {n[1]}, {n[2]}, fingerings, play-along audio, metronome and drone.', body, "<script src=\"drone.js\"></script><script>setupPlayers();V.practiceBox();</script>")
    OG2[f] = f'arp-{i + 1:02d}.jpg'
wr('source/arpeggios.json', json.dumps([[k, p, f, re.search(r'img/(arp-\d+)\.svg', b).group(1)] for k, p, f, b in ARP], ensure_ascii=False))

# ---- Find My Scale
def qset(n, q, opts): return f'<fieldset class="ask" data-q="{n}"><legend>{q}</legend>' + ''.join(f'<button class="chip" type="button" data-v="{v}" aria-pressed="false">{E(l)}</button>' for v, l in opts) + '</fieldset>'
page('find.html', 'Which Violin Scale Should I Practice? Find My Scale', 'Answer three quick questions and get the right free violin scale for today, with a 5, 10 or 20 minute plan.',
 sec('Three quick questions', 'Find My Scale', 'Get one scale and a plan that fits the time you have.',
  qset('l', 'How do scales feel right now?', [(0, 'Pretty new to me'), (1, 'Getting comfortable'), (2, 'Give me a challenge')]) +
  qset('p', 'Where do you want to play?', [('0', 'Not sure, you pick'), ('1', '1st position'), ('2', '2nd'), ('3', '3rd'), ('4', '4th'), ('5', '5th'), ('6', 'Shifting')]) +
  qset('m', 'How long do you have today?', [(5, '5 minutes'), (10, '10 minutes'), (20, '20 minutes')]) + '<div id="fr" aria-live="polite"></div>'), '<script src="games.js"></script><script>G.find();</script>')
OG2['find.html'] = 'og-find.jpg'

# ---- games
CARDS = [('game.html', 'Name That Scale', 'Listen and answer. How many can you get in 60 seconds?', 'Play'), ('which.html', 'Which Scale Are You?', 'Six quick questions. Eight possible scales. One is you.', 'Take the quiz'), ('roulette.html', 'Scale Roulette', 'Spin for a surprise scale and play what comes up.', 'Spin'), ('challenge.html', 'The Weekly Challenge', 'Three levels, seven days, new every Monday.', 'Join')]
cards = '<div class="cards3">' + ''.join(f'<div class="card"><h3>{a}</h3><p>{b}</p><p style="margin-top:12px"><a class="btn wine" href="{f}">{c}</a></p></div>' for f, a, b, c in CARDS) + '</div>'
page('games.html', 'Free Violin Games: Ear Training, Quiz and Scale Roulette', 'Free violin and music games: a 60-second listening game, a which-scale-are-you quiz, scale roulette and a weekly challenge.', sec('Take a break', 'Games', 'Good for group class, stand partners and the last five minutes of a lesson.', cards))
page('game.html', 'Name That Scale: Free 60-Second Ear Training Game', 'Hear a scale on a real violin and name it: major, natural minor, harmonic minor or melodic minor. 60 seconds. Challenge a friend to beat your score.',
 sec('Ear training', 'Name That Scale', 'You have 60 seconds. A right answer is +1 and a wrong answer is −1.',
  '<div id="gd"></div><div class="block" id="gb"><div class="srow" id="gs"><button class="btn wine" type="button" data-l="e">Easy: major or minor</button><button class="btn wine" type="button" data-l="h">Hard: all four</button></div><p id="gh" style="font-family:var(--sans);margin:14px 0 0"></p>'
  '<div id="gp" hidden><div class="gtop"><span>Score <b id="gsc">0</b></span><span><b id="gt">60</b> seconds</span></div><p id="gm" class="gmsg" aria-live="polite">Listen…</p><div class="gans" id="ga"></div><button class="btn line" type="button" id="gr">Hear it again</button></div><div id="ge" hidden></div></div>') +
 sec('How to tell them apart', 'What to listen for', 'Tap one to hear it.', '<div class="cards3" id="gl"></div>', True, 'h2'), '<script src="games.js"></script><script>G.game();</script>')
OG2['game.html'] = OG2['games.html'] = 'og-game.jpg'

WHO = {
 'g-major': ('G Major', 1, 'The Good Friend', 'You are warm, steady and easy to be around. Your open strings ring and so does your laugh. People feel at home with you in about four notes.'),
 'd-major': ('D Major', 91, 'The Bright Spark', 'You walk in and the room gets louder in a good way. You like a big finish, a full bow and an audience, even if the audience is a cat.'),
 'c-major': ('C Major', 37, 'The Organized One', 'No sharps, no flats, no drama. Your music is in order, your pencil is sharp and you actually know where your rosin is.'),
 'e-major': ('E Major', 59, 'The Sparkler', 'Four sharps and not one apology. You love a challenge, you aim high and you make hard things look shiny.'),
 'b-flat-major': ('B♭ Major', 13, 'The Calm Captain', 'You are mellow, thoughtful and quietly in charge. When everyone else rushes, you are the one still on the beat.'),
 'g-harmonic-minor': ('G Harmonic Minor', 21, 'The Dramatic One', 'You feel everything, and that big step near the top proves it. You were born for candlelight, thunder and a really good entrance.'),
 'a-melodic-minor': ('A Melodic Minor', 10, 'The Free Spirit', 'You go up one way and come down another, and you do not owe anyone an explanation. Plans are more like suggestions.'),
 'd-harmonic-minor': ('D Harmonic Minor', 50, 'The Deep Thinker', 'You notice what others miss. You would rather play one phrase beautifully than ten phrases fast, and people remember it.')}
K = list(WHO)
page('which.html', 'Which Violin Scale Are You? Free Quiz', 'Six quick questions, eight possible scales. Find out which violin scale you are and send it to your stand partner.',
 sec('Just for fun', 'Which Scale Are You?', 'Six quick questions. Go with your first answer.', '<div class="block" id="wq"></div>') , '<script src="games.js"></script><script>G.which();</script>')
OG2['which.html'] = 'og-which.jpg'
for k, (nm, num, tag, tx) in WHO.items():
    art = 'an' if nm[0] in 'AE' else 'a'; f = f'you-are-{k}.html'; s = SC[num - 1]; st = f'I got {nm}, {tag}. Which scale are you?'
    page(f, f'{nm}: {tag} | Which Violin Scale Are You?', f'I got {nm}, {tag}. Take the free six-question quiz and find out which violin scale you are.',
     sec('Which scale are you?', f'{nm}', tag, f'<p style="font-size:24px;max-width:680px">{tx}</p><div class="srow"><a class="btn gold" href="which.html">Take the quiz</a><a class="btn wine" href="scale-{num:03d}.html">Play {nm}</a></div><h2 class="sec" style="margin-top:30px;font-size:26px">Send it to a friend</h2>{share_btns(st, kind="quiz")}'))
    t = rd(f); wr(f, before(t, '</head>', '<meta name="robots" content="noindex,follow">')); OG2[f] = f'who-{k}.jpg'
wr('source/who.json', json.dumps({k: v[:3] for k, v in WHO.items()}, ensure_ascii=False))

# ---- weekly video kit (for Bruce; not listed in Google or the menu)
page('kit.html', 'Weekly Video Kit', 'This week’s 20-second video: what to play, what to say and what to post.',
 sec('<span id="kw"></span>', 'Your 20-Second Video', 'It changes every Monday to match the weekly challenge. Bookmark this page.', '<div id="kt"></div>'), '<script src="games.js"></script><script>G.kit();</script>')

# ---- home page
t = rd('index.html')
t = t.replace('<div><b>28</b><span>arpeggios</span></div>', '<div><b>25</b><span>arpeggios</span></div>')
t = t.replace('<a class="btn gold" href="scale-001.html">Start with Scale 1</a> &nbsp; <a class="btn ghost" href="start.html">How to use this site</a>', '<a class="btn gold" href="find.html">Find my scale</a> &nbsp; <a class="btn ghost" href="scale-001.html">Start with Scale 1</a>')
t = t.replace(B('week', '<div class="sotd" id="weekly"></div>'), B('week', '<div class="sotd" id="weekly"></div><div class="signup"></div>'))
extra = (sec('Take a break', 'Violin games', 'Send one to your stand partner.', cards, True, 'h2') +
 '<section><div class="wrap maker"><div id="face"></div><div><div class="kicker">Who made this</div><h2 class="sec">Hi, I’m Bruce Bowers</h2><div class="rule"></div><p>I have played the violin for 47 years and taught for more than 20. I’m a registered Suzuki Method teacher through Book 6, and I have played as concertmaster and principal second violin in local symphony orchestras.</p><p>I made these scales so every violinist can practice with good notes, good sound and a clear plan, for free.</p><p><a class="btn line" href="about.html">More about me</a></p></div></div></section>')
t = t.replace('<!--homeextra:start-->', '<!--homeextra:start-->' + extra, 1)
wr('index.html', t)
t = strip(rd('challenge.html')); t = t.replace('<div class="card reminder"></div>', '<div class="signup"></div><div class="card reminder"></div>') if 'class="signup"' not in t else t; wr('challenge.html', t)

# ---- every page: About link in the footer
for f in glob.glob('*.html'):
    if f == 'widget.html': continue
    t = rd(f); o = '© 2026 Bruce Bowers. Free to use'
    t = t.replace(o, '© 2026 <a href="about.html">Bruce Bowers</a>. Free to use'); wr(f, t)
