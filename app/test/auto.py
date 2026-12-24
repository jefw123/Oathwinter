# The updater as the player meets it: an update arriving on the first screen, in mid-game, and one that won't start. usage: auto.py <folder with index.html>
import os,sys,time
from playwright.sync_api import sync_playwright
os.chdir(sys.argv[1]); H='https://appassets.androidplatform.net/'; TY={'.woff2':'font/woff2','.css':'text/css','.js':'text/javascript','.html':'text/html','.png':'image/png','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg'}
def route(r):
    p=r.request.url[len(H):].split('?')[0] if r.request.url.startswith(H) else None
    if p is None or not os.path.exists(p): r.fulfill(status=404,body=''); return
    r.fulfill(body=open(p,'rb').read(),content_type=TY.get(os.path.splitext(p)[1],'text/plain'))
MOCK="""window.__quiet=1;var g=window.g=k=>JSON.parse(sessionStorage.getItem(k)||'null'),p=window.p=(k,v)=>sessionStorage.setItem(k,JSON.stringify(v));if(!g('n'))p('n',{v:2,state:'ok',notes:''});
window.OathApp={save(s){p('save',s)},load(){return g('save')||''},copy(){},paste(){return''},ready(){},info(){return JSON.stringify(g('n'))},check(){},fetchShell(){},restart(){p('restarts',(g('restarts')||0)+1);const n=g('n');if(n.stuck)p('n',{...n});else p('n',{v:n.next,state:'ok',notes:''});location.reload()}};
window.arrive=(v,x={})=>{p('n',{v:g('n').v,state:'ready',next:v,notes:'Boats on the river',...x});oathNews()}"""
bad=0
def ok(t,x,extra=''):
    global bad; bad+=not x; print('ok  ' if x else 'FAIL',t,'' if x else extra)
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-networking']); pg=b.new_context(viewport={'width':390,'height':844}).new_page(); pg.set_default_timeout(90000); pg.on('pageerror',lambda e:print('ERR',str(e)[:300])); pg.route('**/*',route); pg.add_init_script(MOCK)
    up=lambda:pg.wait_for_function('window.oathwinter&&oathwinter.ready&&!window.__old'); ev=pg.evaluate; pg.goto(H+'index.html'); up(); ver=lambda:ev("document.getElementById('bVer').textContent")
    ok('first screen shows the version',ver()=='Version 2, up to date',ver()); ev('window.__old=1;arrive(3)'); ok('says it is switching',ver()=='Switching to version 3',ver()); time.sleep(2.2); up(); ok('switched by itself',ver()=='Just updated to version 3' and ev("g('restarts')")==1,ver())
    ev("oathUI.begin();oathwinter.S.saga.queue.length=0;for(let i=0;i<90;i++)oathwinter.tick(.05);arrive(4)"); time.sleep(2); ok('leaves a game alone',ev("oathwinter.playing&&g('restarts')==1")); t=ev('oathwinter.S.t')
    ev("oathSleep(true);oathSleep(false)"); time.sleep(.6); ok('a quick look at another app changes nothing',ev("oathwinter.playing&&g('restarts')==1"))
    ev("const D=Date.now;oathSleep(true);Date.now=()=>D()+400000;window.__old=1;oathSleep(false)"); time.sleep(1); up(); s=ev("[oathwinter.playing,oathwinter.paused,oathwinter.S.t,g('restarts'),JSON.parse(OathApp.info()).v]"); ok('after a while away: new version, same game, paused',s[0] and s[1] and abs(s[2]-t)<2 and s[3]==2 and s[4]==4,s)
    ev("oathwinter.paused=false;arrive(5)"); time.sleep(.3); ev("document.getElementById('bQuit').click()"); ok('switches when you leave the game',ver()=='Switching to version 5',ver()); ev('window.__old=1'); time.sleep(2.2); up(); ok('and the winter is still there',ev("g('restarts')==3&&!document.getElementById('bResume').hidden&&!oathwinter.playing"))
    ev("window.__old=1;arrive(6,{stuck:1})"); time.sleep(2.2); up(); time.sleep(3.5); ok("one that won't take is tried once, then left to a tap",ev("g('restarts')")==4 and 'Restart now' in ver(),[ev("g('restarts')"),ver()])
    b.close()
print('all fine' if not bad else f'{bad} problems')
