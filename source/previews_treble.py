"""Link-preview pictures for the all-instrument pages. Run from the repo root after build_treble.js."""
import subprocess, json, re, os
from playwright.sync_api import sync_playwright
src = open('source/previews.py', encoding='utf-8').read(); CSS = re.search(r"CSS = '''(.*?)'''", src, re.S).group(1)
CSS += '.p{height:auto;padding:30px 24px;color:#211c1c}.p:after{display:none}.p svg{width:100%;display:block}h1{font-size:82px}'
J = json.loads(subprocess.check_output(['node', '-e', '''
const T=require(process.cwd()+'/treble.js');const N={flute:'Flute',oboe:'Oboe',clarinet:'Clarinet','alto-sax':'Alto Sax','tenor-sax':'Tenor Sax',trumpet:'Trumpet','french-horn':'French Horn',recorder:'Recorder',guitar:'Guitar',mandolin:'Mandolin',piano:'Piano Right Hand',bells:'Bells',voice:'Vocal'};
const O=Object.keys(N).map(i=>['tr-'+i,'FREE SHEET MUSIC AND PLAY-ALONG',N[i]+' Scales','All 12 keys, plus minor, blues and more',T.svg(T.build(T.inst(i),T.mod(10-T.inst(i).t,12),'major',1),{width:640,max:4}),'No sign-up']);
const s=(i,p,t,o)=>T.svg(T.build(T.inst(i),p,t,o),{width:640,max:4});
O.push(['tr-hub','FREE FOR EVERY MUSICIAN','Treble Clef Scales','Flute, sax, trumpet, violin, voice and more',s('flute',7,'major',1),'Pick your instrument']);
O.push(['tr-band','ONE LINK FOR THE WHOLE GROUP','Play Together','Every instrument sees its own part, in its own key',s('trumpet',0,'major',1),'Tap your instrument']);
O.push(['tr-race','60-SECOND GAME','Treble Clef Note Race','How many notes can you name in one minute?',s('flute',3,'blues',1),'Beat my score']);
console.log(JSON.stringify(O))''']))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(viewport={'width': 1200, 'height': 630})
    for n, k, h, s, v, r in J:
        g.set_content(f'<meta charset=utf-8><style>{CSS}</style><div><div class=k>{k}</div><h1>{h}</h1><div class=b>{s}</div></div><div class=p>{v}</div><div class=u><span>FreeViolinScales.com</span><span>{r}</span></div>'); g.screenshot(path=f'og/{n}.jpg', type='jpeg', quality=80)
    b.close()
