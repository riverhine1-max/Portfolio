/*
 * Cinematic looping hero.
 * Three still scenes become a live, seamlessly looping film in a single WebGL
 * fragment shader: slow camera push, drifting fog, water shimmer, sun/eclipse
 * glow and rays, light sweeps, floating dust, star twinkle, bloom, vignette
 * and film grain. Nothing is pre-rendered, so the page stays light and the
 * loop never visibly "resets". Falls back to CSS-style image motion without WebGL.
 *
 * Debug: add ?t=12.5 to the URL to freeze the film at 12.5 seconds.
 */
(() => {
  'use strict';

  const SCENE_SECONDS = 9;      // time each scene holds the screen
  const FADE_SECONDS = 2.4;     // crossfade overlap between scenes
  const LIFE = SCENE_SECONDS + FADE_SECONDS;

  // All coordinates are in image UV space, origin bottom-left.
  const SCENES = [
    { // Ridge at dusk — sun, cloud sea, infinity pool
      src: 'Images/cinematic/scene-1.webp', focusX: 0.56,
      zoom: [1.06, 1.14], pan: [[-0.010, -0.004], [0.012, 0.006]],
      glow: [0.487, 0.52, 0.6], glowCol: [1.0, 0.72, 0.36], rays: 0.35, flare: 0.0,
      water: [0.43, 0.88, 0.10, 0.33], waterAmt: 1.0,
      fog: [0.21, 0.17], fogAmt: 1.0,
      sweep: 0.0, dust: 0.55, twinkle: 0.0, label: 'Ridge at dusk'
    },
    { // Obsidian hall — brass ribbons, polished floor
      src: 'Images/cinematic/scene-2.webp', focusX: 0.5,
      zoom: [1.13, 1.05], pan: [[0.014, 0.0], [-0.012, 0.004]],
      glow: [0.30, 0.62, 0.10], glowCol: [1.0, 0.7, 0.32], rays: 0.0, flare: 0.0,
      water: [0.0, 1.0, 0.0, 0.28], waterAmt: 0.65,
      fog: [0.27, 0.12], fogAmt: 0.45,
      sweep: 1.0, dust: 1.0, twinkle: 0.0, label: 'Obsidian hall'
    },
    { // Eclipse shore — corona flare, still lake, stars
      src: 'Images/cinematic/scene-3.webp', focusX: 0.66,
      zoom: [1.05, 1.13], pan: [[0.010, -0.004], [-0.012, 0.004]],
      glow: [0.815, 0.857, 1.0], glowCol: [1.0, 0.78, 0.46], rays: 0.5, flare: 1.0,
      water: [0.0, 1.0, 0.03, 0.27], waterAmt: 1.0,
      fog: [0.33, 0.10], fogAmt: 0.8,
      sweep: 0.0, dust: 0.3, twinkle: 1.0, label: 'Eclipse shore'
    }
  ];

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
    uniform float uS;
    uniform float uAlpha;
    uniform float uFocusX;
    uniform vec2  uZoom;
    uniform vec4  uPan;          // from.xy, to.xy
    uniform vec2  uMouse;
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

      float z = mix(uZoom.x, uZoom.y, uS);
      vec2 pan = mix(uPan.xy, uPan.zw, uS);
      vec2 p = (vUv - 0.5) * vis / z;

      // Mouse parallax: nearer (lower) parts of the frame move more.
      float near = 1.0 - vUv.y;
      vec2 uv = center + p + pan + uMouse * vec2(0.010, 0.006) * (0.25 + 0.75 * near);

      // Water / polished-floor shimmer (distortion)
      vec2 wx = vec2(smoothstep(uWater.x, uWater.x + 0.03, uv.x) * (1.0 - smoothstep(uWater.y - 0.03, uWater.y, uv.x)), 1.0);
      float wy = smoothstep(uWater.z, uWater.z + 0.02, uv.y) * (1.0 - smoothstep(uWater.w - 0.02, uWater.w, uv.y));
      float wm = wx.x * wy * uWaterAmt;
      float depthK = 1.0 - clamp((uv.y - uWater.z) / max(0.001, uWater.w - uWater.z), 0.0, 1.0);
      float ripple = sin(uv.y * 190.0 + uTime * 1.25 + vnoise(uv * 14.0) * 6.0)
                   + 0.6 * sin(uv.y * 410.0 - uTime * 0.8);
      vec2 duv = uv;
      duv.x += ripple * 0.0011 * wm * (0.35 + depthK);
      duv.y += sin(uv.x * 120.0 - uTime * 0.7) * 0.0005 * wm;

      vec3 col = texture2D(uTex, duv).rgb;
      float L = luma(col);

      // Bloom: a cheap ring of taps, only bright pixels contribute.
      vec3 bloom = vec3(0.0);
      for (int i = 0; i < 8; i++){
        float ang = float(i) * 0.7854;
        vec2 o = vec2(cos(ang), sin(ang)) * vec2(0.006 / uImgAspect, 0.006) * 1.6;
        vec3 s = texture2D(uTex, duv + o).rgb;
        bloom += max(s - 0.55, 0.0);
        vec3 s2 = texture2D(uTex, duv + o * 2.6).rgb;
        bloom += max(s2 - 0.62, 0.0) * 0.6;
      }
      col += bloom * 0.06;

      // Water glitter: only where the reflection is already bright.
      float glit = pow(vnoise(vec2(uv.x * 90.0, uv.y * 420.0 - uTime * 0.7)), 7.0);
      col += vec3(1.0, 0.78, 0.45) * glit * 3.2 * pow(L, 1.4) * wm;

      // Sun / eclipse glow, pulsing rays and horizontal flare streak.
      vec2 gd = (uv - uGlow.xy) * vec2(uImgAspect, 1.0);
      float d = length(gd);
      float pulse = 0.86 + 0.10 * sin(uTime * 0.9) + 0.04 * sin(uTime * 2.3 + 1.0);
      float halo = exp(-d * 6.0) * 0.40 + exp(-d * 24.0) * 0.85;
      col += uGlowCol * halo * uGlow.z * pulse;
      float ang = atan(gd.y, gd.x);
      float rays = pow(abs(sin(ang * 7.0 + uTime * 0.05 + vnoise(vec2(ang * 3.0, uTime * 0.1)) * 2.0)), 18.0);
      col += uGlowCol * rays * exp(-d * 3.2) * 0.22 * uRays * pulse;
      col += uGlowCol * exp(-abs(gd.y) * 70.0) * exp(-abs(gd.x) * 2.4) * 0.30 * uFlare * pulse;

      // Drifting fog band, warm where it catches light.
      float band = exp(-pow((uv.y - uFog.x) / uFog.y, 2.0));
      float f1 = fbm(vec2(uv.x * 3.2 + uTime * 0.018, uv.y * 7.0));
      float f2 = fbm(vec2(uv.x * 5.5 - uTime * 0.026, uv.y * 11.0 + 4.0));
      float fog = smoothstep(0.38, 0.82, f1 * 0.62 + f2 * 0.48) * band * uFogAmt;
      float lit = 0.10 + 1.6 * exp(-length((uv - uGlow.xy) * vec2(uImgAspect, 1.0)) * 1.6) * uGlow.z;
      col += vec3(0.50, 0.40, 0.30) * fog * lit * 0.42;

      // Light sweep gliding over polished metal (once per scene).
      float sx = uv.x + uv.y * 0.45;
      float sc = -0.35 + uS * 2.0;
      col += vec3(1.0, 0.76, 0.42) * exp(-pow((sx - sc) / 0.07, 2.0)) * pow(L, 1.3) * 2.2 * uSweep;

      // Dust / embers rising through the light.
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

      // Star twinkle: per-texel, only on small dim highlights in the upper sky, away from the glow.
      float st = hash(floor(uv * vec2(uImgAspect * 941.0, 941.0)));
      float skyMask = smoothstep(0.5, 0.75, uv.y) * smoothstep(0.22, 0.5, d);
      float starL = smoothstep(0.18, 0.4, L) * (1.0 - smoothstep(0.55, 0.8, L));
      col *= 1.0 + uTwinkle * skyMask * starL * sin(uTime * (1.2 + st * 3.0) + st * 40.0) * 0.6;

      // Soft highlight roll-off (keeps hue, avoids clipped/negative channels), then a gentle S-curve.
      vec3 hi = step(vec3(0.8), col);
      col = mix(col, 0.8 + 0.2 * (1.0 - exp(-(col - 0.8) / 0.2)), hi);
      col = clamp(col, 0.0, 1.0);
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.18);
      vec2 vc = vUv - 0.5;
      col *= 1.0 - smoothstep(0.28, 0.95, length(vc * vec2(1.0, 1.15))) * 0.62;
      col += (hash(vUv * uRes + fract(uTime) * 91.0) - 0.5) * 0.035;

      gl_FragColor = vec4(max(col, 0.0), uAlpha);
    }`;

  const $ = (s, r = document) => r.querySelector(s);
  const hero = $('#cine');
  const canvas = $('#cine-canvas');
  const fallback = $('#cine-fallback');
  const toggle = $('#cine-toggle');
  const clockEl = $('#cine-clock');
  const railItems = [...document.querySelectorAll('[data-scene]')];
  if (!hero || !canvas) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const freeze = parseFloat(new URLSearchParams(location.search).get('t'));
  const frozen = Number.isFinite(freeze);

  // ---- live clock (Meridian, Idaho) -------------------------------------
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Boise', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tickClock = () => { if (clockEl) clockEl.textContent = 'Meridian, ID · ' + fmt.format(new Date()); };
  tickClock(); setInterval(tickClock, 1000);

  // ---- timeline ----------------------------------------------------------
  // Returns [{index, s (0..1 camera progress), alpha}] drawn back-to-front.
  function layersAt(t) {
    const cycle = SCENES.length * SCENE_SECONDS;
    const tt = ((t % cycle) + cycle) % cycle;
    const cur = Math.floor(tt / SCENE_SECONDS);
    const local = tt - cur * SCENE_SECONDS;
    const out = [];
    if (local < FADE_SECONDS) {
      const prev = (cur + SCENES.length - 1) % SCENES.length;
      out.push({ index: prev, s: Math.min(1, (local + SCENE_SECONDS) / LIFE), alpha: 1 });
      const k = local / FADE_SECONDS;
      out.push({ index: cur, s: local / LIFE, alpha: k * k * (3 - 2 * k) });
    } else {
      out.push({ index: cur, s: local / LIFE, alpha: 1 });
    }
    return { out, cur, local };
  }

  function updateRail(t) {
    if (!railItems.length) return;
    const { cur, local } = layersAt(t);
    railItems.forEach((el, i) => {
      el.classList.toggle('is-on', i === cur);
      el.style.setProperty('--p', i === cur ? Math.min(1, local / SCENE_SECONDS).toFixed(3) : 0);
    });
  }

  // ---- shared state ------------------------------------------------------
  let clock = frozen ? freeze : (reduced ? 2 : 0);
  let playing = !(frozen || reduced);
  let visible = true;
  let last = 0, raf = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => {
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = -((e.clientY / innerHeight) * 2 - 1);
  }, { passive: true });

  function setToggle() {
    if (!toggle) return;
    toggle.textContent = playing ? 'Pause film' : 'Play film';
    toggle.setAttribute('aria-pressed', String(!playing));
  }
  toggle && toggle.addEventListener('click', () => { playing = !playing; setToggle(); if (playing) kick(); });
  setToggle();

  // ---- WebGL -------------------------------------------------------------
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: frozen });
  const loadImage = src => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

  if (!gl) { startFallback(); return; }

  function compile(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) { console.warn('[cinematic] shader failed, using fallback:', err); startFallback(); return; }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const U = {};
  ['uTex', 'uRes', 'uImgAspect', 'uTime', 'uS', 'uAlpha', 'uFocusX', 'uZoom', 'uPan', 'uMouse', 'uGlow', 'uGlowCol', 'uRays', 'uFlare', 'uWater', 'uWaterAmt', 'uFog', 'uFogAmt', 'uSweep', 'uDust', 'uTwinkle']
    .forEach(n => U[n] = gl.getUniformLocation(prog, n));

  const textures = new Array(SCENES.length).fill(null);
  const aspects = new Array(SCENES.length).fill(16 / 9);
  SCENES.forEach((sc, i) => loadImage(sc.src).then(img => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures[i] = tex; aspects[i] = img.naturalWidth / img.naturalHeight;
    hero.classList.add('is-ready');
    kick();
  }).catch(() => {}));

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const cap = Math.min(1, 2560 / Math.max(1, hero.clientWidth * dpr));
    const w = Math.max(2, Math.round(hero.clientWidth * dpr * cap));
    const h = Math.max(2, Math.round(hero.clientHeight * dpr * cap));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
  }
  new ResizeObserver(() => { resize(); kick(); }).observe(hero);

  function drawLayer(layer, t) {
    const sc = SCENES[layer.index];
    if (!textures[layer.index]) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[layer.index]);
    gl.uniform1i(U.uTex, 0);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uImgAspect, aspects[layer.index]);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uS, layer.s);
    gl.uniform1f(U.uAlpha, layer.alpha);
    gl.uniform1f(U.uFocusX, sc.focusX);
    gl.uniform2f(U.uZoom, sc.zoom[0], sc.zoom[1]);
    gl.uniform4f(U.uPan, sc.pan[0][0], sc.pan[0][1], sc.pan[1][0], sc.pan[1][1]);
    gl.uniform2f(U.uMouse, mouse.x, mouse.y);
    gl.uniform3f(U.uGlow, ...sc.glow);
    gl.uniform3f(U.uGlowCol, ...sc.glowCol);
    gl.uniform1f(U.uRays, sc.rays);
    gl.uniform1f(U.uFlare, sc.flare);
    gl.uniform4f(U.uWater, ...sc.water);
    gl.uniform1f(U.uWaterAmt, sc.waterAmt);
    gl.uniform2f(U.uFog, ...sc.fog);
    gl.uniform1f(U.uFogAmt, sc.fogAmt);
    gl.uniform1f(U.uSweep, sc.sweep);
    gl.uniform1f(U.uDust, sc.dust);
    gl.uniform1f(U.uTwinkle, sc.twinkle);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function render() {
    resize();
    gl.clearColor(0.02, 0.016, 0.012, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const { out } = layersAt(clock);
    out.forEach(l => drawLayer(l, clock));
    updateRail(clock);
  }

  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (playing && visible && !document.hidden) clock += dt;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    render();
    if (playing && visible && !document.hidden) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }, { threshold: 0.02 }).observe(hero);
  document.addEventListener('visibilitychange', () => { last = 0; if (!document.hidden) kick(); });
  gl.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); startFallback(); });
  window.__cinema = { setTime(t) { clock = t; kick(); }, get time() { return clock; } };
  kick();

  // ---- CSS-style fallback (no WebGL) -------------------------------------
  function startFallback() {
    canvas.hidden = true; fallback.hidden = false;
    const imgs = [...fallback.querySelectorAll('img')];
    imgs.forEach(i => i.loading = 'eager');
    let fr = 0, fl = 0;
    const step = now => {
      fr = 0;
      const dt = fl ? Math.min(0.1, (now - fl) / 1000) : 0; fl = now;
      if (playing && !document.hidden) clock += dt;
      const { out } = layersAt(clock);
      imgs.forEach(i => i.style.opacity = 0);
      out.forEach(l => {
        const sc = SCENES[l.index], im = imgs[l.index];
        const z = sc.zoom[0] + (sc.zoom[1] - sc.zoom[0]) * l.s;
        const px = (sc.pan[0][0] + (sc.pan[1][0] - sc.pan[0][0]) * l.s) * -100;
        const py = (sc.pan[0][1] + (sc.pan[1][1] - sc.pan[0][1]) * l.s) * 100;
        im.style.opacity = l.alpha;
        im.style.transform = `translate(${px}%, ${py}%) scale(${z})`;
      });
      updateRail(clock);
      if (playing && !document.hidden) fr = requestAnimationFrame(step);
    };
    const go = () => { if (!fr) fr = requestAnimationFrame(step); };
    toggle && toggle.addEventListener('click', go);
    document.addEventListener('visibilitychange', () => { fl = 0; go(); });
    go();
  }
})();
