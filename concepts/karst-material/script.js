/* © 2026 Софья Моторина. Карст «Материал»: первый экран, отделки, фильтр каталога. */
(function () {
  const hero = document.getElementById('hero');
  const shots = [...hero.querySelectorAll('.mat__shot')], btns = [...hero.querySelectorAll('.mat__list button')];
  const name = hero.querySelector('.mat__name'), credit = hero.querySelector('.mat__credit');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = 5000;
  let cur = 0, timer = 0, paused = false, left = DUR, t0 = 0;
  function letters(s) { name.innerHTML = [...s].map((c, i) => '<span class="ch"><i style="--i:' + i + '">' + (c === ' ' ? '&nbsp;' : c) + '</i></span>').join(''); name.setAttribute('aria-label', s); }
  // название помещается слева от списка целиком, не больше 9.5vw и 160px
  function fit() {
    const list = hero.querySelector('.mat__list'), pad = parseFloat(getComputedStyle(hero.querySelector('h1')).left);
    const room = innerWidth > 760 ? list.getBoundingClientRect().left - pad * 2 : innerWidth - pad * 2;
    // один размер для всех четырёх названий: считаем по самому длинному, чтобы шрифт не прыгал
    const probe = name.cloneNode(); probe.removeAttribute('aria-live'); probe.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;left:0;bottom:0';
    hero.appendChild(probe);
    let w = 0; shots.forEach(sh => { probe.textContent = sh.dataset.name; w = Math.max(w, probe.scrollWidth); });
    probe.remove();
    name.style.fontSize = Math.min(innerWidth * (innerWidth > 760 ? .095 : .13), 160, 100 * room / (w + 12) * .94) + 'px';
  }
  addEventListener('resize', fit);
  fit();
  function show(n) {
    if (n !== cur) {
      shots.forEach((s, i) => s.classList.toggle('is-off', i === cur));
      shots.forEach((s, i) => s.classList.remove('is-on'));
      void shots[n].offsetWidth;
      shots[n].classList.remove('is-off'); shots[n].classList.add('is-on');
      cur = n;
    }
    btns.forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; });
    letters(shots[n].dataset.name);
    const [who, user] = shots[n].dataset.credit.split('|');
    credit.innerHTML = 'Фото: <a href="https://unsplash.com/@' + user + '">' + who + '</a>, Unsplash';
    plan(DUR);
  }
  function plan(ms) { clearTimeout(timer); left = ms; if (reduce || paused) return; t0 = performance.now(); timer = setTimeout(() => show((cur + 1) % shots.length), ms); }
  btns.forEach((b, i) => { b.addEventListener('click', () => show(i)); b.addEventListener('mouseenter', () => { if (i !== cur) show(i); }); });
  const list = hero.querySelector('.mat__list');
  list.addEventListener('mouseenter', () => { paused = true; hero.classList.add('paused'); clearTimeout(timer); left = Math.max(0, left - (performance.now() - t0)); });
  list.addEventListener('mouseleave', () => { paused = false; hero.classList.remove('paused'); plan(left || DUR); });
  hero.style.setProperty('--dur', DUR + 'ms');
  show(0);
})();

/* отделки: та же шторка снизу, что на первом экране */
(function () {
  const figs = [...document.querySelectorAll('.fin__view figure')], btns = [...document.querySelectorAll('#stones .sw')];
  let cur = 0;
  btns.forEach(b => b.addEventListener('click', () => {
    const n = +b.dataset.k; if (n === cur) return;
    figs.forEach((f, i) => { f.classList.toggle('is-off', i === cur); f.classList.remove('is-on'); });
    void figs[n].offsetWidth; figs[n].classList.remove('is-off'); figs[n].classList.add('is-on'); cur = n;
    btns.forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
})();

/* каталог: фильтр */
(function () {
  const tabs = document.querySelectorAll('.tab'), cards = document.querySelectorAll('.card');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => { x.classList.toggle('is-on', x === t); x.setAttribute('aria-selected', x === t); });
    cards.forEach(c => { c.hidden = t.dataset.f !== 'all' && c.dataset.t !== t.dataset.f; });
  }));
})();

/* появление блоков при прокрутке */
(function () {
  const els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e, i) => { e.style.transitionDelay = (e.classList.contains('card') ? (i % 3) * 80 : 0) + 'ms'; io.observe(e); });
})();

/* лёгкая защита: картинки не перетаскиваются и не сохраняются через правый клик */
document.addEventListener('contextmenu', e => { if (e.target.closest('img, figure, .card__img')) e.preventDefault(); });
document.addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
