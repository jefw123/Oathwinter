# Shared page starter for tests: a real page on the phone app's address, draw loop off.
import os,time,sys
from playwright.sync_api import sync_playwright
GAME=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','game')
MAC=sys.platform=='darwin'; CHROME=os.environ.get('CHROME') or ('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' if MAC else '/usr/bin/google-chrome')
HOST='https://appassets.androidplatform.net/'; TY={'.woff2':'font/woff2','.css':'text/css','.js':'text/javascript','.html':'text/html','.png':'image/png','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg'}
class Page:
    def __init__(s,D,W=390,H=844,quiet=True,dpr=1,extra='',shell=True,v=8):
        s.D=os.path.abspath(D); s.err={}; s.pw=sync_playwright().start()
        s.b=s.pw.chromium.launch(executable_path=CHROME,args=['--use-gl=angle','--use-angle='+('metal' if MAC else 'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-networking','--enable-precise-memory-info','--js-flags=--expose-gc','--remote-debugging-port=%d'%(9300+os.getpid()%500)])
        s.c=s.b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=dpr); pg=s.pg=s.c.new_page(); pg.set_default_timeout(600000)
        pg.on('pageerror',lambda e:s.bad('page '+str(e)+'\n'+(e.stack or ''))); pg.on('console',lambda m:s.bad('console '+m.text) if (m.type=='error' or 'GL_INVALID' in m.text or 'WebGL: ' in m.text) and 'ERR_' not in m.text and '404' not in m.text else None); pg.route('**/*',s.route)
        app="window.OathApp={save(){},load(){return ''},copy(){},paste(){return ''},ready(){},info(){return JSON.stringify({v:%d,state:'ok',name:'t'})},check(){},restart(){},fetchShell(){}};"%v if shell else ''
        pg.add_init_script("window.addEventListener('unhandledrejection',e=>console.error('REJ',e.reason&&e.reason.stack));"+("window.__quiet=1;" if quiet else '')+app+(('window.__land=%s;'%os.environ['OL']) if os.environ.get('OL') else '')+extra)
        pg.goto(HOST+'index.html'); t0=time.time()
        while not pg.evaluate('!!(window.oathwinter&&oathwinter.ready)'):
            pg.wait_for_timeout(400)
            if time.time()-t0>(25 if s.err else 300): s.close(); raise SystemExit('the page did not start')
    def bad(s,t):
        k=t.split('\n')[0][:200]
        if k not in s.err: s.err[k]=0; print('!!',t[:1100],flush=True)
        s.err[k]+=1
    def route(s,r):
        u=r.request.url
        if u.startswith(HOST):
            p=os.path.join(s.D,u[len(HOST):].split('?')[0] or 'index.html')
            if os.path.exists(p): return r.fulfill(body=open(p,'rb').read(),content_type=TY.get(os.path.splitext(p)[1],'text/plain'))
        r.fulfill(status=404,body='')
    def js(s,c,a=None): return s.pg.evaluate(c,a) if a is not None else s.pg.evaluate(c)
    def start(s,house='hestia',mode='gentle',t=60,gore=2):
        s.js("""([h,m,t])=>{const G=oathwinter;oathUI.begin(Saga.start(Sim.newGame(h,{mode:m,nights:20,five:true})));G.S.t=t;let n=0;while(Saga.card(G.S)&&n++<8){oathUI.open('card');const b=document.querySelector('#pBody .opts button');if(!b)break;b.click();const g=document.querySelector('#pBody .pri');if(g)g.click();}oathUI.close();for(let i=0;i<10;i++)G.tick(.05);}""",[house,mode,t])
    def shot(s,f): s.js("oathwinter.render()"); s.pg.screenshot(path=f)
    def close(s): s.b.close(); s.pw.stop()
