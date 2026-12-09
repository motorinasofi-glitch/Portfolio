/* © 2026 Софья Моторина. Карст: вход первого экрана и фильтр каталога. */
(function () {
  const root = document.documentElement;
  root.classList.add('js');
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-in')));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(go);
  setTimeout(go, 1200);

  // фильтр каталога
  const tabs = document.querySelectorAll('.tab');
  const cards = document.querySelectorAll('.card');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => { x.classList.toggle('is-on', x === t); x.setAttribute('aria-selected', x === t); });
    cards.forEach(c => { c.hidden = !(t.dataset.f === 'all' || c.dataset.t === t.dataset.f); });
  }));
})();
