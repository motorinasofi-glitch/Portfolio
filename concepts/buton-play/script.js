/* © 2026 Софья Моторина. Все права защищены.
   1) Шторка уезжает, строки заголовка выезжают из-под маски.
   2) Плитки по очереди «выпрыгивают» с пружиной, потом сами переезжают в пустые клетки (FLIP через CSS-переменные).
      Плитку можно перетащить мышкой: отпустили — она встаёт в ближайшую свободную клетку.
   3) Картинки внутри текста раскрываются, когда абзац появляется на экране.
   4) Фото в карточках проявляются из свечения, кружки оттенков меняют фото. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('load', () => requestAnimationFrame(() => root.classList.add('is-in')));
  setTimeout(() => root.classList.add('is-in'), 2500); // на случай медленных картинок

  /* ---------- плитки ---------- */
  const box = document.getElementById('tiles');
  const tiles = [...box.querySelectorAll('.tile')];
  const COLS = 4, ROWS = 3;
  // стартовая раскладка как «шахматка» с дырками
  let cells = [0, 1, 5, 6, 7, 8, 9, 3]; // индексы клеток 0..11 для каждой плитки
  const geom = () => {
    const cs = getComputedStyle(box);
    const cell = tiles[0].offsetWidth, h = tiles[0].offsetHeight, gap = parseFloat(cs.getPropertyValue('--gap')) || 14;
    return { cell, h, gap };
  };
  const place = (t, c) => {
    const { cell, h, gap } = geom();
    t.style.setProperty('--x', (c % COLS) * (cell + gap) + 'px');
    t.style.setProperty('--y', Math.floor(c / COLS) * (h + gap) + 'px');
  };
  const layout = () => tiles.forEach((t, i) => place(t, cells[i]));
  layout(); addEventListener('resize', layout);

  // по очереди выпрыгивают
  const showAt = reduce ? 0 : 900;
  tiles.forEach((t, i) => setTimeout(() => t.classList.add('is-shown'), showAt + i * 90));

  // пустая клетка, соседняя с плиткой
  const free = () => [...Array(COLS * ROWS).keys()].filter(c => !cells.includes(c));
  const neighbours = c => [c - COLS, c + COLS, c % COLS ? c - 1 : -1, (c + 1) % COLS ? c + 1 : -1].filter(n => n >= 0 && n < COLS * ROWS);
  let dragging = null, lastMoved = -1;
  function shuffleStep() {
    if (dragging || document.hidden) return;
    const empty = free();
    const options = [];
    tiles.forEach((t, i) => { if (i === lastMoved) return; neighbours(cells[i]).forEach(n => { if (empty.includes(n)) options.push([i, n]); }); });
    if (!options.length) return;
    const [i, n] = options[Math.random() * options.length | 0];
    cells[i] = n; lastMoved = i; place(tiles[i], n);
  }
  if (!reduce) setInterval(shuffleStep, 1800);

  // перетаскивание
  tiles.forEach((t, i) => {
    t.addEventListener('pointerdown', e => {
      e.preventDefault(); dragging = t; t.setPointerCapture(e.pointerId); t.classList.add('is-drag');
      const sx = e.clientX, sy = e.clientY, ox = parseFloat(t.style.getPropertyValue('--x')), oy = parseFloat(t.style.getPropertyValue('--y'));
      t.style.setProperty('--s', 1.06);
      const move = ev => { t.style.setProperty('--x', ox + ev.clientX - sx + 'px'); t.style.setProperty('--y', oy + ev.clientY - sy + 'px'); };
      const up = () => {
        t.removeEventListener('pointermove', move); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up);
        t.classList.remove('is-drag'); t.style.removeProperty('--s');
        const { cell, h, gap } = geom(), x = parseFloat(t.style.getPropertyValue('--x')), y = parseFloat(t.style.getPropertyValue('--y'));
        const col = Math.max(0, Math.min(COLS - 1, Math.round(x / (cell + gap)))), row = Math.max(0, Math.min(ROWS - 1, Math.round(y / (h + gap))));
        const target = row * COLS + col, other = cells.indexOf(target);
        if (other > -1 && other !== i) { cells[other] = cells[i]; place(tiles[other], cells[other]); } // поменялись местами
        cells[i] = target; place(t, target); dragging = null; lastMoved = i;
      };
      t.addEventListener('pointermove', move); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
    });
  });

  /* ---------- появление на экране ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); } }), { threshold: .35 });
  document.querySelectorAll('.manifest, .card').forEach(el => io.observe(el));

  /* ---------- оттенки в карточках ---------- */
  document.querySelectorAll('.card').forEach(card => {
    const imgs = card.querySelectorAll('.card__img'), sw = card.querySelectorAll('.swatches button');
    sw.forEach((b, k) => b.addEventListener('click', () => {
      sw.forEach(x => x.classList.toggle('is-on', x === b));
      imgs.forEach((im, j) => im.classList.toggle('is-on', j === k));
    }));
  });
})();
