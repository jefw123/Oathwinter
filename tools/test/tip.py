import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page,GAME
P=Page(GAME,300,300,dpr=1,extra='window.__guide=1;window.__land=1005;'); P.start('boreas','mild',60)
r=P.js("""(k)=>{const p=new Motion.Pose(6),M=new THREE.Matrix4(),o=[],v=new THREE.Vector3(),f=a=>a.map(x=>+x.toFixed(2)).join(' ');p.curl=[.62,.92];for(const u of [0,.12,.24,.34,.44,.54,.61,.68,.8,.9]){Toil.DO[k].pose(p,u);p.socket('r',M);const E=M.elements;const q=s=>f(v.set(0,s,0).applyMatrix4(M).toArray());o.push(u+' rh '+f(p.at('hand_r'))+' | tip-1.1 '+q(-1.1)+' | top.28 '+q(.28)+' | lh '+f(p.at('hand_l'))+' head '+f(p.at('head')))}return o}""",sys.argv[1]); print('\n'.join(r)); P.close()
