/* Shared drawing helpers: uniforms, canvas textures, and the shader additions for snow cover, wind and see-through foliage. */
const View = (() => {
  const L = Land, { lerp, TAU } = L, T = THREE;
  const U = { uTime: { value: 0 }, uWind: { value: new T.Vector2() }, uSnow: { value: .3 }, uFocus: { value: 30 }, uSun: { value: new T.Vector3(0, 1, 0) }, uSunCol: { value: new T.Color() }, uSky: { value: new T.Color() }, uHor: { value: new T.Color() }, uNight: { value: 0 }, uTrail: { value: null }, uOff: { value: new T.Vector3() }, uFow: { value: null }, uFowOn: { value: 0 }, uAir: { value: new T.Vector3(.0015, .004, 0) }, uCloud: { value: .5 }, uPw: { value: .001 }, uRing: { value: 0 } }; // uPw: how wide one pixel is, a metre away
  const // what every surface shares: cloud shadow, air you can see, and ground nobody has walked yet
    AIR = `uniform sampler2D uFow; uniform float uFowOn,uCloud; uniform vec3 uAir,uSun,uSunCol,uHor,uSky; uniform vec2 uWind;
    float seenAt(vec2 p){ float e=smoothstep(112.,126.,length(p)), k=textureLod(uFow,p/250.+.5,0.).r; if(uFowOn>.5&&k>.01&&k<.99){ vec2 o=textureLod(uNz,p*.0085+uTime*.0004,2.).rg-.5; o+=(textureLod(uNz,p*.027-uTime*.0008,1.).gr-.5)*.16; k=textureLod(uFow,(p+o*12.)/250.+.5,0.).r; } return max(mix(k,.86,e),1.-uFowOn); } // the edge of the mist wanders
    vec3 hazy(vec3 c, vec3 w, vec3 cam){ vec3 d=w-cam; float l=length(d); d/=max(l,.001); float s=pow(max(0.,dot(d,uSun)),7.); return mix(c,mix(uHor,uSunCol*.8+uHor*.35,s*.55),clamp(1.-exp(-l*uAir.x*.8),0.,1.)); }
    vec3 airy(vec3 c, vec3 w, vec3 cam, float t){ vec3 d=w-cam; float l=length(d); d/=max(l,.001); float s=pow(max(0.,dot(d,uSun)),7.); vec3 hz=mix(uHor,uSunCol*.8+uHor*.35,s*.55);
      float low=exp(-max(0.,w.y-.5)*.16); float f=1.-exp(-l*(uAir.x+uAir.y*low)); c=mix(c,hz,clamp(f,0.,1.));
      float k=seenAt(w.xz); float g=dot(c,vec3(.3,.55,.15)); c=mix(mix(vec3(g),c,.45)*mix(.62,.8,uSun.y)*.85,c,smoothstep(.45,.95,k));
      float un=1.-smoothstep(.04,.42,k); if(un>.001){ float m=fbl(w.xz*.05+vec2(t*.012,t*.008))*.6+fbl(w.xz*.16-t*.02)*.4; vec3 mist=uHor*(.62+.5*m)+uSunCol*.05; c=mix(c,mist,un*(1.-smoothstep(5.,20.,w.y+m*5.-2.5)*.8)); } return c; }`;
  /* The patterns behind snow, soil, rock, ice and mist, worked out once as a picture instead of afresh for every point on the screen many times a second.
     A picture shrinks cleanly with distance, so nothing crawls or sparkles when the camera moves, and looking something up is far less work than working it out.
     r: four octaves of soft noise. g: one octave. b, a: which way the first one slopes, for lighting. It repeats every 8 units. */
  const NZ = 512; function patterns() {
    const per = 8, tab = [0, 1, 2, 3, 4].map(k => { const n = per << Math.min(k, 3), t = new Float32Array(n * n); let s = 7919 * (k + 3) + 17; for (let i = 0; i < t.length; i++) { s = s * 16807 % 2147483647; t[i] = s / 2147483647; } return { n, t }; }), f = new Float32Array(NZ * NZ), D = new Uint8Array(NZ * NZ * 4);
    const cells = ({ n, t }, w, out) => { const st = n / NZ, ix = new Int32Array(NZ), fx = new Float32Array(NZ); for (let i = 0; i < NZ; i++) { const x = (i + .5) * st; ix[i] = Math.floor(x); const u = x - ix[i]; fx[i] = u * u * (3 - 2 * u); } for (let j = 0; j < NZ; j++) { const a = ix[j] * n, b = (ix[j] + 1) % n * n, v = fx[j]; for (let i = 0; i < NZ; i++) { const p = ix[i], q = (p + 1) % n, u = fx[i]; out[j * NZ + i] += w * ((t[a + p] * (1 - u) + t[a + q] * u) * (1 - v) + (t[b + p] * (1 - u) + t[b + q] * u) * v); } } };
    [.48, .26, .16, .10].forEach((w, k) => cells(tab[k], w, f)); const g = new Float32Array(NZ * NZ); cells(tab[4], 1, g); const m = NZ - 1, k = NZ / per / 2;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NZ; i++) { const c = j * NZ + i, dx = (f[j * NZ + (i + 1 & m)] - f[j * NZ + (i - 1 & m)]) * k, dy = (f[(j + 1 & m) * NZ + i] - f[(j - 1 & m) * NZ + i]) * k; D[c * 4] = f[c] * 255; D[c * 4 + 1] = g[c] * 255; D[c * 4 + 2] = L.clamp(dx / 5 + .5, 0, 1) * 255; D[c * 4 + 3] = L.clamp(dy / 5 + .5, 0, 1) * 255; }
    return data(D, NZ);
  }
  const data = (D, n, o = {}) => { const t = new T.DataTexture(D, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = o.an || 4; t.needsUpdate = true; return t; };
  /* What the ground is made of when you stand on it, as one tile about two and a half metres across. r: dead grass, g: trodden earth with grit and pebbles, b: the crust on snow, a: broken rock. */
  function grounds() {
    const N = 512, P = f => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); f(g); return g.getImageData(0, 0, N, N).data; }, tile = (x, y, m, f) => { for (const a of x < m ? [0, N] : x > N - m ? [0, -N] : [0]) for (const b of y < m ? [0, N] : y > N - m ? [0, -N] : [0]) f(x + a, y + b); }, grey = v => `rgb(${v | 0},${v | 0},${v | 0})`; reseed(4242);
    const grass = P(g => { g.fillStyle = grey(74); g.fillRect(0, 0, N, N); g.lineCap = 'round'; for (let k = 0; k < 3400; k++) { const x = R(0, N), y = R(0, N), a = R(0, TAU), l = R(9, 34), b = R(-.5, .5), v = lerp(38, 226, Math.pow(k / 3400, 1.3) * R(.55, 1)), w = R(.8, 2.1); tile(x, y, 40, (X, Y) => { g.strokeStyle = grey(v); g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * l * .5, Y + Math.sin(a) * l * .5, X + Math.cos(a + b) * l, Y + Math.sin(a + b) * l); g.stroke(); }); } });
    const earth = P(g => { g.fillStyle = grey(118); g.fillRect(0, 0, N, N); for (let k = 0; k < 260; k++) { const x = R(0, N), y = R(0, N), r = R(14, 60), v = R() < .5 ? 0 : 255; tile(x, y, 64, (X, Y) => { const q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(${v},${v},${v},.13)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(X - r, Y - r, r * 2, r * 2); }); } for (let k = 0; k < 5200; k++) { const x = R(0, N), y = R(0, N), s = R(.8, 2.6); g.fillStyle = `rgba(${R() < .55 ? '20,20,20' : '235,235,235'},${R(.12, .5)})`; g.fillRect(x, y, s, s); }
      for (let k = 0; k < 150; k++) { const x = R(0, N), y = R(0, N), r = 2.2 + 6.5 * R() ** 3, a = R(0, 3), v = R(120, 205); tile(x, y, 14, (X, Y) => { g.fillStyle = 'rgba(16,16,16,.55)'; g.beginPath(); g.ellipse(X + r * .22, Y + r * .30, r * 1.12, r * .86, a, 0, 7); g.fill(); g.fillStyle = grey(v); g.beginPath(); g.ellipse(X, Y, r, r * .74, a, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(X - r * .22, Y - r * .24, r * .52, r * .34, a, 0, 7); g.fill(); }); }
      g.lineCap = 'round'; for (let k = 0; k < 120; k++) { const x = R(0, N), y = R(0, N), a = R(0, TAU), l = R(6, 18); g.strokeStyle = `rgba(${R() < .7 ? '225,225,225' : '40,40,40'},.6)`; g.lineWidth = R(.7, 1.3); tile(x, y, 20, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); }); } });
    const crust = P(g => { g.fillStyle = grey(140); g.fillRect(0, 0, N, N); for (let k = 0; k < 1500; k++) { const x = R(0, N), y = R(0, N), r = 2 + 20 * R() ** 2.2, v = R() < .52 ? 255 : 60; tile(x, y, 24, (X, Y) => { const q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(${v},${v},${v},.20)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(X - r, Y - r, r * 2, r * 2); }); } });
    // Rock breaks into flat faces with dark seams between them, and each face is chipped in its turn.
    const vor = n => { const pts = Array.from({ length: n * n }, (_, i) => [(i % n + R(.08, .92)) / n, ((i / n | 0) + R(.08, .92)) / n, R()]); return (x, y) => { const ci = Math.floor(x * n), cj = Math.floor(y * n); let a = 9, b = 9, t = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = pts[((cj + j + n) % n) * n + (ci + i + n) % n], dx = p[0] + (ci + i < 0 ? -1 : ci + i >= n ? 1 : 0) - x, dy = p[1] + (cj + j < 0 ? -1 : cj + j >= n ? 1 : 0) - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; t = p[2]; } else if (d < b) b = d; } return [(Math.sqrt(b) - Math.sqrt(a)) * n, t]; }; }, V1 = vor(6), V2 = vor(17), D = new Uint8Array(N * N * 4);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = (j * N + i) * 4, x = i / N, y = j / N, [e1, t1] = V1(x, y), [e2, t2] = V2(x, y), seam = L.smooth(0, .10, e1) * (.55 + .45 * L.smooth(0, .16, e2)); D[c] = grass[c]; D[c + 1] = earth[c]; D[c + 2] = crust[c]; D[c + 3] = L.clamp((.34 + t1 * .34 + t2 * .22 + (earth[c] / 255 - .46) * .35) * (.35 + .65 * seam), 0, 1) * 255; }
    return data(D, N, { an: 8 });
  }
  // Once a picture is on the graphics chip, a second copy of it here is only weight. If the chip is ever taken away and given back, each one is fetched again.
  const again = [], handOver = (t, fetch) => { t.onUpdate = () => { t.image.data = null; }; again.push(async () => { t.image.data = await fetch(); t.needsUpdate = true; }); return t; }, refill = () => Promise.all(again.map(f => f()));
  const lamps = []; // firelight, handed out to the hearths and the camps
  U.uNz = { value: null }; U.uGd = { value: null };
  const GLSL = `
    uniform sampler2D uNz;
    float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    float vn(vec2 p){ return texture2D(uNz,p*.125).g; }
    float fb(vec2 p){ return texture2D(uNz,p*.125).r; }
    float fbl(vec2 p){ return textureLod(uNz,p*.125,1.).r; }
    // the same on any slope: looked up from above and from both sides, so nothing is smeared down a wall
    float fb3(vec3 p, vec3 n){ vec3 a=max(abs(n)-.25,0.); a/=a.x+a.y+a.z; return a.y*fb(p.xz)+a.x*fb(p.zy+11.3)+a.z*fb(p.xy+5.7); }
    // for use inside an if: only the sides that count, with the distance to the neighbouring points given
    float fg(vec2 p, vec2 x, vec2 y){ return textureGrad(uNz,p*.125,x*.125,y*.125).r; }
    float fg3(vec3 p, vec3 n, vec3 x, vec3 y){ vec3 a=max(abs(n)-.25,0.); a/=a.x+a.y+a.z; float s=0.; if(a.y>.01) s+=a.y*fg(p.xz,x.xz,y.xz); if(a.x>.01) s+=a.x*fg(p.zy+11.3,x.zy,y.zy); if(a.z>.01) s+=a.z*fg(p.xy+5.7,x.xy,y.xy); return s; }
    // Snow crystals: a soft point in some of the squares, lit only when it happens to face you, and gone before it's too small to draw properly
    float glint(vec2 p, vec3 H, vec3 n, float px){ vec2 c=floor(p*20.), f=fract(p*20.)-.5; float s=h21(c); vec2 o=(vec2(h21(c+3.1),h21(c+7.7))-.5)*.6; float R=max(.10,px*13.); vec3 fn=normalize(n+(vec3(h21(c+1.7),h21(c+5.3),h21(c+9.1))-.5)*1.3); return step(.86,s)*(1.-smoothstep(R*.25,R,length(f-o)))*pow(max(0.,dot(fn,H)),52.)*(1.-smoothstep(.008,.019,px)); }
    // an even screen for letting something fade: no speckle
    float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
  // opt: snow (how readily it settles), sway, near (fade when between camera and focus), card (needle or twig cards), sky (attribute marking exposed faces), cap (dark cut faces)
  // tone from the first part of the picture, slope from the next two (worked out against the way the picture lies on the wall), growth and wear from the last
  const RELIEF = `vec4 tx=texture2D(map,vMapUv); vec3 gRn; { vec3 p1=dFdx(vW),p2=dFdy(vW); vec2 u1=dFdx(vMapUv),u2=dFdy(vMapUv); vec3 N=normalize(vWN)*(gl_FrontFacing?1.:-1.),ca=cross(p2,N),cb=cross(N,p1),Tt=ca*u1.x+cb*u2.x,Bb=ca*u1.y+cb*u2.y; float iv=inversesqrt(max(max(dot(Tt,Tt),dot(Bb,Bb)),1e-14)); vec2 nt=tx.gb*2.-1.; gRn=normalize(N*sqrt(max(.05,1.-dot(nt,nt)))+(Tt*nt.x+Bb*nt.y)*iv); }
    diffuseColor.rgb*=tx.r*1.32; diffuseColor.rgb=mix(diffuseColor.rgb,uAcc.rgb*(.45+.75*tx.r),tx.a*uAcc.a*(1.-.75*abs(vWN.y)*step(.5,abs(vWN.y))));`;
  function dress(m, o = {}) { if (o.near) m.alphaToCoverage = true;
    m.onBeforeCompile = s => {
      for (const k in U) s.uniforms[k] = U[k];
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        varying vec3 vW; varying vec3 vWN; uniform float uTime; uniform vec2 uWind; ${o.sky ? 'attribute float aSky; varying float vSky;' : ''} ${o.uvk ? 'varying vec2 vK;' : ''} ${o.blade ? 'attribute vec3 aSd; attribute vec2 aBl; uniform float uPw;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${o.blade ? `{ // a blade never gets thinner than a pixel, so it can't break up into dots; further off there are fewer of them instead
          vec4 bw=instanceMatrix*vec4(transformed,1.); float bd=distance((modelMatrix*bw).xyz,cameraPosition), bs=length(instanceMatrix[0].xyz); if(aBl.y>clamp(${o.blade.toFixed(1)}/bd,.30,1.)) transformed=vec3(0.,-2.,0.); else transformed+=aSd*max(0.,bd*uPw*.62/bs-aBl.x); }` : ''}
        ${o.sway ? `{ float hh=max(0.,transformed.y); vec3 wl=vec3(uWind.x,0.,uWind.y); vec2 ph=vec2(0.);
          #ifdef USE_INSTANCING
          mat3 im=mat3(instanceMatrix); wl=transpose(im)*wl/dot(im[0],im[0]); ph=instanceMatrix[3].xz;
          #endif
          float g=.55+.45*sin(uTime*1.3+ph.x*.21+ph.y*.17)+.18*sin(uTime*3.7+ph.x); float fl=sin(uTime*(6.+hh)+dot(transformed.xz,vec2(3.1,2.7))+ph.x)*.5;
          transformed+=wl*(${o.sway.toFixed(5)}*pow(hh,${(o.pow || 1.6).toFixed(1)})*g)+wl*fl*${(o.flutter || 0).toFixed(5)}*length(transformed.xz); }` : ''}`)
        .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wp=vec4(transformed,1.); vec3 wn=objectNormal;
          #ifdef USE_INSTANCING
          wp=instanceMatrix*wp; wn=mat3(instanceMatrix)*wn;
          #endif
          vW=(modelMatrix*wp).xyz; vWN=normalize(mat3(modelMatrix)*wn); ${o.sky ? 'vSky=aSky;' : ''} ${o.uvk ? 'vK=uv;' : ''} }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW; varying vec3 vWN; uniform float uSnow,uFocus,uTime,uNight,uRing; ${o.sky ? 'varying float vSky;' : ''} ${o.uvk ? 'varying vec2 vK;' : ''} uniform sampler2D uGd; ${GLSL} ${AIR}`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { if(uCloud>.005) reflectedLight.directDiffuse*=1.-uCloud*smoothstep(.40,.72,textureLod(uNz,(vW.xz*.013+uWind*uTime*.0022+7.)*.125,0.).r); ${o.leaf ? 'reflectedLight.directDiffuse+=diffuseColor.rgb*uSunCol*pow(max(0.,dot(normalize(vW-cameraPosition),uSun)),3.)*.30;' : ''} ${o.rim ? 'float rm=pow(1.-clamp(dot(normalize(cameraPosition-vW),normalize(vWN)),0.,1.),3.); reflectedLight.indirectDiffuse+=(uSky*.8+uHor*.5)*rm*.5+uSunCol*rm*.12;' : ''} }`)
        .replace('#include <fog_fragment>', o.air === false ? '' : o.air === 'high' ? 'gl_FragColor.rgb=hazy(gl_FragColor.rgb,vW,cameraPosition);' : 'gl_FragColor.rgb=airy(gl_FragColor.rgb,vW,cameraPosition,uTime);')
        .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <dithering_fragment>', '#include <tonemapping_fragment>\n#include <colorspace_fragment>')
        .replace('#include <map_fragment>', `float fade=1.; ${o.near ? `{ float q=vViewPosition.z/uFocus; fade=smoothstep(${o.near.toFixed(2)}${o.clear ? '+uRing*.26' : ''},${(o.nearTo || .62).toFixed(2)}${o.clear ? '+uRing*.24' : ''},q); if(fade<.03) discard; }` : ''} float gSnw=0.;
        ${o.relief ? RELIEF : o.bark ? `{ vec4 tx=texture2D(map,vMapUv); if(vMapUv.x>5.){ vec2 bq=vec2(atan(vWN.x,vWN.z)*2.2,vW.y*1.7); float n=vn(bq*vec2(4.,1.3))*.6+vn(bq*vec2(11.,3.))*.4; float pale=step(.62,vColor.r); diffuseColor.rgb*=mix(.55+.8*n,1.-smoothstep(.70,.78,vn(vec2(bq.x*1.4,bq.y*13.)))*.82,pale); } else diffuseColor*=tx; }` : '#include <map_fragment>'}`)
        .replace('#include <alphatest_fragment>', m.alphaTest ? '{ float cv=(diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),.0001)+.5; diffuseColor.a=clamp(cv,0.,1.); if(diffuseColor.a<.02) discard; }' : '')
        .replace('#include <opaque_fragment>', o.near || m.alphaTest ? `gl_FragColor=vec4(outgoingLight,${m.alphaTest ? 'diffuseColor.a*' : ''}(fade>.985?1.:clamp(fade+(ign(gl_FragCoord.xy)-.5)*.25,0.,1.)));` : '#include <opaque_fragment>')
        .replace('#include <color_fragment>', `#include <color_fragment>
        ${o.snow && !o.card || o.weather ? 'vec3 pX=dFdx(vW), pY=dFdy(vW);' : ''}
        ${o.snow ? `{ float up=${o.card ? `(gl_FrontFacing?1.:.25)*(.45+.55*clamp(vWN.y,0.,1.))` : 'clamp(vWN.y,0.,1.)'}; float nn=.5; ${o.card ? 'nn=fb(vW.xz*3.2+vW.y*.7);' : `if(up+(uSnow-.3)*${(o.snow * .5).toFixed(3)}>${o.sky ? '.16&&vSky>.004' : '.38'}) nn=fg3(vW*${o.sky ? '1.1' : '1.7'},vWN,pX*${o.sky ? '1.1' : '1.7'},pY*${o.sky ? '1.1' : '1.7'});`} // indoors, and on faces too steep to hold any, there's nothing to look up
          float sn=smoothstep(${o.card ? '.62,.80' : o.sky ? '.66,.98' : '.60,.78'},up*${o.card ? '.72' : '1.'}+(nn-.5)*${o.sky ? '1.25' : '.55'}+(uSnow-.3)*${(o.snow * .5).toFixed(3)}${o.card ? '-abs(vK.y-.5)*.42' : ''})${o.sky ? '*vSky' : ''}; gSnw=max(gSnw,sn*${Math.min(1, o.snow + .1).toFixed(2)}); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.93,.98),gSnw); }` : ''}
        ${o.weather || ''} ${o.cap ? 'if(!gl_FrontFacing) diffuseColor.rgb=vec3(.045,.038,.045);' : ''} ${o.frag || ''}`);
      if (o.relief) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(normalize(mix(gRn,normalize(vWN)*(gl_FrontFacing?1.:-1.),gSnw*.75)),0.)).xyz);').replace('void main() {', 'uniform vec4 uAcc;\nvoid main() {');
      if (o.light) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.light);
      if (o.more) o.more(s);
    };
    m.customProgramCacheKey = () => JSON.stringify([o.relief, o.weather, m.alphaTest, o.nearTo, o.clear, o.blade, o.snow, o.sway, o.pow, o.flutter, o.near, o.card, o.sky, o.cap, o.frag, o.light, !!o.more, o.id, o.uvk, o.leaf, o.rim, o.air, o.bark]);
    return m;
  }
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const tex = (w, h, f, o = {}) => { const t = new T.CanvasTexture(canvas(w, h, f)); if (o.srgb !== false) t.colorSpace = T.SRGBColorSpace; if (o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.repeat); } t.anisotropy = 4; return t; };
  let seed = 9; const R = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); }, reseed = s => seed = s;
  // Alpha that survives shrinking: without this, needles thin out to nothing in the distance.
  function solidMips(t, cut = .42) { const im = t.image, lv = []; let w = im.width, h = im.height, prev = im; const cover = (d, k) => { let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] / 255 * k > cut) n++; return n / (d.length / 4); }; const rd = (c, w, h) => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h); const base = cover(rd(im, w, h).data, 1); lv.push(im); while (w > 1 || h > 1) { const nw = Math.max(1, w >> 1), nh = Math.max(1, h >> 1), c = document.createElement('canvas'); c.width = nw; c.height = nh; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(prev, 0, 0, nw, nh); const src = document.createElement('canvas'); src.width = nw; src.height = nh; src.getContext('2d').drawImage(c, 0, 0); if (nw >= 8) { const d = g.getImageData(0, 0, nw, nh); let lo = 1, hi = 6; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; cover(d.data, m) < base ? lo = m : hi = m; } for (let i = 3; i < d.data.length; i += 4) d.data[i] = Math.min(255, d.data[i] * hi); g.putImageData(d, 0, 0); } lv.push(c); prev = src; w = nw; h = nh; } t.mipmaps = lv; t.generateMipmaps = false; return t; }
  // Merge raw geometry pieces into one coloured BufferGeometry.
  function Mesh() { const p = [], n = [], u = [], c = [], x = []; return { p, n, u, c, x,
    tri(A, B, C, nn, uu, col) { [A, B, C].forEach((q, i) => { p.push(...q); n.push(...(Array.isArray(nn[0]) ? nn[i] : nn)); u.push(...(uu ? uu[i] : [0, 0])); c.push(...(Array.isArray(col[0]) ? col[i] : col)); }); },
    add(g, m, col) { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); p.push(v.x, v.y, v.z); const q = typeof col === 'function' ? col(v) : col; c.push(q[0], q[1], q[2]); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); UV ? u.push(UV.getX(i), UV.getY(i)) : u.push(0, 0); } return this; },
    build() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; } }; }
  const rgb = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const mat = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
  // A tube through points [x,y,z,rx,ry]: bodies, limbs, necks, trunks. col(t, angle) gives the colour.
  function loft(M, pts, seg, col, o = {}) {
    const V = pts.map(q => new T.Vector3(q[0], q[1], q[2])), rings = V.map((v, i) => { const t = new T.Vector3().subVectors(V[Math.min(i + 1, V.length - 1)], V[Math.max(i - 1, 0)]).normalize(), up = Math.abs(t.y) > .9 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0), s = new T.Vector3().crossVectors(up, t).normalize(), w = new T.Vector3().crossVectors(t, s); return Array.from({ length: seg + 1 }, (_, k) => { const a = k / seg * TAU, x = Math.cos(a), y = Math.sin(a); return { p: [v.x + s.x * x * pts[i][3] + w.x * y * pts[i][4], v.y + s.y * x * pts[i][3] + w.y * y * pts[i][4], v.z + s.z * x * pts[i][3] + w.z * y * pts[i][4]], n: [s.x * x + w.x * y, s.y * x + w.y * y, s.z * x + w.z * y], u: [k / seg * (o.ru || 1), i / (V.length - 1) * (o.rv || 1)], c: col(i / (V.length - 1), a) }; }); });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++) { const A = rings[i][k], B = rings[i][k + 1], C = rings[i + 1][k + 1], E = rings[i + 1][k]; M.tri(A.p, B.p, C.p, [A.n, B.n, C.n], [A.u, B.u, C.u], [A.c, B.c, C.c]); M.tri(A.p, C.p, E.p, [A.n, C.n, E.n], [A.u, C.u, E.u], [A.c, C.c, E.c]); }
    if (o.caps !== false) for (const [q, s] of [[rings[0], -1], [rings[rings.length - 1], 1]]) { const m = q.slice(0, seg).reduce((a, r) => a.map((v, i) => v + r.p[i] / seg), [0, 0, 0]), n = [0, 0, 0]; const d = s > 0 ? new T.Vector3().subVectors(V[V.length - 1], V[V.length - 2]) : new T.Vector3().subVectors(V[0], V[1]); d.normalize(); n[0] = d.x; n[1] = d.y; n[2] = d.z; for (let k = 0; k < seg; k++) s > 0 ? M.tri(m, q[k].p, q[k + 1].p, n, null, [q[k].c, q[k].c, q[k + 1].c]) : M.tri(m, q[k + 1].p, q[k].p, n, null, [q[k].c, q[k + 1].c, q[k].c]); }
    return M;
  }
  /* Walls, floors and roofs. Each picture holds three things side by side: how high the surface stands, how light it is, and where something grows on it or wears it away.
     From the first comes the slope at every point, so stones, boards and shingles catch the light as if they were really cut. h: Emberhall, b: Galehold, p: Wildgarth.
     [tiles in a metre, how deep, the colour of what grows or shows through, how much of it] */
  const CLAD = { h_stone: [.4545, 1.2, '#75803f', .55], h_plank: [.40, .9, '#c9a37c', .5], h_wood: [.8, .7, '#a08c74', .35], h_shingle: [.65, 1.1, '#6a7441', .6], b_stone: [.463, 1.15, '#c9d6e4', .42], b_plank: [.55, .8, '#a9aaae', .45], b_wood: [.8, .7, '#9a9da2', .35], b_slate: [.625, 1, '#c3d0de', .45], p_stone: [.417, 1.35, '#56692f', .85], p_plank: [.5, .9, '#6b5341', .5], p_wood: [.8, .8, '#66743e', .45], p_turf: [.55, 1.1, '#8f7a45', .6], p_thatch: [.476, .95, '#6e6b48', .5], p_wattle: [.9, 1.1, '#cbb592', .85], bark: [.7, 1.2, '#67773b', .5], cloth: [1.5, .5, '#000000', 0], fur: [1.2, 1, '#e0cdb8', .35], iron: [1, .8, '#7d4527', .6], plaster: [.6, .6, '#a8967a', .5] }, walls = {};
  const kind = (h, m) => [(h || 'b')[0] + '_' + m, m, 'p_' + m, 'h_' + m, 'b_' + m].find(k => CLAD[k]);
  async function loadWalls(tick) { let done = 0; const N = 512, all = Object.keys(CLAD), carve = async k => { const im = new Image(); im.src = `art/w-${k.replace('_', '-')}.webp`; await im.decode(); const c = document.createElement('canvas'); c.width = N * 3; c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const P = g.getImageData(0, 0, N * 3, N).data, W = N * 3, D = new Uint8Array(N * N * 4), deep = CLAD[k][1] * 9 / 255, m = N - 1;
      for (let j = 0; j < N; j++) { const a = j * W, up = ((j - 1) & m) * W, dn = ((j + 1) & m) * W; for (let i = 0; i < N; i++) { const o = ((N - 1 - j) * N + i) * 4, x = -(P[(a + (i + 1 & m)) * 4] - P[(a + (i - 1 & m)) * 4]) * deep, y = -(P[(up + i) * 4] - P[(dn + i) * 4]) * deep, l = 127 / Math.sqrt(1 + x * x + y * y); D[o] = P[(a + N + i) * 4]; D[o + 1] = 127.5 + x * l; D[o + 2] = 127.5 + y * l; D[o + 3] = P[(a + N * 2 + i) * 4]; } } c.width = c.height = 0; return D; };
    await Promise.all(all.map(async k => { const t = walls[k] = handOver(data(await carve(k), N, { an: 8 }), () => carve(k)); t.repeat.setScalar(CLAD[k][0]); tick && tick(++done / all.length); })); }
  function clad(k, mo = {}, o = {}) { const [, , a, n] = CLAD[k], c = new T.Color(a); return dress(new T.MeshLambertMaterial({ map: walls[k], vertexColors: true, side: T.DoubleSide, ...mo }), { ...o, relief: 1, more: s => { s.uniforms.uAcc = { value: new T.Vector4(c.r, c.g, c.b, n) }; if (o.more) o.more(s); } }); }
  const lam = (o, d) => dress(new T.MeshLambertMaterial(o), d || { id: 'plain' }), std = (o, d) => dress(new T.MeshStandardMaterial(o), d || { id: 'plain' });
  // What the camera can see, kept up to date once a frame, for whatever decides for itself whether to be drawn.
  const eye = new T.Frustum(), eyeM = new T.Matrix4(), ball = new T.Sphere(), stand = new T.Vector3(), watch = cam => { cam.updateMatrixWorld(); stand.setFromMatrixPosition(cam.matrixWorld); eye.setFromProjectionMatrix(eyeM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }, sees = (x, y, z, r) => { ball.center.set(x, y, z); ball.radius = r; return eye.intersectsSphere(ball); }, near = (x, z, d) => hyp(x - stand.x, z - stand.z) < d;
  // Woods, rocks, grass and tools are drawn as many copies each with a place of its own, so the thing that holds the copies never moves: no need to work out where it is on every frame.
  const settle = scene => { scene.updateMatrixWorld(true); scene.matrixAutoUpdate = false; for (const o of scene.children) if (o.isInstancedMesh && !o.children.length) o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; };
  // Send only the first few of a long list to the graphics chip.
  const part = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; };
  return { lamps, part, watch, sees, near, settle, handOver, refill, CLAD, walls, kind, loadWalls, clad, lam, std, U, GLSL, AIR, patterns, grounds, data, solidMips, dress, canvas, tex, R, reseed, Mesh, rgb, mix, mat, loft, T };
})();
