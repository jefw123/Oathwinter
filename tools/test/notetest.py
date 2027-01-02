# The folded goal and the notes, as a phone shows them: notetest.py W H out [app]
import sys,base64; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page,GAME
from PIL import Image
W,H,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; app=len(sys.argv)>4; S=[]
X="window.__guide=1;window.__land=1005;"+("window.OathApp={save(){},load(){return ''},copy(s){window.__c=s},paste(){return ''},ready(){},info(){return JSON.stringify({v:63,state:'ok',name:'1.4',app:5})},check(){},restart(){},fetchShell(){},send(n,m,b){window.__s=[n,m,b]},keep(n,m,b){window.__k=[n,m,b];return 'ok'}};" if app else '')
P=Page(GAME,W,H,dpr=2,extra=X+"try{localStorage.setItem('oathwinter-tips','off')}catch(e){}",shell=not app); pg=P.pg; P.start('boreas','mild',60)
P.js("()=>{for(const b of document.querySelectorAll('button'))if(/I know how/.test(b.textContent))b.click();UI.close();Game.S.saga.queue.length=0;window.go=n=>{for(let i=0;i<n;i++){Game.S.saga.queue.length=0;Game.tick(.05);if(i%5==0)Game.render()}UI.draw();Game.render()};Game.paused=false;go(40)}")
def snap(n): pg.wait_for_timeout(300); pg.screenshot(path='/tmp/_o.png'); S.append(Image.open('/tmp/_o.png').convert('RGB')); print(n)
snap('open'); pg.click('#bFold'); P.js("()=>go(3)"); snap('folded')
P.js("()=>{Game.S.saga.goal=(Game.S.saga.goal||0)+1;go(2)}"); pg.wait_for_timeout(700); snap('new goal'); P.js("()=>go(2)")
pg.click('#bNote'); pg.wait_for_timeout(2500); snap('writing'); pg.fill('#notesB textarea','Edrik walks through this wall. Also the torch here is floating.')
b=pg.locator('.nPic canvas').bounding_box(); pg.mouse.move(b['x']+b['width']*.3,b['y']+b['height']*.4); pg.mouse.down(); import math
for i in range(26): a=i/25*6.3; pg.mouse.move(b['x']+b['width']*(.45+.16*math.cos(a)),b['y']+b['height']*(.42+.09*math.sin(a)))
pg.mouse.up(); snap('drawn'); pg.click('#notesG .pri'); pg.wait_for_timeout(900); print('open after save',P.js("()=>[Notes.on,Notes.n,Game.paused]"))
P.js("()=>{UI.open('court');go(3)}"); pg.wait_for_timeout(300); P.js("()=>Notes.write()"); pg.wait_for_timeout(2500); pg.fill('#notesB textarea','A second one, from the Court page'); pg.click('#notesG .pri'); pg.wait_for_timeout(900); P.js("()=>{UI.close();Notes.list()}"); pg.wait_for_timeout(900); snap('list')
r=P.js("async()=>{const L=await Notes.all();return {n:L.length,pics:L.map(n=>n.pic&&n.pic.length),saves:L.map(n=>n.save.length),facts:L[0].facts,html:Notes.file(L),text:Notes.text(L)}}"); open('/tmp/notes_test.html','w').write(r['html']); print(r['pics'],r['saves'],len(r['html'])); print(r['text'][:900]); print(r['facts'])
if app: pg.click('.nActs .pri'); pg.wait_for_timeout(600); snap('sent?'); print('sent',P.js("()=>window.__s&&[window.__s[0],window.__s[1],window.__s[2].length]")); open('/tmp/notes_sent.html','wb').write(base64.b64decode(P.js("()=>window.__s[2]")))
for i,u in enumerate(P.js("async()=>(await Notes.all()).map(n=>n.pic)")): open(f'/tmp/note_pic{i}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
w,h=S[0].size; c=len(S) if W<H else 2; im=Image.new('RGB',(w*c,h*((len(S)+c-1)//c))); [im.paste(x,((i%c)*w,(i//c)*h)) for i,x in enumerate(S)]; im=im.resize((im.width//2,im.height//2)); im.save(out,quality=88); print(P.err); P.close()
