# An older saved game carried on with these files, and the page without the phone app round it. usage: oldsave.py folder save.json
import sys,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page
D,F=sys.argv[1:3]; s=json.load(open(F)); S=s
P=Page(D,390,844,shell=False,extra="window.OathApp={save(s){window.__s=s},load(){return window.__OLD},copy(){},paste(){return ''},ready(){},info(){return JSON.stringify({v:11,state:'ok',name:'t'})},check(){},restart(){},fetchShell(){}};window.__OLD=%s;"%json.dumps(json.dumps(S)))
print('carry on:',P.js("()=>{const b=document.getElementById('bResume');return b&&!b.hidden?b.textContent:'no button'}")); P.js("()=>document.getElementById('bResume').click()"); P.pg.wait_for_timeout(800)
print(P.js("""()=>{const G=oathwinter,S=G.S,t=S.t;let n=0;UI.setPause(false);while(n++<9000){G.tick(.05);if(n%450===0)G.render();const c=Saga.card(S);if(c&&n%200===0)Saga.choose(S,0);if(G.paused)UI.setPause(false)}return JSON.stringify({from:Math.round(t),to:Math.round(S.t),day:S.e.n,fire:S.saga.fire&&S.saga.fire.tale,units:S.units.length,over:S.over&&S.over.how})}""")); print(P.err); P.close()
P=Page(D,390,844,shell=False); P.start('boreas','gentle',470); print(P.js("()=>{const G=Game;for(let i=0;i<2400;i++){G.tick(.05);if(i%300===0)G.render()}return JSON.stringify({t:Math.round(G.S.t),fire:G.S.saga.fire.tale,app:!!window.OathApp})}")); print(P.err); P.close()
