/* © 2026 Софья Моторина. Карст: вступление, проявление текста, горизонтальная коллекция, материалы. */
(function () {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  // вступление
  const go = () => requestAnimationFrame(() => root.classList.add('is-in'));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(go);
  setTimeout(go, 1200);

  // манифест: слова проявляются из серого
  document.querySelectorAll('.reveal-words').forEach(el => {
    const parts = el.innerHTML.split(/(\s+)/);
    el.innerHTML = parts.map(p => /^\s+$/.test(p) ? p : `<span class="w">${p}</span>`).join('');
  });
  const words = [...document.querySelectorAll('.reveal-words .w')];

  // раскрытие фото шторкой
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .25 });
  document.querySelectorAll('.clip-reveal').forEach(el => io.observe(el));

  const heroMedia = document.querySelector('.hero__media');
  const col = document.getElementById('collection');
  const rail = document.getElementById('rail');
  const bar = document.getElementById('colBar');
  const idx = document.getElementById('colIdx');
  const wideImg = document.querySelector('.wide__fig img');
  const items = rail ? rail.children.length : 0;

  function frame() {
    const vh = innerHeight;
    // первый экран уходит вглубь
    const y = scrollY;
    if (heroMedia && y < vh * 1.2 && !reduce) {
      heroMedia.style.transform = `translateY(${y * .35}px) scale(${1 + y / vh * .08})`;
    }
    // манифест
    if (words.length) {
      const r = words[0].parentElement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      const on = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < on));
    }
    // коллекция едет вбок, пока секция «залипла»
    if (col && innerWidth > 900) {
      const r = col.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
      const max = rail.scrollWidth - innerWidth;
      rail.style.transform = `translate3d(${-p * max}px,0,0)`;
      bar.style.transform = `scaleX(${p})`;
      idx.textContent = String(Math.min(items, 1 + Math.floor(p * items * .999))).padStart(2, '0');
    }
    // параллакс широкого фото
    if (wideImg && !reduce) {
      const r = wideImg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) wideImg.style.transform = `translateY(${-((vh - r.top) / (vh + r.height)) * 13}%)`;
    }
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', frame);
  frame();

  // материалы: фото идёт за курсором
  const mats = document.getElementById('mats');
  const fl = document.getElementById('matFloat');
  if (mats && fl && fine) {
    const fimg = fl.querySelector('img');
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const move = () => { x += (tx - x) * .14; y += (ty - y) * .14; fl.style.transform = `translate(${x}px,${y}px) rotate(${(tx - x) * .02}deg)`; raf = requestAnimationFrame(move); };
    mats.querySelectorAll('.mat').forEach(li => {
      const pre = new Image(); pre.src = li.dataset.img;
      li.addEventListener('mouseenter', () => { fimg.src = li.dataset.img; fl.classList.add('on'); });
    });
    mats.addEventListener('mouseleave', () => { fl.classList.remove('on'); });
    mats.addEventListener('mousemove', e => {
      tx = e.clientX - fl.offsetWidth * .5; ty = e.clientY - fl.offsetHeight * .6;
      if (!raf) { x = tx; y = ty; raf = requestAnimationFrame(move); }
    });
  }

  // кнопки слегка тянутся к курсору
  if (fine && !reduce) document.querySelectorAll('.magnet').forEach(b => {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });
})();
