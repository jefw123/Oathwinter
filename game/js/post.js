/* The finishing pass: bright things glow, then filmic tone, a little grading, vignette and grain. */
const Post = (() => {
  const T = THREE; let rt, a = [], b = [], black, small, quad, cam, scn, bright, blur, final, W = 0, H = 0, S = -1;
  const VS = 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}', mk = (fs, u) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false });
  function init() {
    scn = new T.Scene(); cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new T.Mesh(new T.PlaneGeometry(1, 1), null); quad.frustumCulled = false; scn.add(quad);
    bright = mk('varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float cut; void main(){ vec3 c=(texture2D(t,v+px*vec2(-1.,-1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px).rgb)*.25; c=min(c,vec3(12.)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*max(0.,l-cut)/max(l,.001),1.); }', { t: { value: null }, px: { value: new T.Vector2() }, cut: { value: 1 } });
    blur = mk('varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: { value: null }, d: { value: new T.Vector2() } });
    final = mk(`varying vec2 v; uniform sampler2D t,b0,b1,b2; uniform float uT,uExp,uCold,uNight,uGlow,uLift,uGrain; uniform vec2 px;
      vec3 aces(vec3 c){ const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); c=A*c; vec3 a=c*(c+.0245786)-.000090537,d=c*(.983729*c+.4329510)+.238081; return clamp(B*(a/d),0.,1.); }
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){ vec3 c=texture2D(t,v).rgb; vec3 g=texture2D(b0,v).rgb*.5+texture2D(b1,v).rgb*.6+texture2D(b2,v).rgb*.7; c+=g*uGlow; c=aces(c*uExp/.6);
        c=mix(c,c*c*(3.-2.*c),.42); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.16-uCold*.36); c+=mix(vec3(.004,.010,.030),vec3(.0),smoothstep(0.,.35,l))*(1.+uNight)*uLift; c=mix(c,c*vec3(1.035,1.,.955),smoothstep(.45,.95,l)*(1.-uNight)*(1.-uCold)); c=mix(c,c*vec3(.90,.98,1.10),uCold*.6);
        vec2 q=v-.5; c*=1.-dot(q,q)*(.42+uNight*.25+uCold*.35+(1.-uLift)*.55); c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*uGrain;
        gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.); }`, { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, uT: { value: 0 }, uExp: { value: 1 }, uCold: { value: 0 }, uNight: { value: 0 }, uGlow: { value: .8 }, uLift: { value: 1 }, uGrain: { value: .014 }, px: { value: new T.Vector2() } });
  }
  function size(gl, w, h, samples) { if (w === W && h === H && samples === S) return; W = w; H = h; S = samples; [rt, ...a, ...b].forEach(r => r && r.dispose()); rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples }); gl.properties.get(rt).__ignoreDepthValues = true; /* only the colours are wanted afterwards, so don't copy the depths out as well */ a = []; b = []; let x = w >> 2, y = h >> 2; for (let i = 0; i < 3; i++) { const o = { type: T.HalfFloatType, depthBuffer: false }; a.push(new T.WebGLRenderTarget(Math.max(4, x), Math.max(4, y), o)); b.push(new T.WebGLRenderTarget(Math.max(4, x), Math.max(4, y), o)); x >>= 1; y >>= 1; } }
  /* Every kind of surface needs a small program made for it by the graphics chip, which takes a moment. Left alone, each is made the first time it's seen, and everything stops to wait for it.
     So they are all asked for while the valley is being built, Olympus and the animals included, and get made in the meantime. */
  const asked = new Set(), made = new Set();
  function prime(gl, scene, camera) {
    const l = []; scene.traverse(o => { if (o.material && [].concat(o.material).some(m => { const k = [m.uuid, o.isInstancedMesh, !!o.instanceColor, o.isSkinnedMesh, !!o.geometry?.attributes.color].join(); return !(m.clippingPlanes?.length || asked.has(k)) && asked.add(k); })) l.push(o); }); // walls that can be cut open are left out: what they need isn't known until they're drawn
    small = small || new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }); gl.setRenderTarget(small); for (const o of l) for (const m of gl.compile(o, camera, scene)) made.add(m); gl.setRenderTarget(null);
  }
  const primed = gl => { for (const m of made) { const p = gl.properties.get(m).currentProgram; if (!p || p.isReady()) made.delete(m); } return !made.size; };
  const pass = (gl, m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(scn, cam); };
  function render(gl, scene, camera, o) {
    if (!quad) init(); const d = gl.getDrawingBufferSize(new T.Vector2()); size(gl, d.x, d.y, o.samples); const old = gl.shadowMap.autoUpdate; gl.setRenderTarget(rt); gl.clear(); gl.render(scene, camera); gl.shadowMap.autoUpdate = false;
    const f = final.uniforms; if (o.plain) { black = black || new T.DataTexture(new Uint8Array(4), 1, 1); black.needsUpdate = !black.version; f.b0.value = f.b1.value = f.b2.value = black; } // no glow on a phone that's struggling
    else { let src = rt.texture, sw = W, sh = H; for (let i = 0; i < 3; i++) { bright.uniforms.t.value = src; bright.uniforms.px.value.set(1 / sw, 1 / sh); bright.uniforms.cut.value = i ? 0 : o.cut; pass(gl, bright, a[i]); const w = a[i].width, h = a[i].height; blur.uniforms.t.value = a[i].texture; blur.uniforms.d.value.set(1 / w, 0); pass(gl, blur, b[i]); blur.uniforms.t.value = b[i].texture; blur.uniforms.d.value.set(0, 1 / h); pass(gl, blur, a[i]); src = a[i].texture; sw = w; sh = h; } f.b0.value = a[0].texture; f.b1.value = a[1].texture; f.b2.value = a[2].texture; }
    f.t.value = rt.texture; f.uT.value = o.t; f.uExp.value = o.exp; f.uCold.value = o.cold; f.uNight.value = o.night; f.uGlow.value = o.glow; f.uGrain.value = o.grain ?? .014; f.uLift.value = o.lift ?? 1; /* how blue the darkest parts are allowed to go */ pass(gl, final, null); gl.shadowMap.autoUpdate = old;
  }
  return { render, prime, primed };
})();
