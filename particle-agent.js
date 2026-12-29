/*
 * Particle Agent: a faceless bust made of particles, drawn with plain WebGL.
 * Vanilla port of the "Particle Agent" component (21st.dev, @movin), trimmed
 * to the idle state: the figure assembles from dust, breathes, and turns its
 * head toward the cursor. Particles part around the pointer.
 *
 * Usage: ParticleAgent.mount(canvas, host), where `host` is the element whose
 * area counts as "the pointer is near".
 */
(function () {
  'use strict';

  /* ───────────── Shape: the bust ───────────── */

  function mulberry(seed) {
    var a = seed;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp01(x) { return Math.min(1, Math.max(0, x)); }
  function smooth(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function smoothMax(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }
  function normalize(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }

  var BUST_TOP = 1, BUST_BOTTOM = -1.1, BUST_LIFT = 0.05;
  var NECK = 0.16, SHOULDER = 1.0, COLLAR = -0.1;

  function section(y) {
    var t = (y - 0.5) / 0.5, hx = 0, hz = 0;
    if (Math.abs(t) < 1) {
      var c = Math.sqrt(1 - t * t);
      hx = 0.37 * c * (1 + 0.3 * t);
      hz = 0.42 * c * (1 + 0.2 * t);
    }
    var bx = 0, bz = 0;
    if (y < 0.3) {
      var slope = NECK + (COLLAR - y) * 1.9;
      bx = -smoothMax(-smoothMax(NECK, slope, 0.16), -SHOULDER, 0.3);
      bz = NECK + 0.14 * smooth(COLLAR, COLLAR - 0.5, y);
    }
    return {
      rx: smoothMax(hx, bx, 0.03),
      rz: smoothMax(hz, bz, 0.03),
      cz: -0.03 + 0.07 * smooth(-0.1, 0.25, y),
      n: 2 + 0.6 * smooth(COLLAR - 0.05, COLLAR - 0.55, y)
    };
  }

  function bustPoint(y, theta) {
    var s = section(y), c = Math.cos(theta), sn = Math.sin(theta), e = 2 / s.n;
    return [s.rx * Math.sign(c) * Math.pow(Math.abs(c), e), y, s.cz + s.rz * Math.sign(sn) * Math.pow(Math.abs(sn), e)];
  }

  function buildBust(count) {
    var rand = mulberry(7), STEPS = 600, dy = (BUST_TOP - BUST_BOTTOM) / STEPS;
    var cdf = new Float32Array(STEPS), total = 0, i;
    for (i = 0; i < STEPS; i++) {
      var a = section(BUST_TOP - i * dy), b = section(BUST_TOP - (i + 1) * dy);
      total += (a.rx + a.rz + b.rx + b.rz) * Math.hypot(dy, (b.rx + b.rz - a.rx - a.rz) / 2);
      cdf[i] = total;
    }
    var EPS = 0.004, pos = new Float32Array(count * 3), nor = new Float32Array(count * 3);
    for (i = 0; i < count; i++) {
      var pick = rand() * total, lo = 0, hi = STEPS - 1;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (cdf[mid] < pick) lo = mid + 1; else hi = mid; }
      var y = BUST_TOP - (lo + rand()) * dy, sec = section(y), big = Math.max(sec.rx, sec.rz) || 1, theta = 0;
      for (var tries = 0; tries < 12; tries++) {
        theta = rand() * Math.PI * 2;
        if (rand() * big <= Math.hypot(sec.rx * Math.sin(theta), sec.rz * Math.cos(theta))) break;
      }
      var p = bustPoint(y, theta);
      var A = bustPoint(y, theta + EPS), B = bustPoint(y, theta - EPS), C = bustPoint(y + EPS, theta), D = bustPoint(y - EPS, theta);
      var tu = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], tv = [C[0] - D[0], C[1] - D[1], C[2] - D[2]];
      var n = normalize([tu[1] * tv[2] - tu[2] * tv[1], tu[2] * tv[0] - tu[0] * tv[2], tu[0] * tv[1] - tu[1] * tv[0]]);
      var out = p[0] * n[0] + (Math.max(0, y - 0.5) + 0.05) * n[1] + (p[2] - sec.cz) * n[2];
      if (out < 0) n = [-n[0], -n[1], -n[2]];
      p[1] += BUST_LIFT;
      pos.set(p, i * 3);
      nor.set(n, i * 3);
    }
    return { pos: pos, nor: nor };
  }

  /* ───────────── Shaders ───────────── */

  var VERT = [
    'attribute vec3 aPos;',
    'attribute vec3 aNor;',
    'attribute vec3 aSeed;',
    'uniform vec2 uCenter;',
    'uniform vec2 uScale;',
    'uniform float uSize;',
    'uniform float uTime;',
    'uniform vec2 uBody;',
    'uniform vec2 uHead;',
    'uniform vec3 uPointer;',
    'uniform float uDensity;',
    'varying float vAlpha;',
    'const float CAMERA = 5.0;',
    'const float CHIN = ' + BUST_LIFT.toFixed(3) + ';',
    'vec3 turn(vec3 v, vec2 by) {',
    '  float cy = cos(by.x); float sy = sin(by.x); float cp = cos(by.y); float sp = sin(by.y);',
    '  vec3 a = vec3(cy * v.x + sy * v.z, v.y, -sy * v.x + cy * v.z);',
    '  return vec3(a.x, cp * a.y - sp * a.z, sp * a.y + cp * a.z);',
    '}',
    'void main() {',
    '  vec3 n0 = normalize(aNor + 0.0001);',
    '  float hy = aPos.y - CHIN;',
    // Idle drift: each particle wanders a hair around its place.
    '  vec3 drift = vec3(',
    '    sin(uTime * (0.5 + aSeed.x) + aSeed.y * 6.283),',
    '    cos(uTime * (0.4 + aSeed.y) + aSeed.z * 6.283),',
    '    sin(uTime * (0.45 + aSeed.z) + aSeed.x * 6.283));',
    '  vec3 p = aPos + drift * 0.007;',
    // Pose: the head turns about the base of the neck, then the whole figure a little.
    '  float bend = smoothstep(-0.05, 0.3, hy);',
    '  vec3 pivot = vec3(0.0, CHIN + 0.02, 0.0);',
    '  p = turn(p - pivot, uHead * bend) + pivot;',
    '  vec3 n = turn(n0, uHead * bend);',
    '  p = turn(p, uBody);',
    '  n = turn(n, uBody);',
    '  float persp = CAMERA / (CAMERA - p.z);',
    '  vec2 screen = p.xy * persp;',
    // Pointer: particles part around the cursor and light up near it.
    '  vec2 away = screen - uPointer.xy;',
    '  float near = exp(-dot(away, away) * 14.0) * uPointer.z;',
    '  screen += normalize(away + 0.0001) * near * 0.09;',
    '  gl_Position = vec4(uCenter + screen * uScale, 0.0, 1.0);',
    // Lighting: a dark glossy solid, bright along the rim, one key light from above-left.
    '  vec3 toCamera = normalize(vec3(-p.xy, CAMERA - p.z));',
    '  float facing = dot(n, toCamera);',
    '  float rim = pow(1.0 - clamp(abs(facing), 0.0, 1.0), 2.4);',
    '  float key = max(dot(n, normalize(vec3(-0.5, 0.8, 0.55))), 0.0);',
    '  float bounce = max(dot(n, normalize(vec3(0.0, -0.85, 0.5))), 0.0);',
    '  float light = 0.07 + 0.45 * key * key + 1.1 * rim + 0.7 * pow(bounce, 3.0);',
    '  light += near * 0.45;',
    '  light *= mix(0.1, 1.0, smoothstep(-0.2, 0.15, facing));',
    // The hem: from the chest down the body fades into the background.
    '  light *= smoothstep(-1.0, -0.3, aPos.y);',
    '  light *= 0.85 + 0.15 * sin(uTime * 1.3 + aSeed.x * 40.0);',
    '  light *= uDensity;',
    '  gl_PointSize = max(1.0, uSize * (0.8 + 0.7 * light) * persp * (0.75 + 0.5 * aSeed.y));',
    '  vAlpha = clamp(light, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FRAG = [
    'precision mediump float;',
    'uniform vec3 uInk;',
    'varying float vAlpha;',
    'void main() {',
    '  float d = length(gl_PointCoord - 0.5);',
    '  float a = smoothstep(0.5, 0.25, d) * vAlpha;',
    '  gl_FragColor = vec4(uInk * a, a);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }

  /* ───────────── Engine ───────────── */

  function mount(canvas, host) {
    var gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    var vert = compile(gl, gl.VERTEX_SHADER, VERT), frag = compile(gl, gl.FRAGMENT_SHADER, FRAG), program = gl.createProgram();
    if (!vert || !frag || !program) return null;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var count = 60000;
    var target = buildBust(count);
    var pos = new Float32Array(count * 3), vel = new Float32Array(count * 3);
    var stiff = new Float32Array(count), seed = new Float32Array(count * 3), i;
    for (i = 0; i < count; i++) {
      stiff[i] = 14 + Math.random() * 26;
      for (var k = 0; k < 3; k++) seed[i * 3 + k] = Math.random();
    }
    if (reduced) pos.set(target.pos);
    else for (i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 6; // arrival: assemble from dust

    function attribute(name, data, usage) {
      var buf = gl.createBuffer(), loc = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      return buf;
    }
    var posBuffer = attribute('aPos', pos, gl.DYNAMIC_DRAW);
    attribute('aNor', target.nor, gl.STATIC_DRAW);
    attribute('aSeed', seed, gl.STATIC_DRAW);

    var U = {};
    ['uCenter', 'uScale', 'uSize', 'uTime', 'uBody', 'uHead', 'uPointer', 'uDensity', 'uInk'].forEach(function (n) { U[n] = gl.getUniformLocation(program, n); });

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    var frame = { width: 0, height: 0, cx: 0, cy: 0, unit: 100 }, dpr = 1, time = 0, settled = reduced;
    var lookX = 0, lookY = 0, pointerX = 0, pointerY = 0, presence = 0;
    var pointer = { x: 0, y: 0, on: false };

    function ink() {
      // White grains on the dark theme, near-black grains on the light one.
      var light = document.documentElement.getAttribute('data-theme') === 'light';
      return light ? [0.08, 0.075, 0.065] : [1, 0.98, 0.95];
    }

    function step(dt) {
      if (!settled) {
        var damp = Math.exp(-dt * 7), tp = target.pos, moving = 0;
        for (var i = 0; i < count; i++) {
          var kk = stiff[i] * dt;
          for (var j = i * 3, end = j + 3; j < end; j++) {
            var v = (vel[j] + (tp[j] - pos[j]) * kk) * damp;
            vel[j] = v;
            pos[j] += v * dt;
            if (v > 1e-4 || v < -1e-4) moving = 1;
          }
        }
        // Once every grain has arrived, stop simulating and uploading positions.
        if (!moving) { settled = true; pos.set(tp); gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); }
      }
      var rect = canvas.getBoundingClientRect();
      var ux = (pointer.x - rect.left - frame.cx) / frame.unit;
      var uy = -(pointer.y - rect.top - frame.cy) / frame.unit;
      presence += ((pointer.on ? 1 : 0) - presence) * Math.min(1, dt * 5);
      if (pointer.on) {
        var quick = Math.min(1, dt * 12);
        pointerX += (ux - pointerX) * quick;
        pointerY += (uy - pointerY) * quick;
      }
      var lazy = Math.min(1, dt * 3);
      lookX += ((pointer.on ? clamp(ux / 3.5, -1, 1) : 0) - lookX) * lazy;
      lookY += ((pointer.on ? clamp(-uy / 3, -1, 1) : 0) - lookY) * lazy;
    }

    function draw() {
      if (!frame.width) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.uCenter, (frame.cx / frame.width) * 2 - 1, 1 - (frame.cy / frame.height) * 2);
      gl.uniform2f(U.uScale, (frame.unit * 2) / frame.width, (frame.unit * 2) / frame.height);
      gl.uniform1f(U.uSize, Math.max(1, frame.unit * 0.0052) * dpr);
      gl.uniform1f(U.uDensity, clamp(Math.pow(frame.unit / 150, 0.9), 0.16, 1));
      gl.uniform1f(U.uTime, time);
      gl.uniform2f(U.uHead, lookX * 0.5, lookY * 0.24);
      gl.uniform2f(U.uBody, lookX * 0.12 + Math.sin(time * 0.4) * 0.05, lookY * 0.05 + Math.sin(time * 0.31) * 0.02);
      gl.uniform3f(U.uPointer, pointerX, pointerY, presence);
      var c = ink();
      gl.uniform3f(U.uInk, c[0], c[1], c[2]);
      if (!settled) { gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); }
      gl.drawArrays(gl.POINTS, 0, count);
    }

    function measure() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
      // The figure fills about 80% of the canvas height (it is ~2.1 units tall).
      frame = { width: w, height: h, cx: w / 2, cy: h / 2, unit: (h * 0.8) / 2.25 };
      draw();
    }

    var raf = 0, last = 0;
    function tick(now) {
      var dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      time += dt;
      step(dt);
      draw();
      raf = requestAnimationFrame(tick);
    }
    function start() { if (raf || reduced) return; last = performance.now(); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); raf = 0; }

    // The head follows the cursor only while it is over the hero (mouse/pen, not touch).
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = host.getBoundingClientRect();
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.on = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    }, { passive: true });
    document.addEventListener('pointerleave', function () { pointer.on = false; });

    new ResizeObserver(measure).observe(canvas);
    new IntersectionObserver(function (entries) { entries[0].isIntersecting ? start() : stop(); }).observe(canvas);
    // Redraw at once when the theme flips, even with reduced motion (no loop).
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    measure();
    return { start: start, stop: stop };
  }

  window.ParticleAgent = { mount: mount };
})();
