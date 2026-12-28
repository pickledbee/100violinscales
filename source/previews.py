"""Draw the link-preview pictures and app icons. Run from the repo root."""
import json, re, os, html
from playwright.sync_api import sync_playwright
root = os.getcwd(); os.makedirs('og', exist_ok=True)
SC = json.loads(re.search(r'setupHome\((\[.*?\])\);', open('index.html', encoding='utf-8').read(), re.S).group(1))
CSS = '''*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:linear-gradient(150deg,#6b1c2e,#4f1220);color:#fff;font-family:"Crimson Text",serif;padding:44px 56px;display:flex;flex-direction:column;justify-content:space-between}
.k{font:600 25px "Fira Sans";letter-spacing:.1em;color:#e9d6ad}h1{font-size:74px;line-height:1;margin:6px 0}.b{font:500 31px "Fira Sans";color:#e9d6ad}.p{background:#fff;border-radius:16px;padding:16px 24px;height:270px;overflow:hidden}.p{position:relative}.p:after{content:'';position:absolute;left:0;right:0;bottom:0;height:62px;background:linear-gradient(rgba(255,255,255,0),#fff 75%)}.p img{width:100%;display:block}.u{font:600 29px "Fira Sans";display:flex;justify-content:space-between}'''
def doc(k, h, b, img, r): return f'<style>{CSS}</style><div><div class=k>{k}</div><h1>{h}</h1><div class=b>{b}</div></div>' + (f'<div class=p><img src="file://{root}/img/{img}.svg"></div>' if img else '') + f'<div class=u><span>FreeViolinScales.com</span><span>{r}</span></div>'
E = html.escape
J = [(f"{s['num']:03d}", doc(f"FREE VIOLIN SCALE {s['num']} OF 100", E(s['title']), E(s['bowing']), f"s{s['num']:03d}", 'Play along free')) for s in SC]
J += [('og-home', doc('FREE FOR EVERY VIOLINIST', '100 Violin Scales', 'Positions 1 to 5, every bowing, with play-along audio', 's091', 'New challenge every Monday')),
      ('og-challenge', doc('NEW EVERY MONDAY', 'The Weekly Scale Challenge', 'Three levels. Seven days. A few minutes a day.', 's095', 'Join in free')),
      ('og-teachers', doc('FOR VIOLIN TEACHERS', 'Free Studio Tools', 'Assignment links, scale bingo, certificates and a weekly challenge', 's038', 'No accounts'))]
ARP = json.load(open('source/arpeggios.json', encoding='utf-8')); WHO = json.load(open('source/who.json', encoding='utf-8'))
J += [(f'arp-{i+1:02d}', doc('FREE VIOLIN ARPEGGIO', E(k) + ' Arpeggio', E(p.capitalize()) + ', two octaves', im, 'Play along free')) for i, (k, p, f, im) in enumerate(ARP)]
BIG = '<div style="font:700 92px/1.05 Crimson Text;padding:20px 0">%s</div>'
def card(k, big, sub, r): return f'<style>{CSS}</style><div class=k>{k}</div><div>' + BIG % big + f'<div class=b style="font-size:42px">{sub}</div></div><div class=u><span>FreeViolinScales.com</span><span>{r}</span></div>'
J += [('og-game', card('60-SECOND EAR TRAINING GAME', 'Name That Scale', 'Major or minor? Listen and answer.', 'Beat my score')), ('og-which', card('SIX QUICK QUESTIONS', 'Which Violin Scale Are You?', 'Eight possible scales. One is you.', 'Take the quiz')), ('og-find', card('THREE QUICK QUESTIONS', 'Find My Scale', 'The right violin scale for today, in 5, 10 or 20 minutes', 'Free'))]
J += [(f'who-{k}', card('WHICH VIOLIN SCALE ARE YOU?', 'I got ' + E(v[0]), E(v[2]), 'Which one are you?')) for k, v in WHO.items()]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for n, d in J:
        open('/tmp/og.html', 'w', encoding='utf-8').write('<!DOCTYPE html><meta charset=utf-8>' + d); pg.goto('file:///tmp/og.html'); pg.screenshot(path=f'og/{n}.jpg', type='jpeg', quality=80)
    for z in (192, 512):
        pg.set_viewport_size({'width': z, 'height': z}); pg.set_content(f'<body style="margin:0;width:{z}px;height:{z}px;background:#6b1c2e;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:700 {z*.42}px/0.95 Crimson Text">100<span style="font:600 {z*.13}px Fira Sans;color:#e9d6ad;margin-top:{z*.05}px">SCALES</span>'); pg.screenshot(path=f'img/icon-{z}.png')
    b.close()
