# Plays the real page like a restless person: taps, drags, pinches, long presses, buttons, cards. Reports the first errors and whether the valley still answers. usage: monkey.py folder seconds seed [lose]
import sys,os,time,json,random
from playwright.sync_api import sync_playwright
D,SECS,SEED=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); LOSE='lose' in sys.argv; os.chdir(D); random.seed(SEED)
HOST='https://appassets.androidplatform.net/'; TY={'.woff2':'font/woff2','.css':'text/css','.js':'text/javascript','.html':'text/html','.png':'image/png','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg'}
def route(r):
    u=r.request.url
    if u.startswith(HOST):
        p=u[len(HOST):].split('?')[0] or 'index.html'
        if os.path.exists(p): return r.fulfill(body=open(p,'rb').read(),content_type=TY.get(os.path.splitext(p)[1],'text/plain'))
    r.fulfill(status=404,body='')
errs={}
def bad(k,t):
    t=t[:900]; key=t.split('\n')[0][:200]
    if key not in errs: errs[key]=0; print('!!',k,t)
    errs[key]+=1
MON=r"""window.MON=(()=>{let seed=%d;const R=(a=0,b=1)=>{seed=(seed*16807)%%2147483647;return a+seed/2147483647*(b-a)},pick=a=>a[R(0,a.length)|0],G=oathwinter,m=document.getElementById('map');let id=10,step=0;const bad=[];
const ev=(t,i,x,y,prim=true)=>m.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:i,clientX:x,clientY:y,isPrimary:prim,pointerType:'touch',button:t==='pointermove'?-1:0,buttons:1}));m.setPointerCapture=()=>{};
const run=(n,d=.05)=>{for(let i=0;i<n;i++){try{G.tick(d)}catch(e){bad.push('tick: '+(e&&e.stack||e));break}}};
const spot=()=>[R(20,innerWidth-20),R(150,innerHeight-260)];
const A={tap(){const[x,y]=spot(),i=++id;ev('pointerdown',i,x,y);ev('pointerup',i,x,y)},drag(){let[x,y]=spot();const i=++id,dx=R(-14,14),dy=R(-14,14);ev('pointerdown',i,x,y);for(let k=0;k<8;k++){x+=dx;y+=dy;ev('pointermove',i,x,y);run(1,.03)}ev('pointerup',i,x,y)},
pinch(){const[x,y]=spot(),a=++id,b=++id,s=R(-6,6);ev('pointerdown',a,x,y);ev('pointerdown',b,x+60,y+50,false);for(let k=0;k<7;k++){ev('pointermove',a,x-k*s,y,true);ev('pointermove',b,x+60+k*s,y+50+k*s,false);run(1,.03)}ev('pointerup',b,x+60,y+50,false);ev('pointerup',a,x,y)},
hold(){const[x,y]=spot(),i=++id;ev('pointerdown',i,x,y);return new Promise(r=>setTimeout(()=>{ev('pointerup',i,x,y);const b=[...document.querySelectorAll('#pop button')];if(b.length&&R()<.7)pick(b).click();r()},470))},
who(){const u=G.S.units.filter(u=>u.house===G.S.me);if(u.length){const v=pick(u);if(R()<.7)G.sel.clear();G.sel.add(v.id);if(R()<.4)G.lookAt(v,R(8,40))}},all(){document.getElementById('bAll')?.click()},cmd(){const b=[...document.querySelectorAll('#cmd button')].filter(b=>!b.disabled&&!b.hidden);if(b.length)pick(b).click()},
tab(){const b=[...document.querySelectorAll('#tabs button')];pick(b).click();for(let k=0;k<3;k++){const c=[...document.querySelectorAll('#pBody button:not([disabled])')];if(c.length&&R()<.8)pick(c).click()}{const w=document.querySelector('.seal');if(w&&!w.disabled&&R()<.6)w.dispatchEvent(new MouseEvent('click',{detail:0,bubbles:true}))}if(R()<.8)oathUI.close()},card(){const c=Saga.card(G.S);if(c){oathUI.open('card');const b=[...document.querySelectorAll('#pBody .opts button')];if(b.length)pick(b).click();const g=document.querySelector('#pBody .pri');if(g)g.click();oathUI.close()}},
sky(){G.ascend(!Olympus.aloft);run(6);if(Olympus.aloft)G.ascend(false)},speed(){document.getElementById('bSpeed').click()},pause(){oathUI.setPause(!G.paused)},war(){const S=G.S,x=pick(['hestia','boreas','pan'].filter(h=>h!==S.me&&Sim.count(S,h)));if(x&&!Sim.hostile(S,S.me,x))Saga.war(S,S.me,x)},gear(){const S=G.S;for(const u of S.units)if(!u.gear.w&&R()<.5)u.gear.w=pick(['axe','sword','spear','bow'])},attack(){G.sel.clear();G.mineList().filter(u=>Sim.sworn(u)&&!u.down).slice(0,4).forEach(u=>G.sel.add(u.id));G.attack()},sleep(){oathSleep(true);oathSleep(false);oathUI.setPause(false)}};
const W={tap:9,drag:7,pinch:4,hold:2,who:8,all:1,cmd:7,tab:3,card:3,sky:.5,speed:.6,pause:.3,war:.15,gear:.2,attack:1.2,sleep:.3},names=Object.keys(W),tot=names.reduce((s,k)=>s+W[k],0);
return{bad,async go(n){for(let i=0;i<n;i++){if(!G.playing||G.S.over){oathUI.begin(Saga.start(Sim.newGame(pick(['hestia','boreas','pan']),{mode:pick(['gentle','mild','harsh']),nights:20})));document.getElementById('end').hidden=true;G.S.t=R(0,1)<.5?0:Sim.CYCLE*R(1,14)}let q=R(0,tot),k=names[0];for(const w of names){if((q-=W[w])<0){k=w;break}}try{await A[k]()}catch(e){bad.push(k+': '+(e&&e.stack||e))}if(G.paused&&R()<.5)oathUI.setPause(false);run(R(4,14)|0,.05);if(++step%%12===0){try{G.render()}catch(e){bad.push('render: '+(e&&e.stack||e))}}}return bad.splice(0)},
answers(){oathUI.close();document.getElementById('help').hidden||document.getElementById('bClose').click();if(Olympus.aloft)G.ascend(false);G.cam.go=null;G.cam.follow=null;run(3);const S=G.S,a=[G.cam.x,G.cam.z,G.cam.yaw,G.cam.ring?G.cam.ring.f||0:0],t=S.t,i=++id;ev('pointerdown',i,190,400);for(let k=1;k<9;k++)ev('pointermove',i,190+k*12,400+k*8);ev('pointerup',i,290,470);const moved=Math.hypot(G.cam.x-a[0],G.cam.z-a[1])+Math.abs(G.cam.yaw-a[2])*8+Math.abs((G.cam.ring?G.cam.ring.f||0:0)-a[3])*3;oathUI.setPause(false);oathUI.close();const c=Saga.card(S);run(10);const fin=[G.cam.x,G.cam.z,G.cam.d,G.cam.yaw,...G.cam3.position.toArray(),...S.units.flatMap(u=>[u.x,u.z,u.hp,u.heat])].every(Number.isFinite);return{fin,moved:+moved.toFixed(2),ran:+(S.t-t).toFixed(2),over:!!S.over,busy:oathUI.busy,day:S.e.n,units:S.units.length}}}})();0"""%(SEED*7919+13)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-networking'])
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); pg=c.new_page(); pg.set_default_timeout(120000); pg.on('pageerror',lambda e:bad('page',str(e)+'\n'+(e.stack or ''))); pg.on('console',lambda m:bad('console',m.text) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None); pg.route('**/*',route)
    pg.add_init_script("window.addEventListener('unhandledrejection',e=>console.error('REJ',e.reason&&e.reason.stack));window.__quiet=1;window.OathApp={save(){},load(){return ''},copy(){},paste(){return ''},ready(){},info(){return JSON.stringify({v:7,state:'ok',name:'t'})},check(){},restart(){},fetchShell(){}};"); pg.goto(HOST+'index.html'); pg.wait_for_function('window.oathwinter&&oathwinter.ready',timeout=120000); pg.evaluate(MON); T=time.time(); n=0
    while time.time()-T<SECS:
        for e in pg.evaluate('MON.go(12)'): bad('caught',e)
        n+=12
        if n%240==0:
            r=pg.evaluate('MON.answers()'); 
            if r['moved']<1 or (r['ran']<.2 and not r['over']): print('NOT ANSWERING',n,r)
    print('done',n,'actions',pg.evaluate('MON.answers()'),{k[:120]:v for k,v in errs.items()}); b.close()
