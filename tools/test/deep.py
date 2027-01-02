# Fast-forwards whole winters in the real page, with everything drawn now and then, and reports anything that throws and whether it keeps throwing. usage: deep.py folder seconds house
import sys,time,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page
D,SECS,HOUSE=sys.argv[1],float(sys.argv[2]),sys.argv[3]
P=Page(D); P.start(HOUSE,'mild',30)
P.js(r"""()=>{const G=oathwinter;window.DEEP={n:0,bad:{},stuck:0,
 step(k){const S=()=>G.S;for(let i=0;i<k;i++){let ok=true;try{G.tick(.05)}catch(e){ok=false;this.log('tick',e)}if(ok)this.stuck=0;else if(++this.stuck===20){console.error('FROZEN for 20 frames in a row on day '+S().e.n+' t '+S().t.toFixed(0));}
   this.n++;if(this.n%45===0){try{G.render()}catch(e){this.log('render',e)}}if(this.n%14===0){try{this.act()}catch(e){this.log('act',e)}}if(S().over||!G.playing)return'over'}return S().e.n+'/'+S().t.toFixed(0)},
 log(w,e){const s=w+': '+(e&&e.stack||e);const k=s.slice(0,170);if(!this.bad[k]){this.bad[k]=0;console.error(s.slice(0,1000))}this.bad[k]++},
 act(){if(oathUI.tab==='dusk'||oathUI.tab==='dawn'){this.d=(this.d||0)+1;const b=[...document.querySelectorAll('#pBody .opts button,#pBody .pri,#pBody .dyL')].filter(b=>!/Stop here/.test(b.textContent));(b[Math.random()*b.length|0]||{click(){oathUI.close()}}).click();return}if(Daybook.asleep(G.S))return;const S=G.S,R=Math.random,pick=a=>a[a.length*R()|0],me=S.me,mine=G.mineList(),H=S.house[me];if(G.paused)oathUI.setPause(false);if(G.speed!==4)oathUI.setSpeed(4);
  const c=Saga.card(S);if(c){oathUI.open('card');const b=[...document.querySelectorAll('#pBody .opts button')];if(b.length)pick(b).click();{const w=document.querySelector('.seal');if(w&&!w.disabled)w.dispatchEvent(new MouseEvent('click',{detail:0,bubbles:true}))}const g=document.querySelector('#pBody .pri');if(g)g.click();oathUI.close()}else if(R()<.06){oathUI.open(pick(['pack','keep','houses','watchers','journal','captives']));oathUI.close()}else if(R()<.05&&mine.length){oathUI.open('person',pick(mine).id);oathUI.close()}
  const x=R();if(x<.12){const u=pick(S.units);G.lookAt(u,8+R()*70);G.cam.yaw=R()*6}else if(x<.16){G.cam.follow=pick(S.units).id}else if(x<.2){G.lookAt({x:R()*200-100,z:R()*200-100},20+R()*80)}else if(x<.21){G.ascend(!Olympus.aloft)}else if(x<.215)G.cam.tilt=R()-.5;
  for(const u of mine){if(u.o.k==='idle'&&!u.down&&R()<.4)Sim.order(S,u,{k:'gather',auto:1});if(!u.gear.w&&Sim.sworn(u)&&R()<.05)u.gear.w=pick(['axe','sword','spear','bow','maul'].filter(k=>Gear.ITEMS[k]))}
  if(R()<.03){for(const k of ['food','water','wood'])H[k]=Math.max(H[k],90);H.iron+=6;H.hide+=6;for(const k of Object.keys(Gear.GOODS))H[k]=(H[k]||0)+3}
  if(R()<.03){const w=Object.keys(Gear.WORKS).filter(k=>(!Gear.WORKS[k].h||Gear.WORKS[k].h===me)&&H.works[k]==null);if(w.length)Duo.act('build',[pick(w),mine.filter(u=>!u.down).slice(0,2).map(u=>u.id)],()=>{})}
  if(R()<.02){const r=pick(Gear.RECIPES),u=mine.find(u=>!u.down&&Sim.sworn(u));if(u)Duo.act('craft',[r.id,u.id],()=>{})}
  const foe=pick(Sim.IDS.filter(h=>h!==me&&Sim.count(S,h)));if(foe&&S.e.n>1&&R()<.015&&!Sim.hostile(S,me,foe))Saga.war(S,me,foe);
  if(R()<.05){const f=S.units.filter(u=>!u.down&&Sim.sworn(u)&&Sim.hostile(S,me,u.house));if(f.length)mine.filter(u=>Sim.sworn(u)&&!u.down&&u.hp>u.max*.5).slice(0,5).forEach(u=>Sim.order(S,u,{k:'attack',id:pick(f).id}))}
  if(R()<.02){const u=mine.find(u=>Sim.sworn(u)&&!u.down);if(u){G.sel.clear();G.sel.add(u.id);G.stdOrder();}}
  if(R()<.05){const u=pick(mine);if(u&&!u.down&&Sim.sworn(u)){G.sel.clear();G.sel.add(u.id);R()<.6?G.hunt():G.snares()}}
  if(R()<.03){const u=pick(mine),r=pick(Land.REGIONS);if(u&&!u.down&&Sim.sworn(u)&&!S.places[r.id])Sim.order(S,u,{k:'search',place:r.id})}
  if(R()<.04){const u=pick(S.units);if(u&&!u.down)Sim.ability(S,u)}
  if(R()<.02){const caps=Hold.caps(S);if(caps.length)R()<.6?Duo.act('doom',[pick(caps).id],()=>{}):Duo.act('oath',[pick(caps).id],()=>{})}if(R()<.004)Duo.act('bury',[],()=>{});if(R()<.01&&foe)Duo.act('deal',[foe,pick(['truce','trade','ally','gift','news','praise','war','demand'])],()=>{});if(R()<.02&&S.gods)Duo.act('invoke',[pick(['gift','sight','calm','goods','arms','curse'])],()=>{});
  if(R()<.02)S.wx.until=0;if(R()<.006){oathSleep(true);oathSleep(false);oathUI.setPause(false)}G.sel.clear();for(const u of mine)if(R()<.2)G.sel.add(u.id)}}}""")
T=time.time(); last=None
while time.time()-T<SECS:
    r=P.js('DEEP.step(150)')
    if r=='over':
        print('winter over on',last,flush=True); P.js("()=>{document.getElementById('end').hidden=true}"); P.start(HOUSE,'mild',30)
    last=r
print('reached',last,'frames',P.js('DEEP.n'),'memory',P.js('()=>{const m=oathwinter.gl.info.memory;return m.geometries+" geo "+m.textures+" tex "+oathwinter.gl.info.programs.length+" prog "+(performance.memory.usedJSHeapSize/1e6|0)+" MB"}'),json.dumps(P.js('DEEP.bad'))[:3000]); P.close()
