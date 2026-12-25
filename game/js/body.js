/* People's bodies. One set of clothes, armour and hair, modelled in Blender, fits all twenty-four: each garment vertex is tied to the
   skin beneath it, so it follows whoever wears it. This file loads that data, dresses a person, and draws them at three levels of detail.
   Made by tools-blender: bodies.py, wear.py, heads2.py, pack.py, paint.py, tiles.py, clips.py. */
const Body = (() => {
  const T = THREE, SLOTS = 14, FACE = 512, TILE = 256, LOOKS = 24;
  let D, J, M, tex, ready = false; const nrm = new Map();
  const picture = async url => { const im = new Image(); im.src = url; await im.decode(); return im; };
  const pixels = im => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; c.width = c.height = 0; return d; };
  const bytes = async url => { const p = pixels(await picture(url)), o = new Uint8Array(p.length / 4 * 3); for (let i = 0, k = 0; i < p.length; i += 4) { o[k++] = p[i]; o[k++] = p[i + 1]; o[k++] = p[i + 2]; } return o; }; // plain data carried in a lossless picture
  const TYPES = { int16: Int16Array, uint16: Uint16Array, uint8: Uint8Array, int8: Int8Array, float32: Float32Array };
  const undo = (a, rows) => { const n = a.length / rows; for (let r = 0; r < rows; r++) for (let i = r * n + 1, e = r * n + n; i < e; i++) a[i] += a[i - 1]; return a; };

  async function load(base = 'people/', note = () => {}) {
    const js = f => fetch(base + f).then(r => r.json()); [J, M] = await Promise.all([js('people.json'), js('moves.json')]); note(.1);
    const [raw, mv, folds] = await Promise.all([bytes(base + 'people.png').then(b => (note(.5), b)), bytes(base + 'moves.png'), picture(base + 'folds.webp')]);
    D = {}; for (const k in J.man) { const [at, n, t] = J.man[k], C = TYPES[t]; D[k] = new C(raw.buffer.slice(at, at + n * C.BYTES_PER_ELEMENT)); } undo(D.b, 3); undo(D.o, 3); undo(D.uv, 2); undo(D.tv, 2); undo(D.i, 1); note(.8);
    const q = new Int16Array(mv.buffer.slice(0, M.n * (M.bones.length * 4 + 3) * 2)), nb = M.bones.length; undo(q, nb * 4 + 3); M.q = new Float32Array(M.n * nb * 4); M.h = new Float32Array(M.n * 3); for (let b = 0; b < nb; b++) for (let k = 0; k < 4; k++) { const r = (b * 4 + k) * M.n; for (let f = 0; f < M.n; f++) M.q[(f * nb + b) * 4 + k] = q[r + f] / 32767; } for (let k = 0; k < 3; k++) for (let f = 0; f < M.n; f++) M.h[f * 3 + k] = q[(nb * 4 + k) * M.n + f] / 8192;
    M.clip = {}; for (const [n, at, len, loop, sp, hit] of M.clips) M.clip[n] = { n, at, len, loop, sp, hit }; M.map = M.bones.map(b => J.bones.indexOf(b));
    const layers = async (f, w, n, srgb) => { const get = async () => new Uint8Array(pixels(await picture(base + f)).buffer), t = View.handOver(new T.DataArrayTexture(await get(), w, w, n), get); t.format = T.RGBAFormat; if (srgb) t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
    const [fc, mk, tl] = await Promise.all([layers('faces.webp', FACE, LOOKS, true), layers('marks.webp', FACE, LOOKS), layers('tiles.webp', TILE, 12)]); tl.wrapS = tl.wrapT = T.RepeatWrapping; const fo = new T.Texture(folds); fo.anisotropy = 4; fo.needsUpdate = true; tex = { fc, mk, tl, fo };
    for (const k of Object.keys(J.lay)) J.lay[k].s.push(k === 'head' ? 1 : 0); ready = true; note(1);
  }

  /* ---- Fitting: positions and normals of the skin, per person ---- */
  function skin(look) { let s = nrm.get(look); if (s) return s; const n = J.nS, P = new Float32Array(n * 3), N = new Float32Array(n * 3), t = D.tri, R = D.ref, B = D.body, o = look < 0 ? -1 : look * n * 3; for (let i = 0; i < n * 3; i++) P[i] = (R[i] + (o < 0 ? 0 : B[o + i])) / 8000;
    for (let i = 0; i < t.length; i += 3) { const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { N[k] += x; N[k + 1] += y; N[k + 2] += z; } }
    for (let i = 0; i < n * 3; i += 3) { const l = hyp(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } s = { P, N }; nrm.set(look, s); return s; }
  // Gather the chosen layers into one mesh for one person.
  function build(look, lvl, names) {
    const L = names.map(n => J.lay[n]).filter(Boolean).map(l => ({ r: l.l[lvl], s: l.s })).filter(l => l.r[3]); let nv = 0, ni = 0; for (const { r } of L) { nv += r[1]; ni += r[3]; }
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), aA = new Uint16Array(nv * 2), aT = new Int16Array(nv * 2), aC = new Uint8Array(nv * 4), aS = new Uint8Array(nv * 4), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), lid = new Int8Array(nv * 4), jaw = new Int8Array(nv * 4), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), V = J.nV, { P, N } = skin(look), R = skin(-1).N, { b, q, o, n, uv, tv, c } = D; let v = 0, k = 0;
    for (const { r, s } of L) { const [v0, vn, i0, inn] = r; for (let i = 0; i < inn; i++) ix[k++] = D.i[i0 + i] + v;
      for (let j = 0; j < vn; j++, v++) { const g = v0 + j, A = b[g] * 3, B = b[g + V] * 3, C = b[g + 2 * V] * 3, wa = q[g] / 255, wb = q[g + V] / 255, wc = 1 - wa - wb, p = v * 3, m = v * 4;
        for (let d = 0; d < 3; d++) pos[p + d] = P[A + d] * wa + P[B + d] * wb + P[C + d] * wc + o[g + d * V] / 8000;
        let x = n[g] / 127 + (N[A] - R[A]) * wa + (N[B] - R[B]) * wb + (N[C] - R[C]) * wc, y = n[g + V] / 127 + (N[A + 1] - R[A + 1]) * wa + (N[B + 1] - R[B + 1]) * wb + (N[C + 1] - R[C + 1]) * wc, z = n[g + 2 * V] / 127 + (N[A + 2] - R[A + 2]) * wa + (N[B + 2] - R[B + 2]) * wb + (N[C + 2] - R[C + 2]) * wc; const l = 127 / (hyp(x, y, z) || 1); nor[m] = x * l; nor[m + 1] = y * l; nor[m + 2] = z * l;
        aA[v * 2] = uv[g] * 8; aA[v * 2 + 1] = uv[g + V] * 8; aT[v * 2] = tv[g]; aT[v * 2 + 1] = tv[g + V]; for (let d = 0; d < 4; d++) { aC[m + d] = c[g + d * V]; si[m + d] = D.si[g + d * V]; sw[m + d] = D.sw[g + d * V]; aS[m + d] = s[d]; }
        if (s[0] === 0 || s[0] === 12 || s[0] === 11) for (let d = 0; d < 3; d++) { lid[m + d] = D.lid[A + d] * wa + D.lid[B + d] * wb + D.lid[C + d] * wc; jaw[m + d] = D.jaw[A + d] * wa + D.jaw[B + d] * wb + D.jaw[C + d] * wc; } } }
    const G = new T.BufferGeometry(), at = (nm, a, s, nz) => G.setAttribute(nm, new T.BufferAttribute(a, s, nz)); at('position', pos, 3); at('normal', nor, 4, true); at('aA', aA, 2, true); at('aT', aT, 2); at('aC', aC, 4, true); at('aS', aS, 4); at('skinIndex', si, 4); at('skinWeight', sw, 4, true); at('aLid', lid, 4); at('aJaw', jaw, 4); G.setIndex(new T.BufferAttribute(ix, 1)); G.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.6); return G;
  }

  /* ---- The look of skin, hair, cloth, leather and steel ---- */
  function material() {
    const u = { uT: { value: Array.from({ length: SLOTS }, () => new T.Color(1, 1, 1)) }, uLook: { value: 0 }, uF: { value: new T.Vector4(0, 0, 1, 0) }, uW: { value: new T.Vector4(0, 0, 0, 0) }, uPaint: { value: new T.Color() }, uFury: { value: new T.Color('#ff7a3a') }, uNear: { value: 1 }, uDull: { value: 0 }, uGash: { value: [new T.Vector4(), new T.Vector4()] }, uGz: { value: new T.Vector4() }, uHeat: { value: 0 }, uFold: { value: tex.fo }, uTile: { value: tex.tl }, uFace: { value: tex.fc }, uMark: { value: tex.mk } };
    const m = View.std({ side: T.DoubleSide, roughness: .8, metalness: 0 }, { id: 'body', rim: 1, frag: `
      int s0=int(vS.x+.5),s1=int(vS.y+.5); bool face=vS.w>.5, eye=s0==12; vec4 td=texture(uTile,vec3(vT.x,-vT.y,vS.z)); vec3 fo=face?vec3(.5,.5,1.):texture2D(uFold,vA).rgb; vec4 mk=vec4(0.);
      float ao=fo.b, bR=.88, bM=0.; vec3 base=mix(uT[s0],uT[s1],vC.a)*vC.rgb*2.; float grain=td.r*2.;
      if(face){ vec3 fu=vec3(vA.x,1.-vA.y,uLook); base=texture(uFace,fu).rgb; mk=texture(uMark,fu); base=mix(base,uPaint*(.82+.3*grain),mk.g*uF.z); bR=mix(.50,.85,mk.g*uF.z); bR=mix(bR,.9,mk.b); }
      else if(s0==0){ base*=.88+.12*grain; bR=.55; }
      if(abs(uHeat)>.02&&(face||s0<2)){ float hot=max(uHeat,0.),cold=max(-uHeat,0.),lum=dot(base,vec3(.30,.52,.18)); // what the cold and the fire do to a face
        if(face){ vec2 q=vec2(vA.x,1.-vA.y); q.x=.5+abs(q.x-.5); vec2 c1=(q-vec2(.635,.55))/vec2(.075,.12),n1=(q-vec2(.5,.52))/vec2(.034,.065),e1=(q-vec2(.843,.47))/vec2(.045,.11),f1=(q-vec2(.5,.245))/vec2(.17,.07),t1=(q-vec2(.70,.36))/vec2(.05,.12),l1=(q-vec2(.5,.645))/vec2(.080,.056),u1=(q-vec2(.5,.585))/vec2(.06,.022);
          float ck=exp(-dot(c1,c1)),ns=exp(-dot(n1,n1)),er=exp(-dot(e1,e1)),fh=exp(-dot(f1,f1)),tp=exp(-dot(t1,t1)),lp=smoothstep(1.05,.7,length(l1)),ul=exp(-dot(u1,u1)),n=vn(vP.xy*310.+vP.z*270.),by=exp(-pow((q.y-.325)/.028,2.))*smoothstep(.53,.56,q.x)*smoothstep(.72,.66,q.x);
          base=mix(base,base*vec3(1.30,.66,.54)+vec3(.018,0.,0.),hot*clamp(ck*1.25+ns*.85+er*1.0+fh*.45+.20,0.,1.)); float bd=smoothstep(.70,.80,n)*clamp(fh*1.5+tp*1.2+ns*.7+ul*1.3+ck*.4,0.,1.)*hot; bR=mix(bR,.24,hot*.75); bR=mix(bR,.04,bd); base*=1.-bd*.18; base+=bd*.05;
          base=mix(base,mix(vec3(lum),base,.42)*vec3(.80,.95,1.20),cold*.78); base=mix(base,base*vec3(1.55,.70,.76)+vec3(.030,.0,.006),cold*clamp(ns*1.25+er*1.15+ck*.55,0.,1.)*.72); base=mix(base,vec3(.155,.135,.235)*(.55+1.6*lum),cold*lp*.72);
          float fr=cold*cold*smoothstep(.42,.66,vn(vP.xy*230.+vP.z*90.))*clamp(by*1.3+mk.b*.75,0.,1.); base=mix(base,vec3(.80,.88,.97),fr*.85); bR=mix(bR,.95,fr); }
        else if(s0==1){ float fr=cold*cold*smoothstep(.44,.80,vn(vP.xy*70.+vP.z*60.)*.55+vn(vP.xy*230.+vP.z*170.)*.45); base=mix(base,vec3(.74,.83,.93),fr*.80); base*=1.-hot*.30; bR=mix(bR,.38,hot*.6); }
        else { base=mix(base,base*vec3(1.16,.84,.76),hot*.6); bR=mix(bR,.32,hot*.6); base=mix(base,mix(vec3(lum),base,.55)*vec3(.88,.96,1.14),cold*.6); } }
      else if(eye){ vec2 e=(vC.rg*2.-.5)*2.; float r=length(e); if(vC.b<.25) r=1.; vec3 ir=uT[12]*(.65+.7*vn(vec2(atan(e.y,e.x)*9.,r*7.))); base=vec3(.70,.66,.62)*(1.-.35*smoothstep(.35,1.,abs(e.x)))*(1.-.45*smoothstep(.05,.42,e.y)); base=mix(ir*.22,base,smoothstep(.355,.395,r)); base=mix(ir,base,smoothstep(.29,.36,r)); base=mix(vec3(.008),base,smoothstep(.125,.160,r)); bR=.06; }
      else if(s0==1){ base*=.34+.70*grain; bR=.80; }
      else base*=mix(1.,grain,s0==11?.6:1.);
      if(s0==6||s0==7){ bM=.92*(1.-uDull); bR=mix(.34+.30*(1.-td.r)+.12*vn(vP.xy*30.),.72,uDull); } else if(s0==10){ bM=.7; bR=.55; } else if(s0==5) bR=.56; else if(s0==8) bR=1.;
      if(!eye&&s0!=13){ float n1=vn(vP.xy*11.+vP.z*7.)*.6+vn(vP.zy*27.)*.4, low=smoothstep(.72,.02,vP.y); // the winter shows: mud from the boots up, soot, old blood, settled snow
        float g=clamp(uW.x*(low*1.05*(.55+n1)+smoothstep(.45,.85,n1)*(face?.50:.55)),0.,.82); base=mix(base,base*.30+vec3(.040,.031,.024),g); bR=mix(bR,.95,g); bM*=1.-g*.6;
        if(uW.y>.01){ float k=uW.y, a=vn(vP.xy*4.2+uLook*3.7+vP.z*3.)*.62+vn(vP.xy*vec2(29.,5.)+vP.z*17.)*.24+vn(vP.xy*61.+vP.z*53.)*.14, sk=smoothstep(.86-.44*k,1.08-.38*k,a+.14*smoothstep(.7,1.45,vP.y)-(face?.06:0.)), sp=smoothstep(.77-.12*k,.82-.12*k,vn(vP.xy*83.+vP.z*71.+uLook)*.62+vn(vP.xy*31.+vP.z*23.)*.38), th=smoothstep(.35,1.,sk), bl=max(sk,sp*.85)*smoothstep(0.,.25,k); base=mix(base,mix(base*vec3(.55,.05,.04)+vec3(.060,.0020,.0015),vec3(.046,.0016,.0012),th),bl*mix(.50+.25*k,.95,th)); bR=mix(bR,mix(.50,.24,th),bl); bM*=1.-bl; }
        for(int i=0;i<2;i++){ float gz=i==0?uGz.x:uGz.y, gt=i==0?uGz.z:uGz.w; if(gz==0.||vP.z*gz<-.015||abs(vP.x)>.24) continue; vec2 a=uGash[i].xy,b=uGash[i].zw,q=vP.xy; q.y+=(vn(q*70.)-.5)*.014; float h=clamp(dot(q-a,b-a)/dot(b-a,b-a),0.,1.); vec2 c=a+(b-a)*h; float w=.0125*sin(3.1416*mix(.05,.95,h))+.0015, d=length(q-c), core=smoothstep(w,w*.6,d), lip=smoothstep(w*3.2,w*.8,d);
          float x=clamp((q.x-a.x)/(b.x-a.x),0.,1.), dy=mix(a.y,b.y,x)-q.y, in_=step(a.x-.01,q.x)*step(q.x,b.x+.01), L=gt*(.05+.55*pow(vn(vec2(q.x*46.,uLook*7.+gz)),1.6)+.16*vn(vec2(q.x*150.,3.))), run=in_*smoothstep(-.004,.006,dy)*smoothstep(L+.02,L-.03,dy)*smoothstep(.0,.10,gt);
          float m=max(max(run*.94,lip*.9),core); base=mix(base,mix(vec3(.075,.0028,.0020),vec3(.030,.0012,.0010),smoothstep(.0,.12,dy)*.5),max(run*.94,lip*.9)); base=mix(base,mix(vec3(.24,.022,.016),vec3(.020,.0010,.0010),smoothstep(w*.7,.0,d)),core); bR=mix(bR,.17,m); bM*=1.-m; }
        float sn=uW.z*smoothstep(.42,.80,vWN.y*(gl_FrontFacing?1.:-1.)+(n1-.5)*.9)*(s0==0?.25:1.); base=mix(base,vec3(.86,.90,.96),sn); bR=mix(bR,.95,sn); bM*=1.-sn; }
      diffuseColor.rgb=base; vec3 strand=vec3(0.);`, more: s => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace('varying vec3 vW;', `varying vec3 vW; attribute vec2 aA,aT; attribute vec4 aC,aS,aLid,aJaw; uniform vec4 uF; varying vec2 vA,vT; varying vec4 vC; flat varying vec4 vS; varying vec3 vP;`)
          .replace('#include <skinning_vertex>', `transformed+=aLid.xyz*(uF.x/4000.)+aJaw.xyz*(uF.y/3000.); vA=aA; vT=aT/256.*(aS.z==2.||aS.z==8.?2.:1.); vC=aC; vS=aS; vP=position;\n#include <skinning_vertex>`);
        s.fragmentShader = s.fragmentShader.replace('clamp(dot(normalize(cameraPosition-vW),normalize(vWN)),0.,1.)', 'abs(dot(normalize(cameraPosition-vW),normalize(vWN)))').replace('*rm*.5+uSunCol*rm*.12', '*rm*.26*ao+uSunCol*rm*.07*ao').replace('varying vec3 vW;', `varying vec3 vW; uniform highp sampler2DArray uTile,uFace,uMark; uniform sampler2D uFold; uniform vec3 uT[${SLOTS}],uPaint; uniform float uLook,uNear,uDull; uniform vec4 uGash[2],uGz; uniform float uHeat; uniform vec4 uF,uW; uniform vec3 uFury; varying vec2 vA,vT; varying vec4 vC; flat varying vec4 vS; varying vec3 vP;
            mat3 tb(vec3 p,vec3 N,vec2 uv){ vec3 a=dFdx(p),b=dFdy(p); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 q1=cross(b,N),q0=cross(N,a); vec3 T=q1*s0.x+q0*s1.x,B=q1*s0.y+q0*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d<=0.?0.:inversesqrt(d); return mat3(T*k,B*k,N); }`)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=bR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=bM;')
          .replace('#include <normal_fragment_maps>', `if((s0==1||s0==8)&&!gl_FrontFacing) normal=-normal; // hair and fur are lit as one soft mass
            if(uNear>.5&&!eye){ vec3 pv=-vViewPosition; float fd=gl_FrontFacing||s0==1||s0==8?1.:-1.;
            if(face){ vec2 px=vec2(1./${FACE}.,0.); vec3 fu=vec3(vA.x,1.-vA.y,uLook); float h=mk.r; vec2 dh=vec2(texture(uMark,fu+px.xyy).r-h,texture(uMark,fu-px.yxy).r-h); mat3 t=tb(pv,normal,vA); normal=normalize(normal-(t[0]*dh.x+t[1]*dh.y)*fd*3.2); mat3 t2=tb(pv,normal,vP.xy*9.); vec3 pr=texture(uTile,vec3(vP.xy*9.,0.)).rgb; vec2 k=pr.gb*2.-1.; normal=normalize(normal+(t2[0]*k.x+t2[1]*k.y)*.30); }
            else { mat3 t=tb(pv,normal,vA); vec2 k=fo.xy*2.-1.; normal=normalize(t[0]*k.x*fd+t[1]*k.y*fd+normal*sqrt(max(.05,1.-dot(k,k)))); mat3 t2=tb(pv,normal,vT); vec2 j=(td.gb*2.-1.); float a=s0==1?.34:s0==8?.55:s0==6||s0==7?.75:.62; normal=normalize(normal+(t2[0]*j.x+t2[1]*j.y)*fd*a); strand=t2[1]; } }`)
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*uW.w*vec3(1.12,.92,.70); if(s0==13) totalEmissiveRadiance+=vec3(3.2,1.7,.55); if(uF.w>.01) totalEmissiveRadiance+=uFury*uF.w*(s0==12?2.6:.95*pow(1.-abs(dot(normalize(vViewPosition),normal)),4.));')
          .replace('#include <aomap_fragment>', `{ vec3 wn=inverseTransformDirection(normal,viewMatrix), wr=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix); float up=wr.y, day=1.-uNight, ndv=saturate(dot(normal,geometryViewDir));
            vec3 env=mix(uHor*.55+uSunCol*.10*day, mix(uHor*1.15,uSky,smoothstep(.0,.7,up))+uSunCol*.5*pow(max(0.,dot(wr,uSun)),14.)*day, smoothstep(-.22,.14,up)); vec3 F=material.specularColor+(1.-material.specularColor)*pow(1.-ndv,5.)*(1.-bR)*.8;
            if(s0==1){ F*=.30; reflectedLight.directSpecular*=.35; } reflectedLight.indirectSpecular+=env*F*mix(1.,.20,bR)*ao; reflectedLight.indirectDiffuse*=ao; reflectedLight.directDiffuse*=mix(1.,ao,.5); reflectedLight.directSpecular*=ao;
            if(s0==0){ float nl=dot(wn,uSun); reflectedLight.directDiffuse+=base*uSunCol*vec3(.34,.075,.035)*smoothstep(-.35,.20,nl)*(1.-smoothstep(.05,.65,nl))*day; }
            if(s0==1&&uNear>.5&&dot(strand,strand)>.1){ vec3 H=normalize(geometryViewDir+normalize((viewMatrix*vec4(uSun,0.)).xyz)); float th=dot(normalize(strand),H); reflectedLight.directSpecular+=uSunCol*(base*1.3+.02)*pow(max(0.,1.-th*th),34.)*.30*day*smoothstep(-.1,.4,dot(wn,uSun)); } }`); } });
    m.uniforms2 = u; return m;
  }
  const NB = 42, TX = 16; // bones; bone texture is 16 x 16
  function skeleton() { const boneMatrices = new Float32Array(TX * TX * 4), boneTexture = new T.DataTexture(boneMatrices, TX, TX, T.RGBAFormat, T.FloatType); boneTexture.needsUpdate = true; return { bones: [], boneMatrices, boneTexture, dirty: true, update() { if (this.dirty) { this.boneTexture.needsUpdate = true; this.dirty = false; } }, computeBoneTexture() {}, dispose() {} }; }

  /* One dressed person. */
  class Person {
    constructor(scene, shadow = true) { this.mat = material(); this.u = this.mat.uniforms2; this.sk = skeleton(); this.m = new T.SkinnedMesh(new T.BufferGeometry(), this.mat); this.m.bindMode = 'detached'; this.m.skeleton = this.sk; this.m.bindMatrix = new T.Matrix4(); this.m.bindMatrixInverse = new T.Matrix4(); this.m.castShadow = shadow; this.m.receiveShadow = true; this.m.matrixAutoUpdate = false; this.m.boundingSphere = new T.Sphere(new T.Vector3(), 2); scene.add(this.m); this.cache = {}; this.key = ''; this.lvl = -1; this.look = -1; }
    dress(look, layers) { const key = look + ':' + layers.join(); if (key === this.key) return; this.drop(); this.key = key; this.look = look; this.layers = layers; this.lvl = -1; this.u.uLook.value = look; }
    drop() { for (const k in this.cache) this.cache[k].dispose(); this.cache = {}; }
    level(l) { if (l === this.lvl) return false; const made = !this.cache[l]; if (made) this.cache[l] = build(this.look, l, this.layers); this.m.geometry = this.cache[l]; this.lvl = l; this.u.uNear.value = l < 2 ? 1 : 0; if (l > 0 && this.cache[0]) { this.cache[0].dispose(); delete this.cache[0]; } return made; }
    get tris() { return this.m.geometry.index ? this.m.geometry.index.count / 3 : 0; }
  }
  const joints = look => D.joint.subarray(look * NB * 3, (look + 1) * NB * 3);
  return { load, bytes, Person, joints, get ready() { return ready; }, get data() { return J; }, get moves() { return M; }, get tex() { return tex; }, NB };
})();
