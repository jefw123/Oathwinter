# what the Watchers' clothes are made over: each one's bones, from standing to seated, in a dozen steps
import sys,json; sys.path.insert(0,'../../test')
from harness import Page
MIX=dict(ha=(21,22,.45),ba=(16,7,.35),pa=(15,17,.4),hd=(20,1,.25),bd=(19,13,.35),pd=(14,4,.35))
P=Page('../../../game',400,300,extra='window.__guide=1;window.__land=1005;')
r=P.js("""MIX=>{const out={};for(const id in MIX){const [a,b,t]=MIX[id],ps=new Motion.Pose(a),A=Body.joints(a),C=Body.joints(b),J=new Float32Array(A.length);for(let i=0;i<J.length;i++)J[i]=A[i]*(1-t)+C[i]*t;ps.J=J;ps.leg=J[Motion.B.thigh_l*3+1];ps.k=ps.leg/(Body.joints(a)[Motion.B.thigh_l*3+1]/ps.k);
const one=(c,f)=>{ps.nodes=[];ps.want(c,{f});ps.blend(0,0);return [ps.Q.slice(),ps.hip.slice()]};const [q0,h0]=one('idle1',90),[q1,h1]=one('sit1',40);h0[0]=0;h1[0]=0;h1[2]=h1[2];const S=[];for(let s=0;s<=12;s++){const t=s/12,e=t*t*(3-2*t);for(let i=0;i<q0.length/4;i++)Motion.slerp(ps.Q,i*4,q0,i*4,q1,i*4,e);for(let k=0;k<3;k++)ps.hip[k]=h0[k]*(1-e)+h1[k]*e;ps.fk();const sk={boneMatrices:new Float32Array(1024)};ps.out(sk,0,0,0,0);S.push([...sk.boneMatrices.slice(0,42*16)].map(v=>+v.toFixed(5)))}out[id]={J:[...J],S,k:ps.k,pel:[h0,h1]}}return out}""",MIX)
json.dump(dict(mix=MIX,who=r),open('poses.json','w')); print({k:(round(v['k'],3),[[round(x,2) for x in y] for y in v['pel']]) for k,v in r.items()},P.err); P.close()
