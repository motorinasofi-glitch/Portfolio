/* © 2026 Софья Моторина. Все права защищены.
   Бутон: букет из лепестков-частиц. Букет рисуется на скрытом холсте, с него снимаются точки,
   каждая точка становится лепестком. Курсор дует на лепестки, скролл разносит их и собирает в один пион. */
(() => {
  const cv = document.getElementById('petals');
  const ctx = cv.getContext('2d');
  const stage = document.getElementById('stage');
  const copyA = document.getElementById('copyA');
  const copyB = document.getElementById('copyB');
  const counter = document.getElementById('counter');
  const glow = document.querySelector('.glow');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, DPR = 1, parts = [], drift = [], mobile = false;
  const mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };

  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- рисование цветов на скрытом холсте ---------- */
  function petal(g, x, y, len, wid, ang, col) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(wid, -len * .25, wid * .8, -len, 0, -len);
    g.bezierCurveTo(-wid * .8, -len, -wid, -len * .25, 0, 0);
    g.fillStyle = col; g.fill(); g.restore();
  }
  function peony(g, x, y, r, cols) {
    const layers = cols.length;
    for (let k = 0; k < layers; k++) {
      const n = 9 - k, rr = r * (1 - k * .2), off = k * .5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + off;
        petal(g, x, y, rr, rr * .62, a, cols[k]);
        // тонкий прорез между лепестками, чтобы цветок читался по слоям
        g.save(); g.globalCompositeOperation = 'destination-out'; g.translate(x, y); g.rotate(a);
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(rr * .62, -rr * .25, rr * .5, -rr, 0, -rr);
        g.lineWidth = Math.max(2, r * .035); g.stroke(); g.restore();
      }
    }
    g.beginPath(); g.arc(x, y, r * .14, 0, Math.PI * 2); g.fillStyle = '#f6d58a'; g.fill();
  }
  function rose(g, x, y, r, c1, c2) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = c1; g.fill();
    g.strokeStyle = c2; g.lineWidth = r * .14; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const rr = r * (.85 - i * .2);
      g.beginPath(); g.arc(x + i * r * .04, y - i * r * .03, rr, i * 1.7, i * 1.7 + Math.PI * 1.3); g.stroke();
    }
  }
  function blossom(g, x, y, r, col) {
    for (let i = 0; i < 5; i++) petal(g, x, y, r, r * .7, (i / 5) * Math.PI * 2, col);
    g.beginPath(); g.arc(x, y, r * .22, 0, Math.PI * 2); g.fillStyle = '#e9c46a'; g.fill();
  }
  function leaf(g, x, y, len, ang, col) { petal(g, x, y, len, len * .38, ang, col); }
  function stem(g, x1, y1, x2, y2, bend, w, col) {
    g.beginPath(); g.moveTo(x1, y1);
    g.quadraticCurveTo((x1 + x2) / 2 + bend, (y1 + y2) / 2, x2, y2);
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
  }

  function drawBouquet(g, cx, cy, S) {
    const u = S / 100, tieX = cx, tieY = cy + 22 * u;
    const heads = [
      // dx, dy, r, тип, цвета
      [-14, -20, 13, 'peony', ['#f7c6cf', '#f2a5b6', '#ea8ca2', '#de7290']],
      [12, -26, 12, 'peony', ['#fbe3d6', '#f6cdb8', '#f1b394', '#e99c7c']],
      [-2, -6, 10, 'rose', '#c8506b', '#8f2c45'],
      [22, -6, 8, 'rose', '#f0b2a0', '#c97b67'],
      [-28, -2, 8, 'rose', '#f5e6d3', '#d8c1a6'],
      [2, -38, 6, 'blossom', '#f7f1ea'],
      [-26, -32, 5, 'blossom', '#c9a6d8'],
      [28, -38, 5, 'blossom', '#f7f1ea'],
      [-8, -42, 4.5, 'blossom', '#f3a9b8'],
      [34, -20, 4.5, 'blossom', '#c9a6d8'],
      [-36, -16, 4.5, 'blossom', '#f7f1ea'],
      [10, 6, 5, 'blossom', '#f3a9b8'],
    ];
    // стебли
    for (const h of heads) stem(g, tieX, tieY, cx + h[0] * u, cy + h[1] * u, h[0] * u * .15, 1.1 * u, '#58734c');
    for (let i = -3; i <= 3; i++) stem(g, tieX, tieY, tieX + i * 2.2 * u, tieY + 30 * u, i * u, 1.2 * u, '#4d6843');
    // эвкалипт и листья
    const branches = [[-44, -30], [42, -44], [-40, 10], [40, 8], [0, -54], [-20, -50], [24, -52]];
    for (const [bx, by] of branches) {
      const ex = cx + bx * u, ey = cy + by * u;
      stem(g, tieX, tieY, ex, ey, bx * u * .1, .8 * u, '#6f8a6a');
      for (let t = .35; t <= 1; t += .13) {
        const lx = tieX + (ex - tieX) * t, ly = tieY + (ey - tieY) * t, ang = Math.atan2(ey - tieY, ex - tieX) + Math.PI / 2;
        const col = (t * 10 | 0) % 2 ? '#9fb7a2' : '#7e9b83';
        leaf(g, lx, ly, 5 * u, ang - 1.1, col); leaf(g, lx, ly, 5 * u, ang + 1.1 - Math.PI * 0, col);
      }
    }
    // головки цветов
    for (const h of heads) {
      const x = cx + h[0] * u, y = cy + h[1] * u, r = h[2] * u;
      if (h[3] === 'peony') peony(g, x, y, r, h[4]);
      else if (h[3] === 'rose') rose(g, x, y, r, h[4], h[5]);
      else blossom(g, x, y, r, h[4]);
    }
    // лента
    g.fillStyle = '#efe2cf';
    g.fillRect(tieX - 6 * u, tieY - 2 * u, 12 * u, 4 * u);
    petal(g, tieX, tieY, 9 * u, 5 * u, -2.2, '#efe2cf'); petal(g, tieX, tieY, 9 * u, 5 * u, 2.2, '#efe2cf');
    petal(g, tieX, tieY, 14 * u, 3 * u, 3.4, '#e4d3bc'); petal(g, tieX, tieY, 13 * u, 3 * u, 2.9, '#e4d3bc');
  }

  function drawSingle(g, cx, cy, r) {
    stem(g, cx, cy, cx - r * .25, cy + r * 2.2, -r * .3, r * .06, '#58734c');
    leaf(g, cx - r * .12, cy + r * 1.3, r * .9, -1.0, '#7e9b83');
    leaf(g, cx - r * .2, cy + r * 1.7, r * .8, 1.2, '#9fb7a2');
    peony(g, cx, cy, r, ['#f9d3da', '#f5b8c5', '#ef9fb1', '#e5859d', '#d76b88']);
  }

  function sample(drawFn, maxCount) {
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const g = off.getContext('2d', { willReadFrequently: true });
    drawFn(g);
    const d = g.getImageData(0, 0, W, H).data;
    let filled = 0;
    for (let i = 3; i < d.length; i += 16) if (d[i] > 120) filled++;
    const step = Math.max(3, Math.round(Math.sqrt((filled * 4) / maxCount)));
    const pts = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      const jx = Math.min(W - 1, x + (Math.random() * step | 0)), jy = Math.min(H - 1, y + (Math.random() * step | 0));
      const i = (jy * W + jx) * 4;
      if (d[i + 3] > 120) pts.push({ x: jx, y: jy, r: d[i], g: d[i + 1], b: d[i + 2] });
    }
    for (let i = pts.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
    return pts;
  }

  /* ---------- сборка частиц ---------- */
  let builtFor = '';
  function build() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    mobile = W < 760;
    const max = mobile ? 1700 : 3600;

    const A = sample(g => mobile ? drawBouquet(g, W * .5, H * .33, Math.min(H * .5, W * .95))
                                 : drawBouquet(g, W * .69, H * .5, Math.min(H * .84, W * .5)), max);
    const B = sample(g => mobile ? drawSingle(g, W * .5, H * .3, Math.min(W * .3, H * .18))
                                 : drawSingle(g, W * .7, H * .4, Math.min(H * .25, W * .17)), max);

    const old = parts;
    parts = A.map((a, i) => {
      const b = B[i % B.length], o = old[i];
      return {
        ax: a.x, ay: a.y, ac: [a.r, a.g, a.b], bx: b.x, by: b.y, bc: [b.r, b.g, b.b],
        x: o ? o.x : (reduce ? a.x : rnd(-W * .2, W * .4)), y: o ? o.y : (reduce ? a.y : rnd(H * .7, H * 1.4)),
        vx: 0, vy: 0, k: rnd(.012, .03), s: rnd(1.3, mobile ? 2.4 : 2.8), rot: rnd(0, 6.28),
        ox: rnd(-1, 1), oy: rnd(-1, 1), ph: rnd(0, 6.28), delay: rnd(0, 900),
      };
    });
    drift = Array.from({ length: mobile ? 10 : 18 }, () => newDrift(true));
    builtFor = W + 'x' + H;
  }
  function newDrift(any) {
    return { x: any ? rnd(0, W) : rnd(-60, -10), y: rnd(-H * .1, H), s: rnd(5, 11), v: rnd(.3, .9), rot: rnd(0, 6.28), sp: rnd(-.02, .02), a: rnd(.25, .6),
      c: ['243,169,184', '247,198,207', '246,205,184', '247,241,234'][Math.random() * 4 | 0] };
  }

  /* ---------- скролл ---------- */
  function progress() {
    const r = stage.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight), 0, 1);
  }

  /* ---------- кадр ---------- */
  const t0 = performance.now();
  function frame(now) {
    const t = now - t0, p = progress();
    const m = smooth(.28, .72, p);              // букет -> пион
    const wind = Math.sin(Math.PI * m);         // посередине лепестки разлетаются

    const fa = 1 - smooth(.08, .3, p);
    copyA.style.opacity = fa; copyA.style.transform = `translateY(${(1 - fa) * -40}px)`;
    const fb = smooth(.68, .86, p);
    copyB.style.opacity = fb; copyB.style.transform = `translateY(${(1 - fb) * 40}px)`;
    copyB.setAttribute('aria-hidden', fb < .5);
    copyA.style.pointerEvents = 'none'; copyB.style.pointerEvents = fb > .5 ? 'auto' : 'none';
    counter.textContent = p > .5 ? '02' : '01';
    glow.style.left = (mobile ? 50 : 69 + m * 1) + '%';
    glow.style.top = (mobile ? 34 - m * 4 : 48 - m * 8) + '%';

    ctx.clearRect(0, 0, W, H);

    // лепестки букета
    for (const q of parts) {
      let tx = q.ax + (q.bx - q.ax) * m, ty = q.ay + (q.by - q.ay) * m;
      if (wind > 0) {
        tx += wind * (q.ox * W * .42 - W * .08 + Math.sin(t * .0009 + q.ph) * 40);
        ty += wind * (q.oy * H * .38 + Math.cos(t * .0011 + q.ph) * 40);
      }
      // лёгкое дыхание букета
      tx += Math.sin(t * .0012 + q.ph) * .8; ty += Math.cos(t * .001 + q.ph) * .8;

      if (reduce) { q.x = tx; q.y = ty; }
      else if (t > q.delay) {
        q.vx += (tx - q.x) * q.k; q.vy += (ty - q.y) * q.k;
        const dx = q.x - mouse.x, dy = q.y - mouse.y, d2 = dx * dx + dy * dy, R = mobile ? 70 : 120;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / R);
          q.vx += (dx / d) * f * 5 + mouse.vx * f * .25 - (dy / d) * f * 2;
          q.vy += (dy / d) * f * 5 + mouse.vy * f * .25 + (dx / d) * f * 2;
          q.rot += f * .3;
        }
        q.vx *= .86; q.vy *= .86; q.x += q.vx; q.y += q.vy;
      }
      const sp = Math.abs(q.vx) + Math.abs(q.vy);
      q.rot += .002 + sp * .02 + wind * .01;

      const r = q.ac[0] + (q.bc[0] - q.ac[0]) * m | 0, g = q.ac[1] + (q.bc[1] - q.ac[1]) * m | 0, b = q.ac[2] + (q.bc[2] - q.ac[2]) * m | 0;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath(); ctx.ellipse(q.x, q.y, q.s * (1 + wind * .8), q.s * .55 * (1 + wind * .5), q.rot, 0, 6.283); ctx.fill();
    }

    // крупные лепестки на переднем плане
    if (!reduce) for (const d of drift) {
      d.x += d.v + wind * 2.5 + mouse.vx * .01; d.y += Math.sin(t * .001 + d.rot) * .4 + .15; d.rot += d.sp;
      if (d.x > W + 40 || d.y > H + 40) Object.assign(d, newDrift(false));
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
      ctx.fillStyle = `rgba(${d.c},${d.a})`;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(d.s, -d.s * .3, d.s * .8, -d.s * 1.6, 0, -d.s * 1.8);
      ctx.bezierCurveTo(-d.s * .8, -d.s * 1.6, -d.s, -d.s * .3, 0, 0); ctx.fill(); ctx.restore();
    }

    mouse.vx *= .9; mouse.vy *= .9;
    requestAnimationFrame(frame);
  }

  /* ---------- события ---------- */
  function move(x, y) {
    if (mouse.x > -9000) { mouse.vx = x - mouse.x; mouse.vy = y - mouse.y; }
    mouse.x = x; mouse.y = y;
  }
  addEventListener('pointermove', e => move(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; move(t.clientX, t.clientY); }, { passive: true });
  addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  document.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const w = cv.clientWidth, h = cv.clientHeight, [ow, oh] = builtFor.split('x').map(Number);
      if (w !== ow || Math.abs(h - oh) > 120) build();
    }, 200);
  });

  const start = () => { build(); requestAnimationFrame(frame); requestAnimationFrame(() => document.body.classList.add('is-ready')); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else addEventListener('load', start);
})();
