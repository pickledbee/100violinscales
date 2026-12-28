"""Dec 2026 upgrade: gear boxes, sharing, streaks, weekly challenge, teacher tools, link previews.
Run from the repo root:  python3 source/upgrade.py   (safe to run again; it replaces its own blocks)"""
import re, json, html, glob, os
SITE = 'https://freeviolinscales.com/'
E = html.escape
rd = lambda f: open(f, encoding='utf-8').read()
def wr(f, t): open(f, 'w', encoding='utf-8').write(t)
B = lambda k, s: f'<!--{k}:start-->{s}<!--{k}:end-->'
strip = lambda t: re.sub(r'<!--(\w+):start-->.*?<!--\1:end-->', '', t, flags=re.S)

SC = json.loads(re.search(r'setupHome\((\[.*?\])\);', rd('index.html'), re.S).group(1))
wr('catalog.js', '/* number, title, position, bowing, tempo, bowing family */\nvar CAT=' + json.dumps([[s['num'], s['title'], s['sub'], s['bowing'], s['tempo'], s['cat']] for s in SC], ensure_ascii=False, separators=(',', ':')) + ';\n')
GEAR = {html.unescape(n): u for n, u in re.findall(r'<div class="gitem"><h3>(.*?)</h3>.*?href="(.*?)"', rd('gear.html'), re.S)}
assert len(GEAR) == 37

NAV = [('index.html', 'Scales'), ('challenge.html', 'This Week'), ('start.html', 'Start Here'), ('bowing.html', 'Bowing'), ('arpeggios.html', 'Arpeggios'), ('rhythms.html', 'Rhythms'), ('plan.html', 'Plan'), ('drone.html', 'Drones'), ('games.html', 'Games'), ('tracker.html', 'Tracker'), ('teachers.html', 'Teachers'), ('gear.html', 'Gear')]
SUB = {f: 'teachers.html' for f in ('assign.html', 'bingo.html', 'certificate.html', 'poster.html', 'embed.html')}
SUB.update({'roulette.html': 'games.html', 'game.html': 'games.html', 'which.html': 'games.html', 'find.html': 'index.html'})

# ---------------------------------------------------------------- gear per scale
BOW = {
 'Spiccato': ('Carbon fiber bow', 'A lively, well balanced stick makes an off-the-string stroke easier to control.'),
 'Collé': ('Carbon fiber bow', 'Collé needs a quick, responsive bow that lifts cleanly off the string.'),
 'Martelé': ('Hill Dark Rosin', 'Martelé needs grip to bite the string. Fresh rosin helps every note start.'),
 'Staccato': ('Hill Dark Rosin', 'Short strokes need a clean start, and fresh rosin helps.'),
 'Slurred Staccato': ('Hill Dark Rosin', 'Several clean stops in one bow take a dependable grip on the string.'),
 'Détaché': ('Practice mirror', 'Watch your bow stay parallel to the bridge on every stroke.'),
 'Legato': ('Korg TM-60', 'A tuner and metronome in one, for even slurs and steady pitch.'),
 'Louré': ('Zoom H1n recorder', 'Record yourself to hear whether each pulse in the bow is even.'),
 'Hooked': ('Korg MA-2 Metronome', 'Hooked rhythms drift easily. A small metronome keeps them honest.'),
 'Mixed': ('Kreutzer: 42 Studies', 'The next step for mixed slurs and separate bows.')}
W1, W2 = 'Whistler: Introducing the Positions, Vol. 1', 'Whistler: Introducing the Positions, Vol. 2'
def gear_for(s):
    b = BOW[s['cat']]; p = s['pos']
    if p == 1: extra = [('Wohlfahrt: 60 Studies, Op. 45', 'Short first etudes that put this bowing work into music.')]
    elif p == 2: extra = [(W2, 'Step-by-step work in 2nd, 4th, 6th and 7th positions.')]
    elif p == 3: extra = [(W1, 'Step-by-step work in 3rd and 5th positions.')]
    elif p == 4: extra = [(W2, 'Covers 4th position, one step at a time.')]
    elif p == 5: extra = [(W1, 'Covers 5th position, one step at a time.')]
    else: extra = [('Ševčík: Changes of Position, Op. 8', 'Focused exercises for clean, relaxed shifts.')]
    if p is None: extra.append(('Kun Original', 'A secure shoulder rest frees the left hand to shift.'))
    elif p >= 3: extra.append(('Kun Original', 'A secure shoulder rest helps the left hand stay light up here.'))
    return [b] + extra
