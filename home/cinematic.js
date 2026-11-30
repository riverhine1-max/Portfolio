/*
 * Cinematic background — one continuous journey.
 *
 * The approved stills (Horizon -> Obsidian -> Beyond) become a single, looping
 * film rendered live in a WebGL fragment shader. The camera never "cuts":
 *   Horizon  : slow push toward the pavilion, then the camera drives into the
 *              glowing glass (speed blur + warm light flash)
 *   Obsidian : arrives mid-motion, glides through the hall, then drives on into
 *              the dark and out the other side
 *   Beyond   : emerges under the eclipse, travels away toward the horizon and
 *              the corona, whose light carries the film back to Horizon.
 *
 * Everything is procedural (fog, shimmer, rays, dust, bloom, grain), so the
 * loop never visibly resets and the payload is just the three posters.
 *
 * Public API:  RHCinematic.create(options) -> controller
 *   options: { hero, canvas, poster, scenes[], intensity, mode, initial,
 *              onScene(index, scene), onState(playing) }
 * Debug: ?film=12.5 freezes the film at 12.5 s.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Per-scene look: lighting effects live in image-UV space (y is up).  */
  /* Camera moves (zoom / focus) are the journey's "driving" cues.       */
  /* ------------------------------------------------------------------ */
  const FX = {
    horizon: {
      focusX: 0.56,                                  // portrait framing
      hold: { zoom: [1.06, 1.22], focus: [[0.58, 0.50], [0.66, 0.47]], pan: [[-0.008, -0.003], [0.010, 0.004]] },
      zIn: 2.3, inFocus: [0.58, 0.50],
      zOut: 3.4, outFocus: [0.87, 0.43],             // drive into the lit lounge
      glow: [0.487, 0.52, 0.55], glowCol: [1.0, 0.72, 0.36], rays: 0.35, flare: 0.0,
      water: [0.43, 0.88, 0.10, 0.33], waterAmt: 1.0,
      fog: [0.21, 0.17], fogAmt: 1.0, sweep: 0.0, dust: 0.55, twinkle: 0.0
    },
    obsidian: {
      focusX: 0.55,
      hold: { zoom: [1.08, 1.24], focus: [[0.46, 0.50], [0.50, 0.47]], pan: [[0.010, 0.0], [-0.010, 0.004]] },
      zIn: 2.9, inFocus: [0.44, 0.50],               // emerge from the dark void
      zOut: 3.1, outFocus: [0.47, 0.48],
      glow: [0.30, 0.62, 0.10], glowCol: [1.0, 0.70, 0.32], rays: 0.0, flare: 0.0,
      water: [0.0, 1.0, 0.0, 0.28], waterAmt: 0.65,
      fog: [0.27, 0.12], fogAmt: 0.45, sweep: 1.0, dust: 1.0, twinkle: 0.0
    },
    beyond: {
      focusX: 0.66,
      hold: { zoom: [1.06, 1.20], focus: [[0.58, 0.38], [0.72, 0.52]], pan: [[0.008, -0.003], [-0.010, 0.003]] },
      zIn: 2.6, inFocus: [0.50, 0.36],
      zOut: 3.6, outFocus: [0.815, 0.857],           // into the corona
      glow: [0.815, 0.857, 1.0], glowCol: [1.0, 0.78, 0.46], rays: 0.5, flare: 1.0,
      water: [0.0, 1.0, 0.03, 0.27], waterAmt: 1.0,
      fog: [0.33, 0.10], fogAmt: 0.8, sweep: 0.0, dust: 0.3, twinkle: 1.0
    }
  };
  const FX_DEFAULT = FX.horizon;

  const HOLD_SECONDS = [11, 13, 15];   // settled time per scene (cycled if fewer/more)
  const WINDOW = 4;                    // length of each drive-through transition

  const VERT = `
    attribute vec2 a;
    varying vec2 vUv;
    void main(){ vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

  const FRAG = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform vec2  uRes;
    uniform float uImgAspect;
    uniform float uTime;
    uniform float uS;            // hold progress 0..1 (drives sweep)
    uniform float uAlpha;
    uniform float uFocusX;       // portrait centre
    uniform float uZoom;
    uniform vec2  uFocus;        // point the camera travels toward (image uv)
    uniform vec2  uPan;
    uniform vec2  uMouse;
    uniform float uBlur;         // radial speed blur
    uniform float uExpo;         // warm light flash (0..1)
    uniform vec2  uShake;        // road-vibration offset
    uniform float uTaps;
    uniform float uBloomTaps;
    uniform vec3  uGlow;
    uniform vec3  uGlowCol;
    uniform float uRays;
    uniform float uFlare;
    uniform vec4  uWater;
    uniform float uWaterAmt;
    uniform vec2  uFog;
    uniform float uFogAmt;
    uniform float uSweep;
    uniform float uDust;
    uniform float uTwinkle;

    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    vec2 hash2(vec2 p){ return vec2(hash(p), hash(p + 19.19)); }
    float vnoise(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
    }
    float fbm(vec2 p){
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++){ v += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
      return v;
    }
    float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

    void main(){
      float aspect = uRes.x / uRes.y;
      vec2 vis = vec2(min(1.0, aspect / uImgAspect), min(1.0, uImgAspect / aspect));
      vec2 center = vec2(clamp(uFocusX, vis.x * 0.5, 1.0 - vis.x * 0.5), 0.5);

      // Camera: travel toward uFocus. Frame centre converges on the focus as zoom grows.
      vec2 base = center + (vUv - 0.5) * vis;
      float near = 1.0 - vUv.y;
      vec2 offs = uPan + uShake + uMouse * vec2(0.010, 0.006) * (0.25 + 0.75 * near);
      vec2 uv = uFocus + (base - uFocus) / uZoom + offs;

      // Water / polished-floor shimmer (distortion)
      float wx = smoothstep(uWater.x, uWater.x + 0.03, uv.x) * (1.0 - smoothstep(uWater.y - 0.03, uWater.y, uv.x));
      float wy = smoothstep(uWater.z, uWater.z + 0.02, uv.y) * (1.0 - smoothstep(uWater.w - 0.02, uWater.w, uv.y));
      float wm = wx * wy * uWaterAmt;
      float depthK = 1.0 - clamp((uv.y - uWater.z) / max(0.001, uWater.w - uWater.z), 0.0, 1.0);
      float ripple = sin(uv.y * 190.0 + uTime * 1.25 + vnoise(uv * 14.0) * 6.0) + 0.6 * sin(uv.y * 410.0 - uTime * 0.8);
      vec2 dist = vec2(ripple * 0.0011 * wm * (0.35 + depthK), sin(uv.x * 120.0 - uTime * 0.7) * 0.0005 * wm);
      vec2 duv = uv + dist;

      // Image sample with radial speed blur along the travel direction.
      vec3 col = vec3(0.0);
      float wsum = 0.0;
      for (int i = 0; i < 14; i++){
        if (float(i) >= uTaps) break;
        float k = uTaps > 1.5 ? float(i) / (uTaps - 1.0) : 0.5;
        float zi = uZoom * (1.0 + uBlur * (k - 0.5) * 2.0);
        vec2 p = uFocus + (base - uFocus) / zi + offs + dist;
        float w = 1.0 - abs(k - 0.5) * 0.9;
        col += texture2D(uTex, p).rgb * w; wsum += w;
      }
      col /= max(wsum, 0.0001);
      float L = luma(col);

      // Bloom: ring of taps, bright pixels only.
      vec3 bloom = vec3(0.0);
      for (int i = 0; i < 8; i++){
        if (float(i) >= uBloomTaps) break;
        float ang = float(i) * (6.2832 / uBloomTaps);
        vec2 o = vec2(cos(ang), sin(ang)) * vec2(0.006 / uImgAspect, 0.006) * 1.6;
        bloom += max(texture2D(uTex, duv + o).rgb - 0.55, 0.0);
        bloom += max(texture2D(uTex, duv + o * 2.6).rgb - 0.62, 0.0) * 0.6;
      }
      col += bloom * (0.48 / max(uBloomTaps, 1.0));

      // Water glitter on bright reflections only.
      float glit = pow(vnoise(vec2(uv.x * 90.0, uv.y * 420.0 - uTime * 0.7)), 7.0);
      col += vec3(1.0, 0.78, 0.45) * glit * 3.2 * pow(L, 1.4) * wm;

      // Sun / eclipse glow, rays, flare streak.
      vec2 gd = (uv - uGlow.xy) * vec2(uImgAspect, 1.0);
      float d = length(gd);
      float pulse = 0.86 + 0.10 * sin(uTime * 0.9) + 0.04 * sin(uTime * 2.3 + 1.0);
      float halo = exp(-d * 6.0) * 0.40 + exp(-d * 24.0) * 0.85;
      col += uGlowCol * halo * uGlow.z * pulse;
      float ang = atan(gd.y, gd.x);
      float rays = pow(abs(sin(ang * 7.0 + uTime * 0.05 + vnoise(vec2(ang * 3.0, uTime * 0.1)) * 2.0)), 18.0);
      col += uGlowCol * rays * exp(-d * 3.2) * 0.22 * uRays * pulse;
      col += uGlowCol * exp(-abs(gd.y) * 70.0) * exp(-abs(gd.x) * 2.4) * 0.30 * uFlare * pulse;

      // Drifting fog, warm where it catches light.
      float band = exp(-pow((uv.y - uFog.x) / uFog.y, 2.0));
      float f1 = fbm(vec2(uv.x * 3.2 + uTime * 0.018, uv.y * 7.0));
      float f2 = fbm(vec2(uv.x * 5.5 - uTime * 0.026, uv.y * 11.0 + 4.0));
      float fog = smoothstep(0.38, 0.82, f1 * 0.62 + f2 * 0.48) * band * uFogAmt;
      float lit = 0.10 + 1.6 * exp(-length((uv - uGlow.xy) * vec2(uImgAspect, 1.0)) * 1.6) * uGlow.z;
      col += vec3(0.50, 0.40, 0.30) * fog * lit * 0.42;

      // Light sweep over polished metal (once per hold).
      float sx = uv.x + uv.y * 0.45;
      float sc = -0.35 + uS * 2.0;
      col += vec3(1.0, 0.76, 0.42) * exp(-pow((sx - sc) / 0.07, 2.0)) * pow(L, 1.3) * 2.2 * uSweep;

      // Dust / embers.
      vec3 dustAcc = vec3(0.0);
      for (int k = 0; k < 2; k++){
        float sc2 = k == 0 ? 16.0 : 38.0;
        vec2 q = uv * vec2(uImgAspect, 1.0) * sc2;
        q.y -= uTime * (k == 0 ? 0.35 : 0.6);
        q.x += sin(uTime * 0.2 + float(k)) * 0.8;
        vec2 cell = floor(q), fr = fract(q);
        vec2 h = hash2(cell + float(k) * 7.0);
        vec2 off = 0.2 + 0.6 * h + 0.12 * vec2(sin(uTime * (0.4 + h.x) + h.y * 6.28), cos(uTime * (0.3 + h.y) + h.x * 6.28));
        float r = k == 0 ? 0.075 : 0.05;
        float dd = length(fr - off);
        float tw = 0.5 + 0.5 * sin(uTime * (0.6 + h.x * 2.2) + h.y * 6.28);
        float on = step(0.62, hash(cell + 3.7 + float(k)));
        dustAcc += vec3(1.0, 0.78, 0.45) * smoothstep(r, 0.0, dd) * tw * on * (k == 0 ? 0.9 : 0.6);
      }
      col += dustAcc * uDust * (0.25 + 0.75 * smoothstep(0.0, 0.5, L + halo * 0.4));

      // Star twinkle (per texel, dim highlights, upper sky, away from glow).
      float st = hash(floor(uv * vec2(uImgAspect * 941.0, 941.0)));
      float skyMask = smoothstep(0.5, 0.75, uv.y) * smoothstep(0.22, 0.5, d);
      float starL = smoothstep(0.18, 0.4, L) * (1.0 - smoothstep(0.55, 0.8, L));
      col *= 1.0 + uTwinkle * skyMask * starL * sin(uTime * (1.2 + st * 3.0) + st * 40.0) * 0.6;

      // Drive-through light: warm exposure lift + anamorphic streak.
      vec2 sd = vUv - 0.5;
      col = mix(col, vec3(1.0, 0.80, 0.50) * (0.55 + 0.9 * L), clamp(uExpo * 0.42, 0.0, 0.85));
      col += vec3(1.0, 0.78, 0.46) * exp(-abs(sd.y) * 38.0) * exp(-abs(sd.x) * 1.6) * uExpo * 0.45;

      // Grade: highlight roll-off, gentle S-curve, vignette, grain.
      vec3 hi = step(vec3(0.8), col);
      col = mix(col, 0.8 + 0.2 * (1.0 - exp(-(col - 0.8) / 0.2)), hi);
      col = clamp(col, 0.0, 1.0);
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.18);
      col *= 1.0 - smoothstep(0.28, 0.95, length(sd * vec2(1.0, 1.15))) * (0.62 + 0.2 * uBlur * 6.0);
      col += (hash(vUv * uRes + fract(uTime) * 91.0) - 0.5) * 0.035;

      gl_FragColor = vec4(max(col, 0.0), uAlpha);
    }`;

  /* ------------------------------------------------------------------ */
  /* Timeline                                                           */
  /* ------------------------------------------------------------------ */
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  function buildTimeline(count) {
    const holds = Array.from({ length: count }, (_, i) => HOLD_SECONDS[i % HOLD_SECONDS.length]);
    const bounds = []; let t = 0;
    for (let i = 0; i < count; i++) { bounds.push(t); t += holds[i] + WINDOW; }   // bounds[i]: boundary between scene i-1 and i
    return { holds, bounds, total: t };
  }

  /* Returns layer descriptors (back-to-front) for time t. */
  function layersAt(t, tl, count, motion) {
    const { bounds, holds, total } = tl;
    const tt = ((t % total) + total) % total;
    const half = WINDOW / 2;
    const out = [];

    const holdParams = (fx, u) => ({
      zoom: lerp(fx.hold.zoom[0], fx.hold.zoom[1], u),
      focus: lerp2(fx.hold.focus[0], fx.hold.focus[1], u),
      pan: lerp2(fx.hold.pan[0], fx.hold.pan[1], u)
    });

    // Which boundary (if any) are we inside?
    for (let k = 0; k < count; k++) {
      let dt = tt - bounds[k];
      if (dt > total / 2) dt -= total; if (dt < -total / 2) dt += total;
      if (Math.abs(dt) >= half) continue;
      const w = (dt + half) / WINDOW;                      // 0..1 through the drive-through
      const o = (k - 1 + count) % count, n = k;
      const fxO = FX_BY_INDEX[o], fxN = FX_BY_INDEX[n];
      const rOut = smooth(0, 0.7, w), rIn = 1 - smooth(0.3, 1, w);
      const hO = holdParams(fxO, 1), hN = holdParams(fxN, 0);
      const m = motion;
      const zOutMax = 1 + (fxO.zOut - 1) * m, zInMax = 1 + (fxN.zIn - 1) * m;
      const bell = Math.pow(Math.sin(Math.PI * w), 2);
      const shake = bell * 0.0018 * m;
      const a = smooth(0.35, 0.65, w);
      out.push({ index: o, u: 1, alpha: 1, zoom: hO.zoom * Math.exp(Math.log(zOutMax) * rOut * rOut), focus: lerp2(hO.focus, fxO.outFocus, rOut), pan: hO.pan,
                 blur: 0.085 * Math.pow(rOut, 1.6) * m, expo: bell * 0.55 * m, shake: [Math.sin(tt * 41) * shake, Math.sin(tt * 29 + 1.3) * shake] });
      out.push({ index: n, u: 0, alpha: a, zoom: hN.zoom * Math.exp(Math.log(zInMax) * rIn * rIn), focus: lerp2(hN.focus, fxN.inFocus, rIn), pan: hN.pan,
                 blur: 0.085 * Math.pow(rIn, 1.6) * m, expo: bell * 0.55 * m, shake: [Math.sin(tt * 41) * shake, Math.sin(tt * 29 + 1.3) * shake] });
      return { layers: out, sceneIndex: a > 0.5 ? n : o, progress: a > 0.5 ? 0 : 1 };
    }

    // Settled hold of scene i
    for (let i = 0; i < count; i++) {
      const start = bounds[i] + half, end = start + holds[i];
      if (tt >= start && tt < end) {
        const u = (tt - start) / holds[i], p = holdParams(FX_BY_INDEX[i], u);
        out.push({ index: i, u, alpha: 1, zoom: p.zoom, focus: p.focus, pan: p.pan, blur: 0, expo: 0, shake: [0, 0] });
        return { layers: out, sceneIndex: i, progress: u };
      }
    }
    const p = holdParams(FX_BY_INDEX[0], 0);
    out.push({ index: 0, u: 0, alpha: 1, zoom: p.zoom, focus: p.focus, pan: p.pan, blur: 0, expo: 0, shake: [0, 0] });
    return { layers: out, sceneIndex: 0, progress: 0 };
  }

  let FX_BY_INDEX = [];

  /* ------------------------------------------------------------------ */
  function create(opts) {
    const hero = opts.hero, canvas = opts.canvas;
    const intensity = opts.intensity || 'cinematic';             // off | subtle | cinematic
    const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 800px)').matches || navigator.maxTouchPoints > 1;
    const freezeParam = parseFloat(new URLSearchParams(location.search).get('film'));
    const frozen = Number.isFinite(freezeParam);

    // Scene order: journey follows config order; 'single' holds the initial scene only.
    let list = (opts.scenes || []).slice();
    if (opts.mode === 'single' || opts.mode === 'static') {
      const sel = list.find(s => s.id === opts.initial) || list[0];
      list = sel ? [sel] : [];
    } else {
      const at = Math.max(0, list.findIndex(s => s.id === opts.initial));
      list = list.slice(at).concat(list.slice(0, at));          // start the journey on the chosen scene
    }
    FX_BY_INDEX = list.map(s => Object.assign({}, FX[s.id] || FX_DEFAULT, s.fx || {}));
    const count = list.length;
    const single = count < 2;
    const tl = buildTimeline(Math.max(count, 1));
    const motion = intensity === 'subtle' ? 0.55 : 1;

    const state = { playing: true, clock: tl.bounds[0] + WINDOW / 2, visible: true, live: false, reduced: reducedMq.matches };
    if (frozen) { state.clock = freezeParam; state.playing = false; }
    const saveData = !!(navigator.connection && navigator.connection.saveData);   // honour Data Saver: keep the static poster
    const disabled = intensity === 'off' || count === 0 || saveData;

    const listeners = { scene: opts.onScene || (() => {}), state: opts.onState || (() => {}) };
    let lastScene = -1;
    const emitScene = idx => { if (idx !== lastScene) { lastScene = idx; listeners.scene(idx, list[idx]); } };

    // Reduced motion / off: keep the static poster, no animation, no GPU work.
    if (disabled || (state.reduced && !frozen)) {
      state.playing = false; emitScene(0); listeners.state(false);
      reducedMq.addEventListener && reducedMq.addEventListener('change', () => location.reload());
      return { disabled: true, toggle() {}, play() {}, pause() {}, get playing() { return false; }, get live() { return false; }, destroy() {} };
    }

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: frozen });
    let program = null, raf = 0, last = 0, started = false;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let fallbackEls = null;

    // ---- shader plumbing ------------------------------------------------
    const textures = new Array(count).fill(null), aspects = new Array(count).fill(16 / 9);
    const U = {};
    function compile(type, src) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    function initGL() {
      program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      ['uTex', 'uRes', 'uImgAspect', 'uTime', 'uS', 'uAlpha', 'uFocusX', 'uZoom', 'uFocus', 'uPan', 'uMouse', 'uBlur', 'uExpo', 'uShake', 'uTaps', 'uBloomTaps',
       'uGlow', 'uGlowCol', 'uRays', 'uFlare', 'uWater', 'uWaterAmt', 'uFog', 'uFogAmt', 'uSweep', 'uDust', 'uTwinkle'].forEach(n => U[n] = gl.getUniformLocation(program, n));
    }
    const loadImage = src => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const srcFor = s => (mobile && matchMedia('(max-aspect-ratio: 1/1)').matches && s.srcMobile) || (innerWidth <= 1400 && s.src1280) || s.src;

    function uploadTexture(i, img) {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([p, v]) => gl.texParameteri(gl.TEXTURE_2D, p, v));
      textures[i] = tex; aspects[i] = img.naturalWidth / img.naturalHeight;
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5);
      const cap = Math.min(1, (mobile ? 1400 : 2560) / Math.max(1, hero.clientWidth * dpr));
      const w = Math.max(2, Math.round(hero.clientWidth * dpr * cap)), h = Math.max(2, Math.round(hero.clientHeight * dpr * cap));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
    }

    function drawLayer(l, t) {
      const fx = FX_BY_INDEX[l.index];
      if (!textures[l.index]) return;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textures[l.index]); gl.uniform1i(U.uTex, 0);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uImgAspect, aspects[l.index]);
      gl.uniform1f(U.uTime, t); gl.uniform1f(U.uS, l.u); gl.uniform1f(U.uAlpha, l.alpha);
      gl.uniform1f(U.uFocusX, fx.focusX);
      gl.uniform1f(U.uZoom, l.zoom); gl.uniform2f(U.uFocus, l.focus[0], l.focus[1]); gl.uniform2f(U.uPan, l.pan[0], l.pan[1]);
      gl.uniform2f(U.uMouse, mouse.x, mouse.y);
      gl.uniform1f(U.uBlur, l.blur); gl.uniform1f(U.uExpo, l.expo); gl.uniform2f(U.uShake, l.shake[0], l.shake[1]);
      gl.uniform1f(U.uTaps, l.blur > 0.002 ? (mobile ? 7 : 12) : 1);
      gl.uniform1f(U.uBloomTaps, mobile ? 4 : 8);
      gl.uniform3f(U.uGlow, ...fx.glow); gl.uniform3f(U.uGlowCol, ...fx.glowCol);
      gl.uniform1f(U.uRays, fx.rays); gl.uniform1f(U.uFlare, fx.flare);
      gl.uniform4f(U.uWater, ...fx.water); gl.uniform1f(U.uWaterAmt, fx.waterAmt);
      gl.uniform2f(U.uFog, ...fx.fog); gl.uniform1f(U.uFogAmt, fx.fogAmt);
      gl.uniform1f(U.uSweep, fx.sweep); gl.uniform1f(U.uDust, fx.dust); gl.uniform1f(U.uTwinkle, fx.twinkle);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function currentLayers() {
      if (single) {                                            // single scene: ambient hold that eases back and forth
        const fx = FX_BY_INDEX[0], u = 0.5 - 0.5 * Math.cos(state.clock * 0.12);
        return { layers: [{ index: 0, u, alpha: 1, zoom: lerp(fx.hold.zoom[0], fx.hold.zoom[1], u), focus: lerp2(fx.hold.focus[0], fx.hold.focus[1], u), pan: lerp2(fx.hold.pan[0], fx.hold.pan[1], u), blur: 0, expo: 0, shake: [0, 0] }], sceneIndex: 0, progress: u };
      }
      return layersAt(state.clock, tl, count, motion);
    }

    function renderGL() {
      resize();
      gl.clearColor(0.02, 0.016, 0.012, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      const { layers, sceneIndex } = currentLayers();
      layers.forEach(l => drawLayer(l, state.clock));
      emitScene(sceneIndex);
      if (!state.live && layers.every(l => textures[l.index])) { state.live = true; hero.classList.add('is-live'); }
    }

    // ---- 2D fallback (no WebGL): same camera maths on <img> layers ------
    function startFallback() {
      canvas.hidden = true;
      const box = document.createElement('div'); box.className = 'cine-fallback'; box.setAttribute('aria-hidden', 'true');
      canvas.parentNode.insertBefore(box, canvas.nextSibling);
      fallbackEls = list.map(s => { const i = document.createElement('img'); i.alt = ''; i.decoding = 'async'; i.src = srcFor(s); i.style.opacity = 0; box.appendChild(i); return i; });
      hero.classList.add('is-live');
    }
    function renderFallback() {
      const { layers, sceneIndex } = currentLayers();
      fallbackEls.forEach(e => e.style.opacity = 0);
      layers.forEach(l => {
        const e = fallbackEls[l.index], fx = FX_BY_INDEX[l.index];
        e.style.opacity = l.alpha;
        e.style.transformOrigin = `${(l.focus[0] * 100).toFixed(1)}% ${((1 - l.focus[1]) * 100).toFixed(1)}%`;
        e.style.transform = `translate(${(-l.pan[0] * 100).toFixed(2)}%, ${(l.pan[1] * 100).toFixed(2)}%) scale(${l.zoom.toFixed(4)})`;
        e.style.objectPosition = `${(fx.focusX * 100).toFixed(0)}% 50%`;
      });
      emitScene(sceneIndex);
    }

    // ---- main loop ------------------------------------------------------
    const render = () => (fallbackEls ? renderFallback() : renderGL());
    function frame(now) {
      raf = 0;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      const run = state.playing && state.visible && !document.hidden;
      if (run) state.clock += dt;
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
      render();
      if (run) raf = requestAnimationFrame(frame); else last = 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    function begin() {
      if (started) return; started = true;
      new ResizeObserver(() => { if (!fallbackEls) resize(); kick(); }).observe(hero);
      new IntersectionObserver(es => { state.visible = es[0].isIntersecting; if (state.visible) kick(); }, { threshold: 0.02 }).observe(hero);
      document.addEventListener('visibilitychange', () => { last = 0; if (!document.hidden) kick(); });
      addEventListener('pointermove', e => { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = -((e.clientY / innerHeight) * 2 - 1); }, { passive: true });
      kick();
    }

    try {
      if (!gl) throw new Error('no webgl');
      initGL();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!fallbackEls) { startFallback(); kick(); } });
      // Load the first scene before showing anything; the rest stream in behind it.
      Promise.all(list.map((s, i) => loadImage(srcFor(s)).then(img => { uploadTexture(i, img); kick(); }).catch(() => {}))).then(() => kick());
      begin();
    } catch (err) {
      startFallback(); begin();
    }

    const api = {
      get playing() { return state.playing; },
      get live() { return state.live; },
      get time() { return state.clock; },
      get duration() { return tl.total; },
      seek(t) { state.clock = t; kick(); },
      play() { state.playing = true; listeners.state(true); kick(); },
      pause() { state.playing = false; listeners.state(false); render(); },
      toggle() { state.playing ? api.pause() : api.play(); return state.playing; },
      destroy() { cancelAnimationFrame(raf); }
    };
    listeners.state(state.playing);
    return api;
  }

  window.RHCinematic = { create, _layersAt: layersAt, _buildTimeline: buildTimeline };
})();
