/* © 2026 Софья Моторина. Карст, вариант «Вода»: поверхность фонтана откликается на курсор.
   Волновое уравнение считается на сетке в JS, WebGL рисует фото со смещением и бликом.
   Капель нет: при загрузке по воде один раз проходит след, как от ладони, дальше вода реагирует только на курсор.
   Без WebGL или при ошибке картинка остаётся обычным <img>. */
(function () {
  const canvas = document.getElementById('water');
  const img = document.getElementById('heroImg');
  const hero = document.getElementById('hero');
  if (!canvas || !img) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return;

  const vs = `attribute vec2 a; varying vec2 v;
    void main(){ v = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }`;
  const fs = `precision mediump float;
    uniform sampler2D uImg, uH; uniform vec2 uTexel, uScale, uOffset; uniform float uStrength, uBright;
    varying vec2 v;
    float h(vec2 p){ return texture2D(uH, p).r * 2. - 1.; }
    void main(){
      float l = h(v - vec2(uTexel.x, 0.)), r = h(v + vec2(uTexel.x, 0.));
      float t = h(v - vec2(0., uTexel.y)), b = h(v + vec2(0., uTexel.y));
      vec2 g = vec2(r - l, b - t);
      vec2 uv = clamp((v + g * uStrength) * uScale + uOffset, 0., 1.);
      vec3 c = texture2D(uImg, uv).rgb;
      vec3 n = normalize(vec3(-g * 7., 1.));
      float spec = pow(max(dot(n, normalize(vec3(-.35, -.55, 1.))), 0.), 90.);
      c += (dot(g, vec2(-.6, -.9)) * .35) + spec * .55;
      gl_FragColor = vec4(c * uBright, 1.);
    }`;
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);

  const U = n => gl.getUniformLocation(prog, n);
  const uTexel = U('uTexel'), uScale = U('uScale'), uOffset = U('uOffset'), uStrength = U('uStrength'), uBright = U('uBright');
  gl.uniform1i(U('uImg'), 0);
  gl.uniform1i(U('uH'), 1);

  function tex(unit) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  const imgTex = tex(0);
  const hTex = tex(1);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  // сетка симуляции
  let cols = 0, rows = 0, cur, prev, bytes;
  function grid() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    cols = innerWidth < 700 ? 120 : 220;
    rows = Math.max(40, Math.round(cols * h / w));
    cur = new Float32Array(cols * rows);
    prev = new Float32Array(cols * rows);
    bytes = new Uint8Array(cols * rows);
    gl.uniform2f(uTexel, 1 / cols, 1 / rows);
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // как object-fit: cover
    const ca = w / h, ia = img.naturalWidth / img.naturalHeight;
    if (ca > ia) { gl.uniform2f(uScale, 1, ia / ca); gl.uniform2f(uOffset, 0, (1 - ia / ca) * .62); }
    else { gl.uniform2f(uScale, ca / ia, 1); gl.uniform2f(uOffset, (1 - ca / ia) / 2, 0); }
    gl.uniform1f(uStrength, innerWidth < 700 ? .045 : .03);
    grid();
  }

  function drop(x, y, r, a) { // x, y — 0..1
    const cx = Math.round(x * (cols - 1)), cy = Math.round(y * (rows - 1));
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.sqrt(i * i + j * j); if (d > r) continue;
      const X = cx + i, Y = cy + j; if (X < 1 || Y < 1 || X >= cols - 1 || Y >= rows - 1) continue;
      cur[Y * cols + X] += a * (Math.cos(d / r * Math.PI) * .5 + .5);
    }
  }

  function step() {
    const damp = .984;
    for (let y = 1; y < rows - 1; y++) {
      const o = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const i = o + x;
        let n = (cur[i - 1] + cur[i + 1] + cur[i - cols] + cur[i + cols]) * .5 - prev[i];
        n *= damp;
        prev[i] = n > 1 ? 1 : n < -1 ? -1 : n;
      }
    }
    const t = prev; prev = cur; cur = t;
  }

  function upload() {
    for (let i = 0; i < cur.length; i++) bytes[i] = 128 + cur[i] * 110;
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, cols, rows, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes);
  }

  // указатель
  let lx = -1, ly = -1;
  hero.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (lx >= 0) {
      const dist = Math.hypot(x - lx, y - ly);
      const n = Math.min(6, Math.ceil(dist * 60));
      for (let k = 1; k <= n; k++) drop(lx + (x - lx) * k / n, ly + (y - ly) * k / n, 3, Math.min(.5, .12 + dist * 5) / n * 1.6);
    }
    lx = x; ly = y;
  });
  hero.addEventListener('pointerleave', () => { lx = ly = -1; });
  hero.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    drop((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 7, -1);
  });

  let visible = true, started = 0, raf = 0, wx = -1;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(hero);

  function loop(t) {
    raf = 0;
    if (!visible) return;
    if (!started) started = t;
    const life = (t - started) / 1000;
    // вступление: фото проявляется из темноты
    const k = Math.min(1, life / 2.2), ease = 1 - Math.pow(1 - k, 3);
    gl.uniform1f(uBright, .75 + .25 * ease);
    // вступление: один след по воде слева направо
    if (!reduce && life > .5 && life < 2.3) {
      const k2 = (life - .5) / 1.8, x = .08 + k2 * .84, y = .62 - Math.sin(k2 * Math.PI) * .12;
      if (wx >= 0) drop(x, y, 3, .22);
      wx = x;
    }
    step(); step();
    upload();
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    try {
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      if (gl.getError() !== gl.NO_ERROR) return;
    } catch (e) { return; } // картинка без CORS — остаёмся на <img>
    resize();
    addEventListener('resize', resize);
    document.documentElement.classList.add('has-gl');
    raf = requestAnimationFrame(loop);
  }
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
})();