AD = 'As an Amazon Associate I earn from qualifying purchases. These are affiliate links and cost you nothing extra.'
def gear_box(s):
    it = ''.join(f'<div class="gitem"><h3>{E(n)}</h3><p>{E(w)}</p><a class="btn line" href="{GEAR[n]}" target="_blank" rel="sponsored noopener">See on Amazon</a></div>' for n, w in gear_for(s))
    return f'<div class="block no-print"><h2>Gear for this scale</h2><p class="note">Helpful, never required.</p><div class="gmini">{it}</div><p class="adnote">{AD} More in the <a href="gear.html">Gear Guide</a>.</p></div>'

def share_btns(text, url='', kind='page'):
    u = f' data-url="{url}"' if url else ''
    k = f' data-kind="{kind}"'
    return (f'<div class="srow"><button class="btn wine" type="button" data-share="{E(text)}"{u}{k}>Share</button>'
            f'<button class="btn line" type="button" data-copy=""{u}{k}>Copy link</button>'
            f'<button class="btn line" type="button" data-fb=""{u}{k}>Facebook</button>'
            f'<button class="btn line" type="button" data-mail="{E(text)}"{u}{k}>Email</button></div>')

def scale_block(s):
    n = s['num']; dotted = '♩.' if s['tempo'].startswith('♩.') else '♩'
    txt = f"Free violin scale with play-along: {s['title']}, {s['bowing']}"
    return (f'<div class="block no-print" id="share"><h2>Share this scale</h2><p class="note">Send it to a stand partner, a student or your teacher.</p>{share_btns(txt, kind="scale")}'
            f'<h2 style="margin-top:22px">Challenge a friend</h2><p class="note">They open the link, see your tempo and try to match it.</p>'
            f'<div class="srow"><label>Your tempo {dotted} = <input id="dT" inputmode="numeric" maxlength="3" size="4" aria-label="Your tempo"></label><label>First name (optional) <input id="dN" maxlength="20" size="12" autocomplete="off"></label></div>'
            f'<div class="srow"><button class="btn wine" type="button" id="dGo">Send my challenge</button><button class="btn line" type="button" id="dPic">Make a picture to post</button></div><div id="dOut"></div></div>')

# ---------------------------------------------------------------- shared page shell (from the live 404 page)
shell = strip(rd('404.html'))
def page(fn, title, desc, body, script=''):
    t = re.sub(r'<title>.*?</title>', lambda m: f'<title>{E(title)}</title>', shell, flags=re.S)
    t = re.sub(r'<meta name="description" content=".*?">', lambda m: f'<meta name="description" content="{E(desc)}">', t, flags=re.S)
    t = re.sub(r'<main>.*</main>', lambda m: f'<main>{body}</main>', t, flags=re.S)
    t = re.sub(r'<script src="app.js"></script>.*?</body>', lambda m: f'<script src="app.js"></script><script src="catalog.js"></script><!--SHAREJS-->{script}\n</body>', t, flags=re.S)
    wr(fn, t)
def sec(kick, h, intro, inner, soft=False, tag='h1'):
    cl = 'page' if tag == 'h1' else 'sec'
    return f'<section{" style=" + chr(34) + "background:var(--soft)" + chr(34) if soft else ""}><div class="wrap"><div class="kicker">{kick}</div><{tag} class="{cl}">{h}</{tag}><div class="rule"></div><p class="intro">{intro}</p>{inner}</div></section>'

page('challenge.html', 'Weekly Violin Scale Challenge: Free, Three Levels', 'A new free violin scale challenge every Monday. Three levels, a 7-day plan and a rhythm twist. Join in and invite your studio or stand partner.',
 sec('<span id="wk">This week</span>', 'The Weekly Scale Challenge', 'Pick your level. Seven days, a few minutes a day.',
  '<p id="wd" style="font-family:var(--sans);font-size:16px"></p><div id="old"></div><div class="cards3" id="lv"></div><div class="focus"><p id="tw"></p></div>'
  '<div class="srow"><button class="btn wine" type="button" id="sh">Invite a friend</button><button class="btn line" type="button" id="stu">Send to my studio</button></div>') +
 sec('Seven days', 'Your Week', 'Check off each day. It saves on this device and counts toward your streak.',
  '<div class="block"><div class="plan7" id="pl"></div><p id="pc" style="font-family:var(--sans);font-weight:600;color:var(--wine)"></p><div id="fin" hidden><b>You finished the week.</b><div class="srow"><button class="btn gold" type="button" id="fp">Make a picture to post</button></div><div id="fo"></div></div></div><div class="card reminder"></div>', True, 'h2'),
 '<script>V.challenge();</script>')

