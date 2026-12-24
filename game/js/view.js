/* Shared drawing helpers: uniforms, canvas textures, and the shader additions for snow cover, wind and see-through foliage. */
const View = (() => {
  const L = Land, { lerp, hash, noise, TAU } = L, T = THREE;
  const U = { uTime: { value: 0 }, uWind: { value: new T.Vector2() }, uSnow: { value: .3 }, uFocus: { value: 30 }, uSun: { value: new T.Vector3(0, 1, 0) }, uSunCol: { value: new T.Color() }, uSky: { value: new T.Color() }, uHor: { value: new T.Color() }, uNight: { value: 0 }, uTrail: { value: null }, uOff: { value: new T.Vector3() }, uFow: { value: null }, uFowOn: { value: 0 }, uAir: { value: new T.Vector3(.0015, .004, 0) }, uCloud: { value: .5 } };
  const // what every surface shares: cloud shadow, air you can see, and ground nobody has walked yet
    AIR = `uniform sampler2D uFow; uniform float uFowOn,uCloud; uniform vec3 uAir,uSun,uSunCol,uHor,uSky; uniform vec2 uWind;
    float seenAt(vec2 p){ float e=smoothstep(112.,126.,length(p)); return max(mix(texture2D(uFow,p/250.+.5).r,.86,e),1.-uFowOn); }
    vec3 hazy(vec3 c, vec3 w, vec3 cam){ vec3 d=w-cam; float l=length(d); d/=max(l,.001); float s=pow(max(0.,dot(d,uSun)),7.); return mix(c,mix(uHor,uSunCol*.8+uHor*.35,s*.55),clamp(1.-exp(-l*uAir.x*.8),0.,1.)); }
    vec3 airy(vec3 c, vec3 w, vec3 cam, float t){ vec3 d=w-cam; float l=length(d); d/=max(l,.001); float s=pow(max(0.,dot(d,uSun)),7.); vec3 hz=mix(uHor,uSunCol*.8+uHor*.35,s*.55);
      float low=exp(-max(0.,w.y-.5)*.16); float f=1.-exp(-l*(uAir.x+uAir.y*low)); c=mix(c,hz,clamp(f,0.,1.));
      float k=seenAt(w.xz); float g=dot(c,vec3(.3,.55,.15)); c=mix(mix(vec3(g),c,.45)*mix(.62,.8,uSun.y)*.85,c,smoothstep(.45,.95,k));
      float un=1.-smoothstep(.04,.42,k); if(un>.001){ float m=fb(w.xz*.05+vec2(t*.012,t*.008))*.6+fb(w.xz*.16-t*.02)*.4; vec3 mist=uHor*(.62+.5*m)+uSunCol*.05; c=mix(c,mist,un*(1.-smoothstep(5.,20.,w.y+m*5.-2.5)*.8)); } return c; }`;
  const GLSL = `
    float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){const mat2 m=mat2(.80,.60,-.60,.80);float s=vn(p)*.48;p=m*p*2.03+7.1;s+=vn(p)*.26;p=m*p*2.11+3.7;s+=vn(p)*.16;p=m*p*2.07+1.9;return s+vn(p)*.10;}`;
  // opt: snow (how readily it settles), sway, near (fade when between camera and focus), card (needle or twig cards), sky (attribute marking exposed faces), cap (dark cut faces)
  function dress(m, o = {}) {
    m.onBeforeCompile = s => {
      for (const k in U) s.uniforms[k] = U[k];
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        varying vec3 vW; varying vec3 vWN; uniform float uTime; uniform vec2 uWind; ${o.sky ? 'attribute float aSky; varying float vSky;' : ''} ${o.uvk ? 'varying vec2 vK;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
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
        varying vec3 vW; varying vec3 vWN; uniform float uSnow,uFocus,uTime,uNight; ${o.sky ? 'varying float vSky;' : ''} ${o.uvk ? 'varying vec2 vK;' : ''} ${GLSL} ${AIR}`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float cs=smoothstep(.40,.72,fb(vW.xz*.013+uWind*uTime*.0022+7.)); reflectedLight.directDiffuse*=1.-cs*uCloud; ${o.leaf ? 'reflectedLight.directDiffuse+=diffuseColor.rgb*uSunCol*pow(max(0.,dot(normalize(vW-cameraPosition),uSun)),3.)*.30;' : ''} ${o.rim ? 'float rm=pow(1.-clamp(dot(normalize(cameraPosition-vW),normalize(vWN)),0.,1.),3.); reflectedLight.indirectDiffuse+=(uSky*.8+uHor*.5)*rm*.5+uSunCol*rm*.12;' : ''} }`)
        .replace('#include <fog_fragment>', o.air === false ? '' : o.air === 'high' ? 'gl_FragColor.rgb=hazy(gl_FragColor.rgb,vW,cameraPosition);' : 'gl_FragColor.rgb=airy(gl_FragColor.rgb,vW,cameraPosition,uTime);')
        .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <dithering_fragment>', '#include <tonemapping_fragment>\n#include <colorspace_fragment>')
        .replace('#include <map_fragment>', `${o.near ? `{ float q=vViewPosition.z/uFocus; if(q<.66 && h21(floor(gl_FragCoord.xy)+.5)>smoothstep(${o.near.toFixed(2)},.66,q)) discard; }` : ''}
        ${o.bark ? `{ vec4 tx=texture2D(map,vMapUv); if(vMapUv.x>5.){ vec2 bq=vec2(atan(vWN.x,vWN.z)*2.2,vW.y*1.7); float n=vn(bq*vec2(4.,1.3))*.6+vn(bq*vec2(11.,3.))*.4; float pale=step(.62,vColor.r); diffuseColor.rgb*=mix(.55+.8*n,1.-smoothstep(.70,.78,vn(vec2(bq.x*1.4,bq.y*13.)))*.82,pale); } else diffuseColor*=tx; }` : '#include <map_fragment>'}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        ${o.snow ? `{ float up=${o.card ? `(gl_FrontFacing?1.:.25)*(.45+.55*clamp(vWN.y,0.,1.))` : 'clamp(vWN.y,0.,1.)'}; float nn=fb(vW.xz*${o.card ? '3.2' : o.sky ? '1.1' : '1.7'}+vW.y*.7);
          float sn=smoothstep(${o.card ? '.62,.80' : o.sky ? '.66,.98' : '.60,.78'},up*${o.card ? '.72' : '1.'}+(nn-.5)*${o.sky ? '1.25' : '.55'}+(uSnow-.3)*${(o.snow * .5).toFixed(3)}${o.card ? '-abs(vK.y-.5)*.42' : ''})${o.sky ? '*vSky' : ''}; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.93,.98),sn*${Math.min(1, o.snow + .1).toFixed(2)}); }` : ''}
        ${o.cap ? 'if(!gl_FrontFacing) diffuseColor.rgb=vec3(.045,.038,.045);' : ''} ${o.frag || ''}`);
      if (o.light) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.light);
      if (o.more) o.more(s);
    };
    m.customProgramCacheKey = () => JSON.stringify([o.snow, o.sway, o.pow, o.flutter, o.near, o.card, o.sky, o.cap, o.frag, o.light, !!o.more, o.id, o.uvk, o.leaf, o.rim, o.air, o.bark]);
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
  const lam = (o, d) => dress(new T.MeshLambertMaterial(o), d || { id: 'plain' }), std = (o, d) => dress(new T.MeshStandardMaterial(o), d || { id: 'plain' });
  return { lam, std, U, GLSL, AIR, solidMips, dress, canvas, tex, R, reseed, Mesh, rgb, mix, mat, loft, T };
})();
