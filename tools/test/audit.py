# The five and the household, sent everywhere from the blue castle with the real physics, orders changed half way. audit.py folder land trips [save]
import sys,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page
D,land,N=sys.argv[1],sys.argv[2],int(sys.argv[3]); save=sys.argv[4] if len(sys.argv)>4 else None
if save:
    s=json.load(open(save)); P=Page(D,412,915,shell=False,extra="window.__guide=1;window.__land=%s;window.OathApp={save(s){},load(){return window.__OLD},copy(){},paste(){return ''},ready(){},info(){return JSON.stringify({v:11,state:'ok',name:'t'})},check(){},restart(){},fetchShell(){}};window.__OLD=%s;"%(s['land'],json.dumps(json.dumps(s)))); P.js("()=>document.getElementById('bResume').click()"); P.pg.wait_for_timeout(900)
else:
    P=Page(D,412,915,extra='window.__guide=1;window.__land=%s;'%land); P.start('boreas','mild',30)
r=P.js("""(N)=>{const S=Game.S,O={trips:0,tele:[],stall:[],lost:[],eff:[],react:[],turn:0,changed:0};let sd=7;const R=()=>{sd=sd*16807%2147483647;return sd/2147483647};Game.paused=true;S.saga.queue.length=0;
 for(const k of ['Saga','Gods','Works','Hold','Wild','Siege','Rivals','Treason'])if(window[k]||eval('typeof '+k)!=='undefined'){try{eval(k).tick=()=>{}}catch(e){}}S.wx.kind='clear';S.wx.until=1e9;S.wx.fall=0;S.wx.wind=2;
 const P=Keep.plan('boreas'),f=P.nodes[P.foot],C=Land.CAMPS[P.s],us=S.units.filter(u=>u.house==='boreas'&&!u.down);S.units.splice(0,S.units.length,...us);
 const T=[];for(const n of S.nodes){const d=Math.hypot(n.x-C.x,n.z-C.z);if(d<75){const p=Sim.__spot(S,us[0],n);T.push(['node '+n.look,{x:p.x,z:p.z,l:0}])}}
 for(let a=0;a<24;a++)for(const r of [20,27,36,48]){const x=C.x+Math.cos(a/24*6.283)*r,z=C.z+Math.sin(a/24*6.283)*r;if(Path.fits(x,z)&&!Keep.at({x,z,l:0}))T.push(['ring '+r+' '+a*15,{x,z,l:0}])}
 const I=P.nodes.filter(n=>!n.out&&n.room!=='lost'&&P.dist[P.gateIn][n.id]<1e8&&!/^(s|ws|st)\\d/.test(n.room)&&(!S.court||!S.court.boreas.stead||Steading.num?true:true)).map(n=>['room '+n.room+' '+n.id,{x:n.x,z:n.z,l:n.l}]);
 const st=Phys.step,why={};const J=new Map();
 const length=(u,t)=>{try{const ku=Keep.at(u),kt=Keep.at(t);const leg=(ax,az,bx,bz)=>{let s=0;const p=Path.plan(S,ax,az,bx,bz,0,[]);let x=ax,z=az;for(const q of p){s+=Math.hypot(q.x-x,q.z-z);x=q.x;z=q.z}return s};if(!ku&&!kt)return leg(u.x,u.z,t.x,t.z);const A=Keep.nearest(P,ku?u:t);if(ku&&kt)return P.dist[A][Keep.nearest(P,t)];const o=ku?t:u;let b=1e9;for(const g of [P.foot,P.side])if(g!=null)b=Math.min(b,P.dist[A][g]+leg(P.nodes[g].x,P.nodes[g].z,o.x,o.z));return b}catch(e){return 0}};
 const give=u=>{const inn=Keep.at(u),q=(R()<(inn?.25:.42))&&I.length?I[R()*I.length|0]:T[R()*T.length|0],t=q[1];J.set(u.id,{n:q[0],t,t0:S.t,x0:u.x,z0:u.z,L:length(u,t),from:(inn?'in':'out'),cut:R()<.3?3+R()*9:0,still:0,px:u.x,pz:u.z,w:0});Sim.order(S,u,{k:'move',x:t.x,z:t.z,l:t.l||0});u.told=S.t};
 for(const u of us){let h=null,x=u.x;Object.defineProperty(u,'hop',{get(){return h},set(v){if(v&&Math.hypot(v.x-u.x,v.z-u.z)>1.2)O.stack=(O.stack||[]).concat(new Error().stack.split(String.fromCharCode(10)).slice(2,6).join(' < '));h=v},configurable:true});Object.defineProperty(u,'x',{get(){return x},set(v){if(Math.abs(v-x)>1.5)O.stack=(O.stack||[]).concat('x '+new Error().stack.split(String.fromCharCode(10)).slice(2,6).join(' < '));x=v},configurable:true})}us.forEach(give);const V=u=>1.55+Sim.stat(u,'swift')*.14;let g=0;
 while(O.trips<N&&g++<90000){const was=us.map(u=>[u.x,u.z,u.l]);S.t%490>190&&(S.t-=170,J.forEach(j=>{j.t0-=170;}),us.forEach(u=>{u.told&&(u.told-=170);if(u.nav){u.nav.lt=0;u.nav.vt=0;u.nav.wt=S.t;u.nav.et=S.t}}));for(const u of us)if(u.hop){const j=J.get(u.id);}
  const hops=new Set();Phys.step=(s,dt)=>{for(const u of s.units)if(u.hop)hops.add(u.id);return st(s,dt)};Sim.step(S,1/30,Phys);S.fx.length=0;
  us.forEach((u,i)=>{for(const k of ['food','water','heat'])u[k]=95;u.hp=u.max;u.hurt=0;const j=J.get(u.id);if(!j)return;const d=Math.hypot(u.x-was[i][0],u.z-was[i][1]),age=S.t-j.t0;
   if(d>.45||Math.abs(u.l-was[i][2])>1.2)O.tele.push([j.n,j.from,hops.has(u.id)?'hop':'',d.toFixed(2),'l'+was[i][2].toFixed(1)+'>'+u.l.toFixed(1),was[i][0].toFixed(1)+','+was[i][1].toFixed(1),'slope '+Math.hypot(Land.slope(was[i][0],was[i][1],1,0),Land.slope(was[i][0],was[i][1],0,1)).toFixed(2),Keep.at({x:was[i][0],z:was[i][1],l:was[i][2]})||'outside'].join(' '));
   if(!j.mv&&Math.hypot(u.x-j.x0,u.z-j.z0)>.35){j.mv=1;O.react.push(age)}
   if(u.o.k==='move'){if(d<.006){j.still+=1/30;if(j.still>1.2&&!j.st){j.st=1;O.stall.push([j.n,j.from,u.x.toFixed(1)+','+u.z.toFixed(1)+','+u.l.toFixed(1),Keep.at(u)||'outside'].join(' '))}}else{j.still=0;j.st=0}
    if(j.cut&&age>j.cut){O.changed++;give(u);return}
    if(age>25+j.L*1.6){O.lost.push([j.n,j.from,'L'+j.L.toFixed(0),'at '+u.x.toFixed(1)+','+u.z.toFixed(1)+','+u.l.toFixed(1),Keep.at(u)||'outside'].join(' '));u.o={k:'idle'};give(u)}}
   else{const e=Math.hypot(u.x-j.t.x,u.z-j.t.z)+Math.abs((j.t.l||0)-u.l);O.trips++;if(e>2.2)O.lost.push(j.n+' ended '+e.toFixed(1)+' short');else if(j.L>8)O.eff.push([j.L/age/V(u),j.n+' '+j.from+' L'+j.L.toFixed(0)+' '+age.toFixed(0)+'s']);give(u)}})}
 Phys.step=st;const E=O.eff.map(e=>e[0]).sort((a,b)=>a-b),q=(a,p)=>a.length?a[Math.min(a.length-1,a.length*p|0)]:0,re=O.react.sort((a,b)=>a-b);
 return {stack:(O.stack||[]).slice(0,6),trips:O.trips,changed:O.changed,steps:g,eff:[q(E,.1),q(E,.5),q(E,.9)].map(v=>v.toFixed(2)),react:[q(re,.5),q(re,.9),q(re,.99)].map(v=>v.toFixed(2)),tele:O.tele.length,T:O.tele.slice(0,26),stall:O.stall.length,St:O.stall.slice(0,14),lost:O.lost.length,Lo:O.lost.slice(0,10),slow:O.eff.sort((a,b)=>a[0]-b[0]).slice(0,10).map(e=>e[0].toFixed(2)+' '+e[1])}}""",N)
for k in ('trips','changed','eff','react','tele','stall','lost'): print(k,r[k],end=' | ')
print()
for k in ('T','St','Lo','slow'): print(k); print('\n'.join('   '+x for x in r[k]))
print('\n'.join(r['stack'])); print(P.err); P.close()