TOOLS = [('assign.html', 'Assign scales', 'Pick scales, set a tempo and add a note. Your student gets one link.'),
 ('challenge.html', 'Weekly studio challenge', 'A new one every Monday with three levels, so a mixed studio can do it together.'),
 ('bingo.html', 'Scale bingo', 'Print a different card for every student. Good for practice month and group class.'),
 ('roulette.html', 'Scale roulette', 'Spin for a surprise scale in a lesson, group class or sectional.'),
 ('certificate.html', 'Certificates', 'Fill in a name and print an award for a streak, a level or all 100 scales.'),
 ('poster.html', 'Studio wall poster', 'One page with a code students scan to open the free scales.'),
 ('embed.html', 'Scale of the day for your website', 'Paste one line into your studio site. It changes every day by itself.')]
page('teachers.html', 'Free Tools for Violin Teachers: Assignments, Bingo, Certificates', 'Free violin teacher tools: assignment links, printable scale bingo, certificates, a weekly studio challenge, scale roulette and a website widget.',
 sec('For teachers', 'Free Studio Tools', 'No accounts and no cost. Use them in lessons, group classes and orchestra sectionals.',
  '<div class="cards3">' + ''.join(f'<div class="card"><h3>{t}</h3><p>{d}</p><p style="margin-top:12px"><a class="btn wine" href="{f}">Open</a></p></div>' for f, t, d in TOOLS) + '</div>') +
 sec('Pass it on', 'Know another teacher who could use these?', 'Send this page to a colleague or post it in your teacher group.', share_btns('Free tools for violin teachers: assignment links, scale bingo, certificates and a weekly studio challenge', kind='teachers'), True, 'h2') +
 sec('Four easy weeks', 'Ways to use it with a studio', 'Pick one a month.',
  '<div class="cards3"><div class="card"><h3>Practice month</h3><p>Hand out bingo cards on the 1st. Print a certificate for each finished row.</p></div><div class="card"><h3>Challenge Monday</h3><p>Send the weekly challenge every Monday. Students pick their level.</p></div><div class="card"><h3>Group class opener</h3><p>Spin the roulette. Everyone plays that scale together before anything else.</p></div><div class="card"><h3>Tempo tag</h3><p>One student sends a tempo challenge to the next, who has to match it by the next lesson.</p></div></div>', False, 'h2'))

