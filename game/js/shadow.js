/* Shadows, made cheap enough for a phone in two ways.
   The graphics chip compares and blends four neighbouring points in a single lookup, so a soft edge takes four lookups where the library's own way takes sixteen.
   And whatever stands still is drawn into a picture of its own only a few times a second. Each time round that picture is copied, and just the people and animals are drawn on top. */
const Shadow = (() => {
  const T = THREE, STILL = 2, MOVES = 1, C = T.ShaderChunk, V = T.Vector3;
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('uniform sampler2D directionalShadowMap[', 'uniform highp sampler2DShadow directionalShadowMap[').replace('float getShadow( sampler2D', `float getShadow( highp sampler2DShadow m, vec2 size, float bias, float radius, vec4 c ) {
    c.xyz /= c.w; c.z += bias; if ( c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. ) return 1.;
    vec2 u = c.xy * size + .5, b = floor( u ) - .5, s = fract( u ), w0 = 3. - 2. * s, w1 = 1. + 2. * s, a0 = ( b + ( 2. - s ) / w0 - 1. ) / size, a1 = ( b + s / w1 + 1. ) / size;
    return ( w0.x * w0.y * texture( m, vec3( a0, c.z ) ) + w1.x * w0.y * texture( m, vec3( a1.x, a0.y, c.z ) ) + w0.x * w1.y * texture( m, vec3( a0.x, a1.y, c.z ) ) + w1.x * w1.y * texture( m, vec3( a1, c.z ) ) ) * .0625;
  }
  float getShadow( sampler2D`);
  /* Five fires can burn at once, and there are always five, lit or not, so that no surface has to be made ready again when one is lit. A fire that's out, too far off or behind the surface adds nothing, so it's
     passed over before any of the work. The same for the sun's shadow on a face that's turned away from the sun. The picture is the same to the last point. */
  { const L0 = C.lights_fragment_begin, swap = (s, a, b) => { if (!s.includes(a)) throw Error('The light code has changed: ' + a); return s.replace(a, b); };
    let s = swap(L0, 'getPointLightInfo( pointLight, geometryPosition, directLight );', '{ vec3 pTo = pointLight.position - geometryPosition; if ( pointLight.color.r + pointLight.color.b > 0. && dot( pTo, geometryNormal ) > 0. && ( pointLight.distance <= 0. || dot( pTo, pTo ) < pointLight.distance * pointLight.distance ) ) { getPointLightInfo( pointLight, geometryPosition, directLight );');
    const at = s.indexOf('RE_Direct('), end = s.indexOf(';', at) + 1; s = s.slice(0, end) + ' } }' + s.slice(end);
    C.lights_fragment_begin = swap(s, '( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', '( receiveShadow && dot( geometryNormal, directLight.direction ) > 0. ) ? getShadow( directionalShadowMap'); }
  let gl, sun, scene, still, live, size = 0, seen = false, stale = true, age = 0, stirred = 0, n = 0; const eye = { still: null, moves: null }, at = { x: 1e9, z: 0, y: 0, r: 0, s: new V() };

  function target() { const d = new T.DepthTexture(size, size, T.UnsignedIntType); d.minFilter = d.magFilter = T.LinearFilter; d.compareFunction = T.LessEqualCompare; const t = new T.WebGLRenderTarget(size, size, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: d }), c = t.texture; Object.defineProperty(t, 'texture', { get: () => seen ? d : c, set() {} }); return t; } // surfaces look things up in the depth, not in the colours
  function resize(s) { if (s === size) return; for (const t of [still, live]) if (t) { seen = false; t.depthTexture.dispose(); t.dispose(); } size = s; sun.shadow.mapSize.set(s, s); still = target(); live = target(); sun.shadow.map = live; stale = gl.shadowMap.needsUpdate = true; } // the new ones are empty, so they're drawn before anything looks at them
  function start(g, light, sc, s) {
    gl = g; sun = light; scene = sc; for (const [k, l] of [['still', STILL], ['moves', MOVES]]) { eye[k] = new T.PerspectiveCamera(); eye[k].layers.set(l); } resize(s); hook(); }
  // Puts this in place of the library's own way. The library starts afresh when the graphics chip has been taken away and given back, so it's done again then.
  function hook() {
    seen = false; const S = gl.shadowMap, draw = S.render, X = gl.getContext(), wipe = gl.clear; stale = S.needsUpdate = true;
    const copy = () => { const st = gl.state, id = t => gl.properties.get(t).__webglFramebuffer; st.bindFramebuffer(X.READ_FRAMEBUFFER, id(still)); st.bindFramebuffer(X.DRAW_FRAMEBUFFER, id(live)); X.blitFramebuffer(0, 0, size, size, 0, 0, size, size, X.DEPTH_BUFFER_BIT, X.NEAREST); st.bindFramebuffer(X.READ_FRAMEBUFFER, null); };
    S.render = function (lights, sc, cam) {
      if (!S.enabled || !S.autoUpdate && !S.needsUpdate || !lights.length) return; seen = false;
      if (stale) { stale = false; scene.traverse(o => { if (o.castShadow && !(o.layers.mask & 6)) o.layers.enable(STILL); }); sun.shadow.map = still; draw.call(S, lights, sc, eye.still); S.needsUpdate = true; }
      sun.shadow.map = live; gl.clear = copy; try { draw.call(S, lights, sc, eye.moves); } finally { gl.clear = wipe; seen = true; }
    };
  }
  // Anything that moves by itself. Everything else that casts a shadow is taken to stand still.
  const moves = o => o.traverse(q => { q.layers.disable(STILL); q.layers.enable(MOVES); });
  // Where the light looks. It only shifts once you've moved a fair way, or a moment has gone by, so most frames don't redraw the scenery. stir(): something in the scenery is moving, so keep up with it.
  function aim(x, y, z, r, dir, dt) {
    age += dt; n++; if (stirred > 0) stirred--; const far = hyp(x - at.x, z - at.z) > at.r * .09 || Math.abs(y - at.y) > at.r * .12 || Math.abs(r - at.r) > at.r * .05 || dir.distanceToSquared(at.s) > .0009; if (!far && age < .14 && !(stirred > 0 && n % 2)) return false; age = 0;
    Object.assign(at, { x, y, z, r }); at.s.copy(dir); stale = true; const s = sun.shadow.camera, q = r * 1.09, px = q * 2 / size; sun.target.position.set(Math.round(x / px) * px, y, Math.round(z / px) * px); sun.position.copy(sun.target.position).addScaledVector(dir, 110); if (s.right !== q) { s.left = s.bottom = -q; s.right = s.top = q; s.near = 10; s.far = 240; s.updateProjectionMatrix(); } sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); return true;
  }
  return { start, hook, resize, aim, moves, stir() { stirred = 12; }, get size() { return size; } };
})();
