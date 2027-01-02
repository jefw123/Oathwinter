/* The picture at the top of a letter. Behind whoever is speaking there's a place: a painted view in art/, built and lit as a real scene (the plates), with a second small picture that says how far away every part of it
   is. That lets it turn a little, as if you were there; lets snow fall between the trees and not only in front of them; and lets a fire in it flicker. The people are lit to belong in it. cast.js puts them there, and the
   page under it is in ui.js. */
const Press = (() => {
  const T = THREE, { clamp, lerp } = Land, { sin, cos, min, max } = Math, W = 1280, H = 960, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* tone: the colour of the lamp or the fire. fall: how hard it's snowing. lamp: where that fire is, across and up. blaze: how wildly it burns. mist: how thick the air is, and its colour.
     hemi: light from above, light from below, how strong. key: the main light, how strong, from where. rim: what catches their edges. wash: the colour until the picture has arrived */
  const P = (wash, tone, fall, lamp, hemi, key, rim, o = {}) => ({ wash, tone, fall, lamp, hemi, key, rim, blaze: .25, mist: ['#c8d2e8', .0], ...o });
  const PLATES = {
    camp: P('#27335e', '#ffab5e', .35, [.53, .32], ['#8ea4e0', '#c98a5a', 1.25], ['#ffc48a', 2.5, [1.2, .8, 3]], '#8fb0ff', { mist: ['#8ea4d8', .25] }),
    stores: P('#3a2418', '#ffc27a', 0, [.5, .66], ['#c9a27c', '#6b4a38', 1.15], ['#ffcf92', 2.5, [.3, 3.2, 2.4]], '#ffb870'),
    fire: P('#4a1e1a', '#ff7a3c', 0, [.53, .62], ['#a06a72', '#8a3a24', 1.1], ['#ffb27a', 1.9, [2, 2, 3]], '#ff7a34', { blaze: .6, ash: 1 }),
    hearth: P('#3a2018', '#ff9a4a', 0, [.5, .40], ['#8a86b8', '#9a5a38', 1.1], ['#ffc08a', 2.2, [1.5, 1.4, 3.4]], '#ff9a48', { blaze: .5 }),
    hall: P('#4a3226', '#ffbd78', 0, [.5, .62], ['#b0a0b8', '#7a5238', 1.25], ['#ffd2a0', 2.5, [2, 2.6, 3.4]], '#ffb46a'),
    gate: P('#262f56', '#ffb46a', .7, [.5, .62], ['#93a6e0', '#8a86a8', 1.25], ['#ffcf9c', 2.3, [2, 2.4, 3.6]], '#9ab8ff', { mist: ['#93a7da', .3] }),
    yard: P('#9fb2cf', '#dfe6f8', .3, [.5, .9], ['#d5e2fa', '#b8c0d4', 1.9], ['#ffeccc', 2.8, [-2.6, 2.8, 3]], '#e6efff'),
    ice: P('#6f88a6', '#a8d4f0', .3, [.5, .9], ['#c8daf4', '#8fb0c8', 1.7], ['#ffe0b4', 2.3, [2.8, 1.8, 2.6]], '#cfe6ff', { mist: ['#dfe8f4', .25] }),
    pass: P('#a88c82', '#ffd9a0', .45, [.5, .75], ['#e0c8c4', '#a8a0b8', 1.5], ['#ffe2bc', 2.1, [1.8, 2, 3.4]], '#ffd494', { mist: ['#ffe2bc', .3] }),
    graves: P('#6a7284', '#b9cdf0', .6, [.5, .9], ['#ccd6ea', '#9aa4b8', 1.8], ['#e8eefc', 1.9, [-2.2, 2.8, 3]], '#d6e2fa', { mist: ['#c3cbdc', .5] }),
    moot: P('#5a4066', '#ffb07a', .3, [.5, .36], ['#b8a0d8', '#a8685a', 1.25], ['#ffc49a', 2.4, [1.6, 1.4, 3.4]], '#d8a0e8', { mist: ['#d8b0c0', .25] }),
    grove: P('#98a08a', '#e6e6b0', .12, [.5, .8], ['#e8ecd4', '#a8ac94', 1.7], ['#fff2c8', 2.4, [2.4, 3.4, 2.6]], '#f4f0c0', { mist: ['#f2f0d8', .35], mote: 1 }),
    wolves: P('#1c2a5c', '#a9bdf0', .35, [.55, .85], ['#9ab0ec', '#7484b4', 1.5], ['#d4e0ff', 2.0, [1.6, 3, 3]], '#a8c4ff', { mist: ['#8ea4e0', .45] }),
    snow: P('#a4aec0', '#dfe6f6', 1, [.5, .9], ['#dde5f4', '#b4bccc', 1.9], ['#fff4e4', 1.9, [2, 2.6, 3]], '#f0f4ff', { mist: ['#e6ebf4', .6] }),
    road: P('#9db0cc', '#ffe2b0', .35, [.35, .6], ['#d4e0f6', '#b0b8d0', 1.8], ['#ffe6bc', 2.6, [-3, 2, 2.4]], '#dfeaff', { mist: ['#ffeed4', .2] }),
    desk: P('#35241e', '#ffcf86', 0, [.5, .46], ['#9a94c0', '#7a5236', 1.15], ['#ffcf98', 2.5, [1, 1.2, 3.4]], '#ffb870'),
    table: P('#3a281e', '#ffc88a', 0, [.5, .66], ['#b09a90', '#6a4a38', 1.2], ['#ffd6a4', 2.5, [.4, 3.2, 2.6]], '#ffbc78'),
    sky: P('#6a4a86', '#ffe2a0', 0, [.5, .5], ['#c8b4ec', '#c8989a', 1.5], ['#ffe0c0', 2.3, [1.8, 2.2, 3.4]], '#f0b8e0', { mote: 1, mist: ['#e8c0d8', .3] })
  };
  // Which plate goes with a message that doesn't say
  const BY = { cairn: 'graves', coldstore: 'graves', lastwords: 'hearth', council: 'moot', dared: 'moot', champion: 'yard', verdict: 'moot', beaten_: 'moot', prologue: 'pass', myth: 'wolves', spoor: 'snow', mythend: 'wolves', mythlost: 'wolves', stones: 'ice', stormcard: 'snow', starving: 'gate', oursheld: 'gate', peace: 'snow', terms: 'gate', tribute: 'gate', ransom: 'gate', league: 'gate', aid: 'gate', aidof: 'gate', find: 'grove', badwound: 'table', stump: 'hearth', cough: 'hall', frostcard: 'hearth', murder: 'yard', bloodcard: 'yard', caught: 'desk', unburden: 'desk', signs: 'desk', word: 'gate' };
  const plateOf = c => PLATES[c.plate] ? c.plate : c.who === 'angel' || c.who === 'demon' ? 'sky' : BY[c.id] || (Sim.HOUSES[c.who] ? 'gate' : 'hall');

  /* ---------- Behind them ---------- */
  let back = null, cur = null, tex = null, none = null, came = 0; const held = new Map();
  // One picture and its distances. The last few are kept; anything older makes room
  function load(k) {
    let h = held.get(k); if (h) { held.delete(k); held.set(k, h); return h; } h = { a: null, z: null, ok: 0 }; held.set(k, h); const get = (n, f) => { const im = new Image(); im.onload = () => { const t = new T.Texture(im); t.colorSpace = n ? T.NoColorSpace : T.SRGBColorSpace; t.generateMipmaps = !n; t.minFilter = n ? T.LinearFilter : T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; if (held.get(k) !== h) return void t.dispose(); f(t); if (h.a && h.z) { h.ok = 1; if (cur === k) { came = 0; show(h); } } }; im.onerror = () => { if (held.get(k) === h) held.delete(k); }; im.src = `art/plate_${k}${n}.webp`; };
    get('', t => { h.a = t; }); get('_z', t => { h.z = t; }); while (held.size > 4) { const [o, v] = held.entries().next().value; held.delete(o); v.a && v.a.dispose(); v.z && v.z.dispose(); } return h; }
  function ready() { if (back) return; none = new T.DataTexture(new Uint8Array([20, 20, 20, 255]), 1, 1); none.needsUpdate = true;
    back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { a: { value: none }, d: { value: none }, on: { value: 0 }, wash: { value: new T.Color() }, R: { value: new T.Vector4(0, 0, 1, 1) }, V: { value: new T.Vector2(1, 1) }, p: { value: new T.Vector2() }, lamp: { value: new T.Vector3(.5, .5, 1) }, tone: { value: new T.Color() }, mist: { value: new T.Color() }, mk: { value: 0 }, t: { value: 0 }, fall: { value: 0 }, ash: { value: 0 }, mote: { value: 0 }, z: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,.999,1.); }',
      fragmentShader: `varying vec2 v; uniform sampler2D a,d; uniform vec4 R; uniform vec2 V,p; uniform vec3 lamp,tone,mist,wash; uniform float t,fall,z,on,mk,ash,mote;
        float h(vec2 q){ return fract(sin(dot(q,vec2(41.3,289.1)))*45758.5); } float n2(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }
        /* one sheet of snow: s how small the flakes look, w how far off it hangs. A flake can't be seen through what stands nearer than it does */
        float sheet(vec2 q,float s,float sp,float soft){ q*=s; q.y+=t*sp; q.x+=t*sp*.16+sin(t*.6+q.y*.6)*.3; vec2 i=floor(q),f=fract(q)-.5; float r=h(i); vec2 o=vec2(h(i+3.1),h(i+7.7))-.5; float k=.35+.65*h(i+1.7); return step(1.-fall*.42,r)*smoothstep(.16*k,.16*k*(1.-soft),length(f-o*.6)); }
        void main(){ vec2 s=vec2(v.x*V.x,(1.-v.y)*V.y); vec2 q=(s-R.xy)/R.zw; if(q.x<-.02||q.y<-.02||q.x>1.02||q.y>1.02){ gl_FragColor=vec4(.8,.75,.6,1.); return; } float A=R.z/R.w, B=${(W / H).toFixed(4)}; vec2 w=q-.5; if(A>B) w.y*=B/A; else w.x*=A/B; w*=.95/z; vec2 f=vec2(w.x+.5,.5-w.y); if(A>B) f.y+=(1.-B/A)*.22;
        float D=texture2D(d,f).r; vec2 g=f+p*.026*(D-.18); D=texture2D(d,g).r; g=f+p*.026*(D-.18); vec3 C=texture2D(a,g).rgb; /* the picture goes through the same finish as the rest of the game, which deepens colours and shadows, so it starts out a little paler than it was painted */ C=mix(vec3(dot(C,vec3(.32,.54,.14))),C,.74+.3*smoothstep(.5,.95,C.r)*smoothstep(.15,.5,C.r-C.b)); C=pow(max(C,0.),vec3(.84)); C=mix(wash*(.7+.5*f.y),C,on);
        /* the fire in it breathes: whatever is warm and bright and near the lamp goes up and down with it */
        vec2 e=vec2((f.x-lamp.x)*B,f.y-lamp.y); float warm=clamp((C.r-C.b)*2.2,0.,1.)*clamp(C.r*1.5,0.,1.); C*=1.+(lamp.z-1.)*.55*warm*on; C+=tone*max(lamp.z-.6,0.)*exp(-dot(e,e)*10.)*.07*on;
        float far=1.-D, m=mk*(n2(vec2(f.x*3.2-t*.05,f.y*5.+t*.012))*.6+n2(vec2(f.x*7.+t*.07,f.y*9.))*.4)*smoothstep(.10,.55,far)*smoothstep(.95,.35,f.y); C=mix(C,mist,clamp(m*.75,0.,.7));
        vec2 y=vec2(q.x*A,-q.y); if(fall>0.){ C=mix(C,vec3(.93,.95,1.),sheet(y+p*.01,30.,2.6,.8)*.55*step(D,.16)); C=mix(C,vec3(.95,.97,1.),sheet(y+p*.03,15.,2.1,.7)*.75*step(D,.42)); C=mix(C,vec3(1.),sheet(y+p*.07,7.,1.8,.9)*.62); }
        if(ash>0.||mote>0.){ vec2 k=y*vec2(9.,9.); k.y-=t*(ash>0.?.9:.12); k.x+=sin(t*.7+k.y)*.4; vec2 i=floor(k),u=fract(k)-.5; vec2 o=vec2(h(i+3.1),h(i+7.7))-.5; float b=smoothstep(.07,.0,length(u-o*.7))*step(.72,h(i))*(.5+.5*sin(t*3.+h(i)*40.)); C+=(ash>0.?vec3(1.,.45,.12)*1.6:vec3(1.,.9,.62)*.55)*b; }
        /* a little darker toward the edges and the foot, so that faces and names stand out */
        vec2 x=q-.5; C*=1.-.34*smoothstep(.30,.78,length(x*vec2(.9,1.05)))-.16*smoothstep(.55,1.,q.y); gl_FragColor=vec4(C,1.); }` })); back.frustumCulled = false; back.renderOrder = -10; }
  function show(h) { const u = back.material.uniforms; u.a.value = h && h.ok ? h.a : none; u.d.value = h && h.ok ? h.z : none; if (!h || !h.ok) u.on.value = 0; }
  function set(k) { ready(); if (cur === k) return; cur = k; const Q = PLATES[k], u = back.material.uniforms; came = 1; u.fall.value = Q.fall; u.tone.value.set(Q.tone); u.wash.value.set(Q.wash); u.mist.value.set(Q.mist[0]); u.mk.value = Q.mist[1]; u.ash.value = Q.ash || 0; u.mote.value = Q.mote || 0; show(load(k)); }
  // Light the people as if they were standing in it
  function light(hemi, key, rim, tone) { const Q = PLATES[cur]; if (!Q) return; hemi.color.set(Q.hemi[0]); hemi.groundColor.set(Q.hemi[1]); hemi.color.lerp(W_, .25); hemi.groundColor.lerp(W_, .2); const day = Q.hemi[2] >= 1.7 ? .74 : 1; hemi.intensity = Q.hemi[2] * 1.7 * day; const f = calm ? 1 : 1 + Q.blaze * .22 * sin(last * 9.1) * sin(last * 5.3 + 1); key.color.set(Q.key[0]).lerp(W_, .45); key.intensity = Q.key[1] * day * (Q.fall < .2 && !Q.mote ? f : 1); key.position.set(...Q.key[2]); rim.color.set(Q.rim); rim.intensity = 2.4; }
  let last = 0, t0 = 0; const W_ = new T.Color('#ffffff');
  function stage(t, R_, o) { const Q = PLATES[cur], u = back.material.uniforms, dt = clamp(t - t0, 0, .1); t0 = t; last = t; if (u.a.value !== none) u.on.value = calm || o.now ? 1 : min(1, u.on.value + (dt || .03) / .3); u.R.value.set(R_.x, R_.y, R_.w, R_.h); u.V.value.set(o.vw, o.vh); u.p.value.set(calm ? 0 : sin(t * .31), calm ? 0 : cos(t * .23) * .45); u.lamp.value.set(Q.lamp[0], Q.lamp[1], calm ? 1 : 1 + Q.blaze * (.5 * sin(t * 9.1) * sin(t * 5.3 + 1) + .32 * sin(t * 15.7) * sin(t * 3.1))); u.t.value = calm ? 3 : t; u.z.value = 1 + (calm ? 0 : .035 * (1 - Math.exp(-t * .22))); }

  /* ---------- The edge of it ---------- the picture is set into the page, with a torn margin, and comes up out of the paper from left to right */
  let quad = null, ortho = null, scn = null;
  function frame_() { quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, transparent: true, uniforms: { V: { value: new T.Vector2(1, 1) }, R: { value: new T.Vector4(0, 0, 1, 1) }, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 v; uniform vec2 V; uniform vec4 R; uniform float k;
        float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); } float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }
        void main(){ vec2 q=vec2(v.x,1.-v.y)*V; vec3 paper=vec3(.945,.895,.785); if(q.x<R.x-2.||q.x>R.x+R.z+2.||q.y<R.y-2.||q.y>R.y+R.w+2.){ gl_FragColor=vec4(.925,.875,.765,1.); return; } vec2 z=(q-R.xy)/R.zw, b=min(z,1.-z)*R.zw; float e=min(b.x-6.,b.y-6.)-n(q*.10)*4.-n(q*.45)*1.6, in_=smoothstep(0.,1.3,e), roll=k>=1.?1.:smoothstep(0.,.22,k*1.3-z.x-.14*n(vec2(q.y*.03,2.))-.06*n(q*.2));
        float line=smoothstep(3.2,0.,abs(e-1.2))*.35; float a=1.-in_*roll; vec3 C=mix(paper*(.965+.05*n(q*.35)),vec3(.16,.11,.14),line*in_*roll); gl_FragColor=vec4(C,max(a,line*in_*roll)); }` })); scn = new T.Scene(); scn.add(quad); ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
  // k: how far it has come up, 0 to 1
  function print(gl, R_, o, k) { if (!quad) frame_(); gl.setRenderTarget(null); const u = quad.material.uniforms; u.V.value.set(o.vw, o.vh); u.R.value.set(R_.x, R_.y, R_.w, R_.h); u.k.value = k; const a = gl.autoClear; gl.autoClear = false; gl.render(scn, ortho); gl.autoClear = a; }
  return { PLATES, plateOf, set, stage, light, print, /* fetch it before it's wanted */ soon(k) { if (PLATES[k]) load(k); }, get back() { ready(); return back; }, get now() { return cur; }, get there() { const h = held.get(cur); return !!(h && h.ok); } };
})();