BACK = '<p class="no-print" style="margin-top:26px;font-family:var(--sans)"><a href="teachers.html">All teacher tools</a></p>'
page('bingo.html', 'Free Printable Violin Scale Bingo Cards', 'Make free printable violin scale bingo cards. Every card is different. Great for group class and practice challenges.',
 '<style>.bcard{background:#fff;border:3px solid var(--wine);border-radius:14px;padding:16px;margin:20px auto;max-width:700px;break-after:page}.bcard h2{margin:0;color:var(--wine);text-align:center;font-size:30px}.bcard .nm{font:15px var(--sans);margin:8px 0}.bg{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.bg div{border:1px solid var(--gold);aspect-ratio:1;display:flex;align-items:center;justify-content:center;text-align:center;font:500 13px/1.2 var(--sans);padding:4px;hyphens:manual;overflow-wrap:break-word}.bg .free{background:var(--gold-l);font-weight:700}@media(max-width:560px){.bcard{padding:8px}.bg div{font-size:9.5px;padding:2px}}@media print{.bcard{margin:0 auto;box-shadow:none;max-width:none}.bcard:last-child{break-after:auto}.bg div{font-size:10.5pt}section{padding:0}}</style>'
 '<section><div class="wrap"><div class="screen-only"><div class="kicker">For teachers</div><h1 class="page">Scale Bingo</h1><div class="rule"></div><p class="intro">Every card is different. Students cross off a square when they have done it, and five in a row wins.</p>'
 '<div class="tool"><label>Title<input id="bt" maxlength="40" value="Scale Bingo"></label><label>How many cards<input id="bn" type="number" min="1" max="40" value="6"></label><button class="btn wine" type="button" id="bm">Make new cards</button> <button class="btn line" type="button" id="bp">Print the cards</button></div>'
 + share_btns('Free printable violin scale bingo cards for group class', kind='bingo') + BACK + '</div><div id="cards"></div></div></section>',
 '''<script>(function(){var P=["Play a scale in 1st position","Play a scale in 2nd position","Play a scale in 3rd position","Play a scale in 4th position","Play a scale in 5th position","Play a major scale","Play a harmonic minor scale","Play a melodic minor scale","Play a scale with spiccato","Play a scale with martelé","Play a scale with collé","Play a scale with louré","Use whole bows on every note","Slur 4 notes per bow","Slur 7 or 8 notes per bow","Play a scale for a family member","Play a scale for a pet","Play a scale from memory","Play with the drone on","Play a scale very softly","Play a scale very loudly","Grow louder going up, softer coming down","Practice 3 days in a row","Practice 5 days in a row","Beat your best tempo by 4 clicks","Play an arpeggio","Try the gallop rhythm","Try the long-short rhythm","Play a scale all on one string","Play a shifting scale","Record yourself and listen back","Play a scale in front of a mirror","Play the scale of the day","Do one day of the weekly challenge","Play a scale you have never tried","Play two clean runs in a row","Play a scale before breakfast","Check every G, D, A and E with an open string","Send a tempo challenge to a friend","Play a scale standing very tall"];
function mk(){var n=Math.max(1,Math.min(40,parseInt(V.el('bn').value,10)||6)),t=V.esc(V.el('bt').value.slice(0,40)||'Scale Bingo'),h='';for(var i=0;i<n;i++){var a=P.slice();for(var j=a.length-1;j>0;j--){var k=Math.floor(Math.random()*(j+1)),x=a[j];a[j]=a[k];a[k]=x}a=a.slice(0,24);a.splice(12,0,'FREE: play your favorite scale');h+='<div class="bcard"><h2>'+t+'</h2><div class="nm">Name ______________________</div><div class="bg">'+a.map(function(s,z){return'<div'+(z===12?' class="free"':'')+'>'+s+'</div>'}).join('')+'</div><div class="qrfoot"><img src="img/qr-home.svg" alt=""><span>Free scales, drones and play-alongs: FreeViolinScales.com</span></div></div>'}V.el('cards').innerHTML=h}
mk();V.el('bm').onclick=mk;V.el('bn').onchange=mk;V.el('bt').onchange=mk;V.el('bp').onclick=function(){track('bingo_print',{});window.print()}})();</script>''')

page('certificate.html', 'Free Printable Violin Certificates', 'Make and print a free violin practice certificate for a streak, a position, the weekly challenge or all 100 scales.',
 '<style>.cert{background:#fff;border:10px double var(--gold);border-radius:6px;max-width:900px;margin:26px auto;aspect-ratio:1.414;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:4%}.cert .k{font:600 clamp(11px,1.7vw,16px) var(--sans);letter-spacing:.18em;color:var(--gold)}.cert .n{font:700 clamp(28px,6vw,60px)/1.1 var(--serif);color:var(--wine);margin:2% 0;border-bottom:2px solid var(--line);padding:0 6% 1%}.cert .w{font-size:clamp(16px,2.8vw,28px);max-width:80%}.cert .s{display:flex;justify-content:space-around;width:100%;margin-top:6%;font:500 clamp(11px,1.6vw,16px) var(--sans)}.cert .s div{border-top:1px solid var(--ink);padding-top:6px;min-width:32%}@media print{@page{size:landscape;margin:10mm}section{padding:0}.cert{margin:0 auto;max-width:none;height:180mm;width:250mm;aspect-ratio:auto}.cert .n{font-size:44pt}.cert .w{font-size:22pt}.cert .k,.cert .s{font-size:12pt}}</style>'
 '<section><div class="wrap"><div class="screen-only"><div class="kicker">For teachers and parents</div><h1 class="page">Certificates</h1><div class="rule"></div><p class="intro">Fill in the blanks and print. Nothing you type leaves your device.</p>'
 '<div class="tool"><label>Student name<input id="cn" maxlength="40" placeholder="Student name"></label><label>Award<select id="ca"><option>practicing scales 7 days in a row</option><option>practicing scales 30 days in a row</option><option>finishing the Weekly Scale Challenge</option><option>learning 10 violin scales</option><option>learning 25 violin scales</option><option>learning 50 violin scales</option><option>learning every 1st position scale</option><option>learning to play in 3rd position</option><option>completing all 100 Violin Scales</option><option>winning Scale Bingo</option><option value="">Write my own</option></select></label><label id="cw" hidden>Your own words, after “for”<input id="co" maxlength="90" placeholder="playing a beautiful spiccato"></label><label>Teacher<input id="ct" maxlength="40"></label><button class="btn wine" type="button" id="cp">Print certificate</button></div>' + BACK + '</div>'
 '<div class="cert"><div class="k">CERTIFICATE OF ACHIEVEMENT</div><div class="n" id="on">Student name</div><div class="w">for <span id="oa"></span></div><div class="s"><div><span id="ot">Teacher</span></div><div id="od"></div></div></div></div></section>',
 '''<script>(function(){var g=V.el;function u(){g('cw').hidden=g('ca').value!=='';g('on').textContent=g('cn').value.trim()||'Student name';g('oa').textContent=g('ca').value||g('co').value.trim()||'great work';g('ot').textContent=g('ct').value.trim()||'Teacher'}
g('od').textContent=new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});['cn','ca','co','ct'].forEach(function(i){g(i).addEventListener('input',u);g(i).addEventListener('change',u)});u();g('cp').onclick=function(){track('certificate_print',{});window.print()}})();</script>''')

