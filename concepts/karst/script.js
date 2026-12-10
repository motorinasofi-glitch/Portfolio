/* © 2026 Софья Моторина. Карст: «карьер» на первом экране и фильтр каталога. */
(function () {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 961px)');

  const quarry = document.getElementById('hero');
  const stage = quarry.querySelector('.quarry__stage');
  const word = quarry.querySelector('.word');
  const blocks = [...word.querySelectorAll('.b')];
  const copy = quarry.querySelector('.quarry__copy');

  // слово ровно во всю ширину, и у каждой буквы свой участок общей фотографии камня
  function fit() {
    word.style.setProperty('--word-fs', '100px');
    const pad = parseFloat(getComputedStyle(word).paddingLeft) * 2;
    const natural = blocks.reduce((s, b) => s + b.getBoundingClientRect().width, 0);
    const fs = Math.min(100 * (word.clientWidth - pad) / natural * .97, innerHeight * .62);
    word.style.setProperty('--word-fs', fs + 'px');
    const W = word.clientWidth, x0 = word.getBoundingClientRect().left;
    blocks.forEach(b => {
      b.style.setProperty('--bw', W + 'px');
      b.style.setProperty('--bx', -(b.getBoundingClientRect().left - x0) + 'px');
    });
    quarry.style.setProperty('--copy-h', copy.offsetHeight + 'px');
    frame();
  }

  // прокрутка: блоки расходятся, окно в камне раскрывается до целого кадра
  function frame() {
    let p = 0;
    if (wide.matches && !reduce) {
      const r = quarry.getBoundingClientRect();
      p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    }
    const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    stage.style.setProperty('--p', e.toFixed(4));
    if (root.classList.contains('is-cut')) {
      stage.style.setProperty('--cx', (43 * (1 - e)).toFixed(2) + '%');
      stage.style.setProperty('--ct', (8 * (1 - e)).toFixed(2) + '%');
      stage.style.setProperty('--cb', (8 * (1 - e)).toFixed(2) + '%');
    }
  }

  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', fit);

  const go = () => {
    if (root.classList.contains('is-in')) return;
    fit();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.classList.add('is-in');
      // окно прорезается после распила
      setTimeout(() => { root.classList.add('is-cut'); frame(); setTimeout(() => quarry.classList.add('cut-done'), 1300); }, reduce ? 0 : 1000);
    }));
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(go);
  setTimeout(go, 1500);

  // фильтр каталога
  const tabs = document.querySelectorAll('.tab');
  const cards = document.querySelectorAll('.card');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => { x.classList.toggle('is-on', x === t); x.setAttribute('aria-selected', x === t); });
    cards.forEach(c => { c.hidden = !(t.dataset.f === 'all' || c.dataset.t === t.dataset.f); });
  }));
})();