page('roulette.html', 'Violin Scale Roulette: Random Scale Picker', 'Spin for a random violin scale. Choose the positions, add a rhythm twist and play what comes up. Free for lessons and group class.',
 '<style>#rw{text-align:center;padding:34px 16px;border:3px solid var(--gold);border-radius:18px;background:#fff;margin:20px 0}#rw .b{font:700 clamp(30px,7vw,56px)/1.1 var(--serif);color:var(--wine)}#rw p{margin:8px 0}</style>' +
 sec('Surprise me', 'Scale Roulette', 'Choose what is allowed, then spin. No repeats until every scale has had a turn.',
  '<div class="filters"><span class="chips" id="rp">' + ''.join(f'<button class="chip on" type="button" data-r="{i}">{t}</button>' for i, t in enumerate(['1st', '2nd', '3rd', '4th', '5th', 'Shifting'])) + '</span><label><input type="checkbox" id="rr"> Add a rhythm twist</label></div><div id="rw" aria-live="polite"><div class="b">Ready?</div><p>Press spin.</p></div><div class="srow"><button class="btn gold" type="button" id="rs">Spin</button><a class="btn wine" id="ro" hidden>Open this scale</a></div>' + share_btns('Scale roulette: spin for a random violin scale', kind='roulette') + BACK),
 '''<script>(function(){var g=V.el,used=[],busy=false;function grp(n){return n<=22?0:n<=36?1:n<=52?2:n<=67?3:n<=82?4:5}
document.querySelectorAll('#rp .chip').forEach(function(c){c.setAttribute('aria-pressed','true');c.onclick=function(){c.classList.toggle('on');c.setAttribute('aria-pressed',c.classList.contains('on'))}});
function show(n,r){var c=CAT[n-1];g('rw').innerHTML='<div class="b">'+V.esc(c[1])+'</div><p>Scale '+n+' · '+V.esc(c[2])+'<br><b>'+V.esc(c[3])+'</b></p>'+(r?'<p>Twist: '+r+', separate bows</p>':'')}
g('rs').onclick=function(){if(busy)return;var on=[].slice.call(document.querySelectorAll('#rp .on')).map(function(x){return+x.dataset.r});if(!on.length)return V.toast('Turn on at least one position.');var all=CAT.map(function(c){return c[0]}).filter(function(n){return on.indexOf(grp(n))>=0}),p=all.filter(function(n){return used.indexOf(n)<0});if(!p.length){used=used.filter(function(n){return all.indexOf(n)<0});p=all}
var n=p[Math.floor(Math.random()*p.length)],r=g('rr').checked?V.RH[Math.floor(Math.random()*8)][0]:'';used.push(n);busy=true;g('ro').hidden=true;var i=0,calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;(function t(){if(calm||i++>12){show(n,r);g('ro').href=V.file(n);g('ro').hidden=false;busy=false;return}show(all[Math.floor(Math.random()*all.length)],'');setTimeout(t,50+i*10)})();track('roulette_spin',{scale:n})}})();</script>''')

page('poster.html', 'Printable Violin Studio Poster', 'A free printable poster for your violin studio or orchestra room. Students scan the code to open 100 free scales.',
 '<style>.post{background:#fff;border:8px solid var(--wine);max-width:640px;margin:24px auto;padding:34px 26px;text-align:center}.post h2{font-size:clamp(40px,9vw,66px);line-height:1;color:var(--wine);margin:0 0 10px}.post img{width:min(320px,70%);margin:18px auto;display:block}.post ul{list-style:none;padding:0;margin:10px 0;font-size:22px}@media print{@page{margin:10mm}section{padding:0}.post{max-width:none;margin:0;height:250mm;display:flex;flex-direction:column;justify-content:center}.post h2{font-size:60pt}.post ul{font-size:20pt}}</style><section><div class="wrap"><div class="screen-only"><div class="kicker">For teachers</div><h1 class="page">Studio Wall Poster</h1><div class="rule"></div><p class="intro">Print it for your studio, orchestra room or music store.</p><button class="btn wine" type="button" onclick="track(\'poster_print\',{});window.print()">Print the poster</button>' + BACK + '</div><div class="post"><h2>100 Free Violin Scales</h2><ul><li>Play along at any tempo</li><li>Positions 1 to 5</li><li>A new challenge every Monday</li></ul><img src="img/qr-home.svg" alt="QR code for FreeViolinScales.com"><b style="font-size:26px;color:var(--wine)">FreeViolinScales.com</b></div></div></section>')

CODE = '<iframe src="https://freeviolinscales.com/widget.html" title="Violin scale of the day" style="width:100%;max-width:420px;height:230px;border:0"></iframe>\n<p><a href="https://freeviolinscales.com/">Free violin scales</a></p>'
page('embed.html', 'Violin Scale of the Day for Your Website', 'Add a free violin scale of the day to your studio, school or orchestra website with one snippet.',
 sec('For studio websites', 'Scale of the Day Widget', 'It changes every day by itself, so your site always has something new.',
  '<iframe src="widget.html" title="Violin scale of the day" style="width:100%;max-width:420px;height:230px;border:0"></iframe><div class="tool"><label>Copy this into your site (in WordPress, add a Custom HTML block; in Wix, add an Embed HTML element)<textarea id="ec" rows="6" readonly style="font:14px monospace;padding:12px;border:1px solid var(--line);border-radius:10px;width:100%">' + E(CODE) + '</textarea></label><button class="btn wine" type="button" onclick="V.copy(V.el(\'ec\').value)">Copy the code</button></div>' + BACK))
wr('widget.html', '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Violin scale of the day</title>
<style>*{box-sizing:border-box}body{margin:0;font-family:Georgia,serif}.w{border:2px solid #b88a3b;border-radius:16px;padding:18px;background:#fcf9f1;color:#211c1c;height:222px;display:flex;flex-direction:column;justify-content:space-between}.k{font:600 12px system-ui,sans-serif;letter-spacing:.1em;color:#8a6420}.t{font-size:25px;font-weight:700;color:#6b1c2e;line-height:1.15;margin:4px 0}.d{font:14px/1.4 system-ui,sans-serif}a{display:inline-block;background:#6b1c2e;color:#fff;border-radius:99px;padding:10px 18px;font:600 15px system-ui,sans-serif;text-decoration:none}small{font:12px system-ui,sans-serif;color:#6b6565;margin-left:8px}</style></head><body><div class="w"><div><div class="k">VIOLIN SCALE OF THE DAY</div><div class="t" id="t"></div><div class="d" id="d"></div></div><div><a id="a" target="_blank" rel="noopener">Play along free</a><small>FreeViolinScales.com</small></div></div>
<script src="catalog.js"></script><script>var d=new Date(),k=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),n=(k*37)%100+1,c=CAT[n-1];document.getElementById('t').textContent=c[1];document.getElementById('d').textContent=c[2]+' · '+c[3]+' · Goal '+c[4];document.getElementById('a').href='https://freeviolinscales.com/scale-'+('00'+n).slice(-3)+'.html?utm_source=widget&utm_medium=embed';</script></body></html>''')

# ---------------------------------------------------------------- patch existing pages
def after(t, a, s, n=1):
    assert t.count(a) >= 1, a; return t.replace(a, a + s, n)
def before(t, a, s):
    assert t.count(a) >= 1, a; return t.replace(a, s + a, 1)

for s in SC:
    fn = f"scale-{s['num']:03d}.html"; t = strip(rd(fn))
    t = before(t, '</div>\n<div class="shead">', B('minishare', f'<button class="mini no-print" type="button" data-kind="scale" data-share="{E("Free violin scale with play-along: " + s["title"] + ", " + s["bowing"])}">Share</button>'))
    t = before(t, '<div class="pn">', B('extras', '<div id="pday" class="pday no-print"></div>' + scale_block(s) + gear_box(s) + f'<div class="qrfoot"><img src="img/qr-{s["num"]:03d}.svg" alt=""><span>Scan to play along with this scale<br>FreeViolinScales.com/{fn}</span></div>'))
    t = re.sub(r'setupTracker\((\d+)\);(V\.scalePage\(\d+\);)?', r'setupTracker(\1);V.scalePage(\1);', t)
    wr(fn, t)

t = strip(rd('index.html'))
t = before(t, '<div class="sotd" id="sotd">', B('welcome', '<div id="welcome"></div>'))
i = t.index('</script>', t.index('id="sotd"')) + 9
t = t[:i] + B('week', '<div class="sotd" id="weekly"></div>') + t[i:]
t = before(t, '</main>', B('homeextra', sec('For teachers', 'Free tools for your studio', 'Assignment links, scale bingo, certificates, roulette and a weekly studio challenge.', '<div class="srow"><a class="btn wine" href="teachers.html">See the teacher tools</a><a class="btn line" href="roulette.html">Spin scale roulette</a></div><div class="card reminder" style="margin-top:26px"></div>', False, 'h2') +
   sec('Keep it going', 'Know someone who plays violin?', 'This site is free, and it grows when musicians pass it along.', share_btns('100 free violin scales with play-along audio, drones and a weekly challenge', kind='home'), True, 'h2')))
t = t.replace('<script src="app.js"></script><script src="catalog.js"></script>', '<script src="app.js"></script>').replace('<script src="app.js"></script>', '<script src="app.js"></script><script src="catalog.js"></script>')
t = t.replace('<script>V.weekCard(V.el("weekly"));V.welcome(V.el("welcome"));</script>', '').replace('\n</body>', '<script>V.weekCard(V.el("weekly"));V.welcome(V.el("welcome"));</script>\n</body>')
wr('index.html', t)

t = strip(rd('tracker.html'))
t = before(t, '<div style="overflow-x:auto">', B('trk', '<div class="statrow" id="stat"></div><div id="dots"></div><div class="srow"><button class="btn wine" type="button" id="pp">Make a progress picture</button></div><div id="ppo"></div><h2 class="sec" style="margin-top:30px">Badges</h2><div class="badges" id="badges"></div><h2 class="sec">All 100 scales</h2>'))
t = before(t, '<p><button class="btn line" id="reset">', B('bak', '<div class="cards3" style="margin-bottom:22px"><div class="card tool"><h3>Move to another device</h3><p>Copy your progress code here, then load it on your other phone or computer.</p><button class="btn wine" type="button" id="bk">Copy my code</button><label>Have a code?<input id="code" autocomplete="off" placeholder="Paste it here"></label><button class="btn line" type="button" id="rs">Load my code</button></div><div class="card reminder"></div></div>'))
t = t.replace('<script>V.trackerExtras();</script>', '').replace('\n</body>', '<script>V.trackerExtras();</script>\n</body>')
wr('tracker.html', t)

t = strip(rd('assign.html'))
t = before(t, '<button class="btn line" id="copy">Copy link</button>', B('ash', '<button class="btn wine" id="ashare" type="button">Send it</button> '))
t = after(t, '<button class="btn wine" id="make">Make my assignment link</button>', '')
t = before(t, '</div></div></section></main>', B('recent', '<div id="recent"></div><p style="margin-top:26px;font-family:var(--sans)"><a href="teachers.html">More teacher tools</a></p>'))
REC = '''<script id="recjs">(function(){var K='v100-assign',g=V.el;function all(){try{var a=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function good(u){return typeof u==='string'&&u.indexOf(location.origin+location.pathname+'?s=')===0}
function draw(){var a=all().filter(function(x){return x&&good(x.u)});g('recent').innerHTML=a.length?'<h2 class="sec" style="margin-top:30px">My recent assignments</h2><p style="font-family:var(--sans)">Saved on this device so you can send one again.</p>'+a.map(function(x){return'<div class="acard"><div><b>Scales '+V.esc(x.s)+'</b><br>'+V.esc(x.d)+'</div><button class="btn line" type="button" data-kind="assignment" data-url="'+V.esc(x.u)+'" data-share="Your violin scales from your teacher:">Send again</button></div>'}).join(''):''}
if(!g('teacher').hidden){draw();g('make').addEventListener('click',function(){var u=g('link').value;if(g('out').hidden||!u)return;var a=all().filter(function(x){return x.u!==u});a.unshift({u:u,s:new URL(u).searchParams.get('s').split(',').join(', '),d:new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})});try{localStorage.setItem(K,JSON.stringify(a.slice(0,10)))}catch(e){}draw()});g('ashare').onclick=function(){V.share('Your violin scales from your teacher:',g('link').value,'assignment')}}})();</script>'''
t = re.sub(r'<script id="recjs">.*?</script>', '', t, flags=re.S).replace('\n</body>', REC + '\n</body>')
wr('assign.html', t)

OG2 = {}
exec(compile(rd('source/upgrade2.py'), 'source/upgrade2.py', 'exec'))

# ---------------------------------------------------------------- every page: menu, link preview, footer, scripts
OG = {'challenge.html': 'og-challenge.jpg', 'teachers.html': 'og-teachers.jpg', 'bingo.html': 'og-teachers.jpg', 'certificate.html': 'og-teachers.jpg', 'poster.html': 'og-teachers.jpg', 'embed.html': 'og-teachers.jpg', 'assign.html': 'og-teachers.jpg'}
OG.update(OG2)
names = sorted(f for f in glob.glob('*.html') if f != 'widget.html')
for fn in names:
    t = rd(fn)
    act = 'arpeggios.html' if fn.startswith('arpeggio-') else 'games.html' if fn.startswith('you-are-') else SUB.get(fn, fn)
    nav = ''.join(f'<a href="{h}"{" class=on" if h == act else ""}>{n}</a>' for h, n in NAV)
    t = re.sub(r'<nav class="nav">.*?</nav>', f'<nav class="nav">{nav}</nav>', t, flags=re.S)
    title = html.unescape(re.search(r'<title>(.*?)</title>', t, re.S).group(1)); desc = html.unescape(re.search(r'name="description" content="(.*?)"', t, re.S).group(1))
    m = re.match(r'scale-(\d+)', fn); img = f'og/{m.group(1)}.jpg' if m else 'og/' + OG.get(fn, 'og-home.jpg')
    url = SITE + ('' if fn == 'index.html' else fn)
    head = (f'<link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:site_name" content="100 Violin Scales"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}">'
            f'<meta property="og:image" content="{SITE}{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'
            '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="img/icon-192.png"><meta name="theme-color" content="#6b1c2e">')
    if fn in ('404.html', 'kit.html'): head = '<meta name="robots" content="noindex">'
    t = re.sub(r'<!--og:start-->.*?<!--og:end-->', '', t, flags=re.S)
    t = before(t, '</head>', B('og', head))
    t = t.replace('Links on the <a href="gear.html">Gear Guide</a> are affiliate links;', 'Links to Amazon on the <a href="gear.html">Gear Guide</a> and scale pages are affiliate links;')
    t = t.replace('<!--SHAREJS-->', '').replace('<script src="share.js"></script>', '')
    k = '<script src="catalog.js"></script>' if '<script src="catalog.js"></script>' in t else '<script src="app.js"></script>'
    t = after(t, k, '<script src="share.js"></script>').replace('</main></main>', '</main>')
    wr(fn, t)

wr('manifest.webmanifest', json.dumps({'name': '100 Violin Scales', 'short_name': 'Violin Scales', 'start_url': './index.html', 'display': 'standalone', 'background_color': '#fcf9f1', 'theme_color': '#6b1c2e', 'icons': [{'src': f'img/icon-{z}.png', 'sizes': f'{z}x{z}', 'type': 'image/png'} for z in (192, 512)]}, indent=1))
order = ['index.html', 'challenge.html', 'teachers.html'] + [f for f in names if f not in ('index.html', 'challenge.html', 'teachers.html', '404.html', 'kit.html') and not f.startswith('you-are-')]
wr('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{"" if u == "index.html" else u}</loc></url>\n' for u in order) + '</urlset>\n')

# ---------------------------------------------------------------- QR codes
from reportlab.graphics.barcode.qr import QrCodeWidget
def qr(url, out):
    w = QrCodeWidget(url, barLevel='M'); w.qr.make(); M = w.qr.modules; n = len(M)
    d = ''.join(f'M{x+4} {y+4}h1v1h-1z' for y in range(n) for x in range(n) if M[y][x])
    wr(out, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n+8} {n+8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h{n+8}v{n+8}H0z"/><path d="{d}"/></svg>')
qr(SITE, 'img/qr-home.svg')
for s in SC: qr(f"{SITE}scale-{s['num']:03d}.html", f"img/qr-{s['num']:03d}.svg")
print('pages', len(names))
for k, p, f, b in ARP: qr(SITE + f, f'img/qr-{f[:-5]}.svg')
